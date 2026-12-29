-- Monthly confession reminder outside the app, by Telegram or by e-mail, for whoever turns it on.
-- pg_cron runs a function in the morning, and it sends with pg_net. Each channel only works after
-- its secret is in the Vault: "telegram_bot_token" or "resend_api_key".
create extension if not exists pg_cron with schema pg_catalog;
create extension if not exists pg_net with schema extensions;

alter table public.confession_settings
  add column email_enabled boolean not null default false;

-- The bot, written by private.configure_telegram_bot().
create table private.telegram_bot (
  singleton boolean primary key default true check (singleton),
  username text not null,
  -- Telegram repeats it in every message to telegram_webhook(), to prove who is calling.
  webhook_secret text not null
);

-- The conversation of each person with the bot.
create table private.telegram_links (
  user_id uuid primary key references auth.users (id) on delete cascade,
  chat_id bigint not null unique,
  linked_at timestamptz not null default now()
);

-- Goes in the link that opens the bot, to tell which account is starting the conversation.
create table private.telegram_link_codes (
  user_id uuid primary key references auth.users (id) on delete cascade,
  code text not null unique,
  expires_at timestamptz not null
);

-- One row per reminder and channel. The id goes in the link that turns the e-mails off.
create table private.confession_reminders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  due_on date not null,
  channel text not null check (channel in ('email', 'telegram')),
  -- Last attempt, and its request in pg_net.
  attempted_at timestamptz,
  request_id bigint,
  -- When Telegram or Resend accepted the message.
  accepted_at timestamptz,
  unique (user_id, due_on, channel)
);

create index confession_reminders_attempted_idx on private.confession_reminders (attempted_at);

alter table private.telegram_bot enable row level security;
alter table private.telegram_links enable row level security;
alter table private.telegram_link_codes enable row level security;
alter table private.confession_reminders enable row level security;

revoke all on private.telegram_bot, private.telegram_links, private.telegram_link_codes,
  private.confession_reminders from public, anon, authenticated;

create function private.read_secret(p_name text)
returns text
language sql
stable
set search_path = ''
as $$
  select nullif(decrypted_secret, '') from vault.decrypted_secrets where name = p_name;
$$;

-- Messages to send on a day: each month counted from the last confession, on the same day or on
-- the last one of a shorter month. A reminder that could not leave is still sent for a week.
create function private.confession_reminders_due(p_today date)
returns table (user_id uuid, channel text, address text, due_on date)
language sql
stable
set search_path = ''
as $$
  with channels as (
    select settings.user_id, 'email' as channel, people.email::text as address
      from public.confession_settings settings
      join auth.users people on people.id = settings.user_id
     where settings.email_enabled and people.email <> ''
    union all
    select links.user_id, 'telegram', links.chat_id::text from private.telegram_links links
  )
  select channels.user_id, channels.channel, channels.address, due.due_on
    from channels
   cross join lateral (
     select max(confessed_on) as last_on
       from public.confessions
      where confessions.user_id = channels.user_id
   ) last
   cross join lateral (
     select max((last.last_on + make_interval(months => n))::date) as due_on
       from generate_series(
         1,
         ((extract(year from p_today) - extract(year from last.last_on)) * 12
           + extract(month from p_today) - extract(month from last.last_on))::integer
       ) n
      where (last.last_on + make_interval(months => n))::date <= p_today
   ) due
   where p_today - due.due_on between 0 and 6;
$$;

create function private.request_telegram_message(p_token text, p_chat text)
returns bigint
language sql
set search_path = ''
as $$
  select net.http_post(
    url := 'https://api.telegram.org/bot' || p_token || '/sendMessage',
    body := jsonb_build_object(
      'chat_id', p_chat,
      'text', E'Este é o seu lembrete mensal: chegou a hora de se preparar para a confissão.\n\n'
        || E'Exame de consciência:\nhttps://www.santificaivos.com.br/confession\n\n'
        || E'Se você já se confessou, registre a data no app para o próximo lembrete vir no dia certo. '
        || 'Para não receber mais, envie /parar.',
      'link_preview_options', jsonb_build_object('is_disabled', true)
    ),
    timeout_milliseconds := 10000
  );
$$;

create function private.request_email(p_key text, p_address text, p_id uuid)
returns bigint
language sql
set search_path = ''
as $$
  select net.http_post(
    url := 'https://api.resend.com/emails',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || p_key,
      -- A repeated attempt does not become a second message.
      'Idempotency-Key', 'confession-' || p_id
    ),
    body := jsonb_build_object(
      'from', 'Daily Prayers <lembretes@santificaivos.com.br>',
      'to', jsonb_build_array(p_address),
      -- Says nothing about confession, because it shows in notifications.
      'subject', 'Seu lembrete mensal',
      'headers', jsonb_build_object('List-Unsubscribe', '<' || link || '>'),
      'text', E'Olá!\n\n'
        || E'Este é o lembrete mensal que você pediu no Daily Prayers: chegou a hora de se preparar para a confissão.\n\n'
        || E'Fazer o exame de consciência:\nhttps://www.santificaivos.com.br/confession\n\n'
        || E'Se você já se confessou, registre a data no app para o próximo lembrete vir no dia certo.\n\n'
        || E'Para não receber mais estes e-mails:\n' || link || E'\n'
    ),
    timeout_milliseconds := 10000
  )
  from (select 'https://www.santificaivos.com.br/unsubscribe?id=' || p_id as link) links;
$$;

create function private.send_confession_reminders(p_now timestamptz default now())
returns integer
language plpgsql
set search_path = ''
as $$
declare
  -- Resend's free plan allows 100 a day; the rest is left for other messages of the app.
  c_daily_emails constant integer := 80;
  -- Few at a time, to stay under the limits of requests per second.
  c_run_limit constant integer := 5;
  v_local timestamp := p_now at time zone 'America/Sao_Paulo';
  v_token text;
  v_key text;
  v_emails integer;
  v_sent integer := 0;
  v_row record;
begin
  -- pg_net keeps the answers for a few hours only.
  update private.confession_reminders reminders
     set accepted_at = p_now
    from net._http_response answer
   where answer.id = reminders.request_id
     and reminders.accepted_at is null
     and answer.status_code between 200 and 299;

  -- The last hour of the schedule only collects the answers above.
  if v_local::time < time '08:00' or v_local::time >= time '13:00' then
    return 0;
  end if;

  v_token := private.read_secret('telegram_bot_token');
  v_key := private.read_secret('resend_api_key');

  insert into private.confession_reminders (user_id, due_on, channel)
  select user_id, due_on, channel
    from private.confession_reminders_due(v_local::date)
   where case channel when 'email' then v_key else v_token end is not null
  on conflict (user_id, due_on, channel) do nothing;

  select count(*) into v_emails
    from private.confession_reminders
   where channel = 'email'
     and attempted_at >= v_local::date::timestamp at time zone 'America/Sao_Paulo';

  for v_row in
    select reminders.id, reminders.channel, due.address
      from private.confession_reminders reminders
      join private.confession_reminders_due(v_local::date) due using (user_id, due_on, channel)
     where reminders.accepted_at is null
       and (reminders.attempted_at is null or reminders.attempted_at <= p_now - interval '1 hour')
       and case channel when 'email' then v_key else v_token end is not null
       and (channel = 'telegram' or v_emails < c_daily_emails)
     order by reminders.attempted_at nulls first, reminders.id
     limit c_run_limit
  loop
    if v_row.channel = 'email' then
      continue when v_emails >= c_daily_emails;
      v_emails := v_emails + 1;
    end if;

    update private.confession_reminders
       set attempted_at = p_now,
           request_id = case v_row.channel
             when 'email' then private.request_email(v_key, v_row.address, v_row.id)
             else private.request_telegram_message(v_token, v_row.address)
           end
     where id = v_row.id;

    v_sent := v_sent + 1;
  end loop;

  return v_sent;
end;
$$;

-- Run once, by hand, after creating the bot and saving its token:
--   select private.configure_telegram_bot('NameOfTheBot', '<publishable key>');
-- It tells Telegram to deliver the messages of the bot to telegram_webhook(), below.
create function private.configure_telegram_bot(p_username text, p_publishable_key text)
returns bigint
language plpgsql
set search_path = ''
as $$
declare
  v_secret text := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
  v_token text := private.read_secret('telegram_bot_token');
begin
  if v_token is null then
    raise exception 'telegram_bot_token is not in the Vault';
  end if;

  insert into private.telegram_bot (username, webhook_secret)
  values (ltrim(p_username, '@'), v_secret)
  on conflict (singleton) do update
    set username = excluded.username, webhook_secret = excluded.webhook_secret;

  return net.http_post(
    url := 'https://api.telegram.org/bot' || v_token || '/setWebhook',
    body := jsonb_build_object(
      'url', 'https://chzlmjsqkfjywnwoakzh.supabase.co/rest/v1/rpc/telegram_webhook?apikey='
        || p_publishable_key,
      'secret_token', v_secret,
      'allowed_updates', jsonb_build_array('message', 'my_chat_member')
    ),
    timeout_milliseconds := 10000
  );
end;
$$;

revoke execute on all functions in schema private from public, anon, authenticated;

-- Receives what people write to the bot. The answer is itself a message to send back.
create function public.telegram_webhook(json)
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
      v_reply := 'Pronto! Este Telegram está conectado à sua conta do Daily Prayers. Vou escrever '
        || 'aqui quando completar um mês da última confissão registrada no app. '
        || 'Para não receber mais, envie /parar.';
    end if;
  elsif lower(v_text) in ('/parar', '/stop') then
    delete from private.telegram_links where chat_id = v_chat;
    v_reply := 'Certo, você não vai mais receber lembretes aqui. Para voltar, toque em Conectar '
      || 'Telegram nas Configurações do app.';
  else
    v_reply := 'Eu só envio o lembrete mensal de confissão. Para conectar sua conta, abra '
      || 'https://www.santificaivos.com.br/settings e toque em Conectar Telegram. '
      || 'Para não receber mais, envie /parar.';
  end if;

  return json_build_object('method', 'sendMessage', 'chat_id', v_chat, 'text', v_reply);
end;
$$;

revoke execute on function public.telegram_webhook(json) from public, authenticated;
grant execute on function public.telegram_webhook(json) to anon;

-- Which channels exist and which ones the person turned on.
create function public.reminder_channels()
returns json
language sql
stable
security definer
set search_path = ''
as $$
  select json_build_object(
    'telegramAvailable', private.read_secret('telegram_bot_token') is not null
      and exists (select 1 from private.telegram_bot),
    'telegramLinked',
      exists (select 1 from private.telegram_links where user_id = (select auth.uid())),
    'emailAvailable', private.read_secret('resend_api_key') is not null,
    'emailEnabled', coalesce(
      (select email_enabled from public.confession_settings where user_id = (select auth.uid())),
      false)
  );
$$;

-- Address that opens the bot and, when the person taps "Iniciar", connects their account.
create function public.create_telegram_link()
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_code text := replace(gen_random_uuid()::text, '-', '');
  v_username text;
begin
  if v_user is null then
    raise exception 'authentication required' using errcode = '42501';
  end if;

  select username into strict v_username from private.telegram_bot;

  insert into private.telegram_link_codes (user_id, code, expires_at)
  values (v_user, v_code, now() + interval '15 minutes')
  on conflict (user_id) do update
    set code = excluded.code, expires_at = excluded.expires_at;

  return 'https://t.me/' || v_username || '?start=' || v_code;
end;
$$;

create function public.disconnect_telegram()
returns void
language sql
security definer
set search_path = ''
as $$
  delete from private.telegram_links where user_id = (select auth.uid());
$$;

revoke execute on function public.reminder_channels(), public.create_telegram_link(),
  public.disconnect_telegram() from public, anon;
grant execute on function public.reminder_channels(), public.create_telegram_link(),
  public.disconnect_telegram() to authenticated;

-- Turns the e-mails off from the link in a message, without signing in. The id is a secret that
-- only the message has; an unknown one is ignored, and the answer does not tell the difference.
create function public.stop_confession_emails(p_id uuid)
returns void
language sql
security definer
set search_path = ''
as $$
  update public.confession_settings
     set email_enabled = false
   where user_id = (
     select user_id from private.confession_reminders where id = p_id and channel = 'email'
   );
$$;

revoke execute on function public.stop_confession_emails(uuid) from public;
grant execute on function public.stop_confession_emails(uuid) to anon, authenticated;

-- Every five minutes from 8:00 to 13:55 in Brasília (UTC-3).
select cron.schedule(
  'confession-reminders', '*/5 11-16 * * *', 'select private.send_confession_reminders()'
);
