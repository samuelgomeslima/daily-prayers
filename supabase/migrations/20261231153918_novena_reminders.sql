-- Reminders of the start of the novenas that each person chose. The app shows them on its first
-- screen, and whoever connected Telegram also gets a message in the morning of the first day.

-- One row per novena. The list of novenas is in the app, so the row keeps all that the message
-- needs, and a person can also add a novena that is not in the list.
create table public.novena_reminders (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  -- An id of constants/novenas.ts, or "custom-<uuid>".
  novena_id text not null check (char_length(novena_id) between 1 and 60),
  title text not null check (char_length(btrim(title)) between 1 and 80),
  -- The feast after the novena: a date of every year, or days after Easter.
  feast_month smallint,
  feast_day smallint,
  easter_offset smallint check (easter_offset between -100 and 250),
  created_at timestamptz not null default now(),
  primary key (user_id, novena_id),
  check (
    case when easter_offset is null then
      feast_month is not null and feast_day is not null and feast_day >= 1
      and case
        when feast_month in (1, 3, 5, 7, 8, 10, 12) then feast_day <= 31
        when feast_month in (4, 6, 9, 11) then feast_day <= 30
        when feast_month = 2 then feast_day <= 29
        else false
      end
    else feast_month is null and feast_day is null end
  )
);

alter table public.novena_reminders enable row level security;

create policy "Read own novena reminders" on public.novena_reminders
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Create own novena reminders" on public.novena_reminders
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Remove own novena reminders" on public.novena_reminders
  for delete to authenticated using ((select auth.uid()) = user_id);

revoke all on public.novena_reminders from anon, authenticated;
grant select, delete on public.novena_reminders to authenticated;
grant insert (user_id, novena_id, title, feast_month, feast_day, easter_offset)
  on public.novena_reminders to authenticated;

-- One message per person and first day, with all the novenas that start on it.
create table private.novena_messages (
  user_id uuid not null references auth.users (id) on delete cascade,
  starts_on date not null,
  -- Last attempt, and its request in pg_net.
  attempted_at timestamptz,
  request_id bigint,
  -- When Telegram accepted the message.
  accepted_at timestamptz,
  primary key (user_id, starts_on)
);

alter table private.novena_messages enable row level security;
revoke all on private.novena_messages from public, anon, authenticated;

-- Easter Sunday (Meeus/Jones/Butcher), as easterOf() in utils/liturgical-calendar.ts.
create function private.easter_of(p_year integer)
returns date
language plpgsql
immutable
set search_path = ''
as $$
declare
  a integer := p_year % 19;
  b integer := p_year / 100;
  c integer := p_year % 100;
  g integer := (b - (b + 8) / 25 + 1) / 3;
  h integer := (19 * a + b - b / 4 - g + 15) % 30;
  l integer := (32 + 2 * (b % 4) + 2 * (c / 4) - h - c % 4) % 7;
  m integer := (a + 11 * h + 22 * l) / 451;
  n integer := h + l - 7 * m + 114;
begin
  return make_date(p_year, n / 31, n % 31 + 1);
end;
$$;

-- Messages to send on a day. One that could not leave on the first day still goes on the next two.
-- A novena added after the messages of its first day waits for the next year.
create function private.novena_messages_due(p_today date)
returns table (user_id uuid, chat_id bigint, starts_on date, novenas text)
language sql
stable
set search_path = ''
as $$
  with starts as (
    select reminders.user_id, reminders.title, reminders.created_at,
           -- February 29 becomes March 1 in the other years, as in the app.
           coalesce(
             make_date(year, feast_month, 1) + feast_day - 1,
             private.easter_of(year) + easter_offset
           ) - 9 as starts_on
      from public.novena_reminders reminders
      -- A feast at the beginning of January has its novena in December.
     cross join generate_series(
       extract(year from p_today)::integer, extract(year from p_today)::integer + 1
     ) year
  )
  select starts.user_id, links.chat_id, starts.starts_on,
         -- Telegram refuses a message over 4096 characters.
         left(string_agg(
           '• ' || btrim(starts.title) || ': de ' || to_char(starts.starts_on, 'DD/MM') || ' a '
             || to_char(starts.starts_on + 8, 'DD/MM'),
           E'\n' order by starts.title
         ), 3000)
    from starts
    join private.telegram_links links on links.user_id = starts.user_id
   where p_today - starts.starts_on between 0 and 2
     and starts.created_at at time zone 'America/Sao_Paulo'
       < starts.starts_on + time '13:00'
   group by starts.user_id, links.chat_id, starts.starts_on;
$$;

create function private.request_novena_message(p_token text, p_chat bigint, p_novenas text)
returns bigint
language sql
set search_path = ''
as $$
  select net.http_post(
    url := 'https://api.telegram.org/bot' || p_token || '/sendMessage',
    body := jsonb_build_object(
      'chat_id', p_chat,
      'text', E'Chegou a hora da novena que você quer rezar:\n\n' || p_novenas
        || E'\n\nPara acompanhar os nove dias, abra o app:\nhttps://www.santificaivos.com.br\n\n'
        || E'Escolha suas novenas em:\nhttps://www.santificaivos.com.br/novena-reminders\n\n'
        || 'Para não receber mais nenhum lembrete, envie /parar.',
      'link_preview_options', jsonb_build_object('is_disabled', true)
    ),
    timeout_milliseconds := 10000
  );
$$;

create function private.send_novena_reminders(p_now timestamptz default now())
returns integer
language plpgsql
set search_path = ''
as $$
declare
  -- Telegram accepts about 30 messages per second.
  c_run_limit constant integer := 20;
  v_local timestamp := p_now at time zone 'America/Sao_Paulo';
  v_token text;
  v_sent integer := 0;
  v_row record;
begin
  -- pg_net keeps the answers for a few hours only.
  update private.novena_messages messages
     set accepted_at = p_now
    from net._http_response answer
   where answer.id = messages.request_id
     and messages.accepted_at is null
     and answer.status_code between 200 and 299;

  -- The last hour of the schedule only collects the answers above.
  if v_local::time < time '08:00' or v_local::time >= time '13:00' then
    return 0;
  end if;

  v_token := private.read_secret('telegram_bot_token');

  if v_token is null then
    return 0;
  end if;

  for v_row in
    select due.*
      from private.novena_messages_due(v_local::date) due
      left join private.novena_messages messages using (user_id, starts_on)
     where messages.accepted_at is null
       and (messages.attempted_at is null or messages.attempted_at <= p_now - interval '1 hour')
     order by messages.attempted_at nulls first, due.user_id
     limit c_run_limit
  loop
    insert into private.novena_messages as messages (user_id, starts_on, attempted_at, request_id)
    values (
      v_row.user_id, v_row.starts_on, p_now,
      private.request_novena_message(v_token, v_row.chat_id, v_row.novenas)
    )
    on conflict (user_id, starts_on) do update
      set attempted_at = excluded.attempted_at, request_id = excluded.request_id;

    v_sent := v_sent + 1;
  end loop;

  return v_sent;
end;
$$;

revoke execute on all functions in schema private from public, anon, authenticated;

-- The answers of the bot now tell about the novenas too. Only the words change.
create or replace function public.telegram_webhook(json)
returns json
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_update jsonb := $1::jsonb;
  v_message jsonb := v_update -> 'message';
  v_chat bigint;
  v_text text;
  v_user uuid;
  v_reply text;
begin
  if not exists (
    select 1 from private.telegram_bot
     where webhook_secret =
       current_setting('request.headers', true)::json ->> 'x-telegram-bot-api-secret-token'
  ) then
    raise exception 'unknown caller' using errcode = '42501';
  end if;

  -- The person blocked the bot.
  if v_update #>> '{my_chat_member,new_chat_member,status}' = 'kicked' then
    delete from private.telegram_links
     where chat_id = (v_update #>> '{my_chat_member,chat,id}')::bigint;
    return '{}';
  end if;

  if v_message is null or v_message #>> '{chat,type}' is distinct from 'private' then
    return '{}';
  end if;

  v_chat := (v_message #>> '{chat,id}')::bigint;
  v_text := btrim(coalesce(v_message ->> 'text', ''));

  if v_text ~ '^/start [0-9a-f]{32}$' then
    delete from private.telegram_link_codes
     where code = substr(v_text, 8) and expires_at > now()
    returning user_id into v_user;

    if v_user is null then
      v_reply := 'Este link já foi usado ou expirou. Toque em Conectar Telegram de novo, nas '
        || 'Configurações do app.';
    else
      -- The conversation may have belonged to another account.
      delete from private.telegram_links where chat_id = v_chat;
      insert into private.telegram_links (user_id, chat_id) values (v_user, v_chat)
      on conflict (user_id) do update set chat_id = excluded.chat_id, linked_at = now();
      v_reply := 'Pronto! Este Telegram está conectado à sua conta do Santificai-vos. Vou escrever '
        || 'aqui quando completar um mês da última confissão registrada no app e quando começar uma '
        || 'novena que você escolheu nele. Para não receber mais, envie /parar.';
    end if;
  elsif lower(v_text) in ('/parar', '/stop') then
    delete from private.telegram_links where chat_id = v_chat;
    v_reply := 'Certo, você não vai mais receber lembretes aqui. Para voltar, toque em Conectar '
      || 'Telegram nas Configurações do app.';
  else
    v_reply := 'Eu só envio os lembretes de confissão e de novenas. Para conectar sua conta, abra '
      || 'https://www.santificaivos.com.br/settings e toque em Conectar Telegram. '
      || 'Para não receber mais, envie /parar.';
  end if;

  return json_build_object('method', 'sendMessage', 'chat_id', v_chat, 'text', v_reply);
end;
$$;

-- Every five minutes from 8:02 to 13:57 in Brasília (UTC-3), between the runs for confession.
select cron.schedule(
  'novena-reminders', '2-59/5 11-16 * * *', 'select private.send_novena_reminders()'
);
