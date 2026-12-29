-- Monthly confession reminder by e-mail, for whoever turns it on. pg_cron runs the function
-- below in the morning, and it sends through Resend with pg_net. Without the "resend_api_key"
-- secret in the Vault, nothing is sent.
create extension if not exists pg_cron with schema pg_catalog;
create extension if not exists pg_net with schema extensions;

alter table public.confession_settings
  add column email_enabled boolean not null default false;

-- One row per reminder. The id goes in the link that turns the e-mails off.
create table private.confession_emails (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  due_on date not null,
  -- Last attempt, and its request in pg_net.
  attempted_at timestamptz,
  request_id bigint,
  -- When Resend accepted the message.
  accepted_at timestamptz,
  unique (user_id, due_on)
);

create index confession_emails_attempted_idx on private.confession_emails (attempted_at);

revoke all on private.confession_emails from public, anon, authenticated;

-- People to remind on a day: each month counted from the last confession, on the same day or on
-- the last one of a shorter month. A reminder that could not leave is still sent for a week.
create function private.confession_reminders_due(p_today date)
returns table (user_id uuid, email text, due_on date)
language sql
stable
set search_path = ''
as $$
  select people.id, people.email::text, due.due_on
    from public.confession_settings settings
    join auth.users people on people.id = settings.user_id
   cross join lateral (
     select max(confessed_on) as last_on
       from public.confessions
      where confessions.user_id = settings.user_id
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
   where settings.email_enabled
     and people.email <> ''
     and p_today - due.due_on between 0 and 6;
$$;

create function private.send_confession_emails(p_now timestamptz default now())
returns integer
language plpgsql
set search_path = ''
as $$
declare
  -- Resend's free plan allows 100 a day; the rest is left for other messages of the app.
  c_daily_limit constant integer := 80;
  -- Few at a time, to stay under Resend's limit of requests per second.
  c_run_limit constant integer := 5;
  v_local timestamp := p_now at time zone 'America/Sao_Paulo';
  v_key text;
  v_room integer;
  v_sent integer := 0;
  v_link text;
  v_row record;
begin
  -- pg_net keeps the answers for a few hours only.
  update private.confession_emails emails
     set accepted_at = p_now
    from net._http_response answer
   where answer.id = emails.request_id
     and emails.accepted_at is null
     and answer.status_code between 200 and 299;

  -- The last hour of the schedule only collects the answers above.
  if v_local::time < time '08:00' or v_local::time >= time '13:00' then
    return 0;
  end if;

  select decrypted_secret into v_key
    from vault.decrypted_secrets where name = 'resend_api_key';

  if coalesce(v_key, '') = '' then
    return 0;
  end if;

  insert into private.confession_emails (user_id, due_on)
  select user_id, due_on from private.confession_reminders_due(v_local::date)
  on conflict (user_id, due_on) do nothing;

  select least(c_run_limit, c_daily_limit - count(*)) into v_room
    from private.confession_emails
   where attempted_at >= v_local::date::timestamp at time zone 'America/Sao_Paulo';

  for v_row in
    select emails.id, due.email
      from private.confession_emails emails
      join private.confession_reminders_due(v_local::date) due using (user_id, due_on)
     where emails.accepted_at is null
       and (emails.attempted_at is null or emails.attempted_at <= p_now - interval '1 hour')
     order by emails.attempted_at nulls first, emails.id
     limit greatest(v_room, 0)
  loop
    v_link := 'https://www.santificaivos.com.br/unsubscribe?id=' || v_row.id;

    update private.confession_emails
       set attempted_at = p_now,
           request_id = net.http_post(
             url := 'https://api.resend.com/emails',
             headers := jsonb_build_object(
               'Content-Type', 'application/json',
               'Authorization', 'Bearer ' || v_key,
               -- A repeated attempt does not become a second message.
               'Idempotency-Key', 'confession-' || v_row.id
             ),
             body := jsonb_build_object(
               'from', 'Daily Prayers <lembretes@santificaivos.com.br>',
               'to', jsonb_build_array(v_row.email),
               -- Says nothing about confession, because it shows in notifications.
               'subject', 'Seu lembrete mensal',
               'headers', jsonb_build_object('List-Unsubscribe', '<' || v_link || '>'),
               'text', E'Olá!\n\n'
                 || E'Este é o lembrete mensal que você pediu no Daily Prayers: chegou a hora de se preparar para a confissão.\n\n'
                 || E'Fazer o exame de consciência:\nhttps://www.santificaivos.com.br/confession\n\n'
                 || E'Se você já se confessou, registre a data no app para o próximo lembrete vir no dia certo.\n\n'
                 || E'Para não receber mais estes e-mails:\n' || v_link || E'\n'
             ),
             timeout_milliseconds := 10000
           )
     where id = v_row.id;

    v_sent := v_sent + 1;
  end loop;

  return v_sent;
end;
$$;

revoke execute on function private.confession_reminders_due(date) from public, anon, authenticated;
revoke execute on function private.send_confession_emails(timestamptz) from public, anon, authenticated;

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
   where user_id = (select user_id from private.confession_emails where id = p_id);
$$;

revoke execute on function public.stop_confession_emails(uuid) from public;
grant execute on function public.stop_confession_emails(uuid) to anon, authenticated;

-- Every five minutes from 8:00 to 13:55 in Brasília (UTC-3).
select cron.schedule(
  'confession-emails', '*/5 11-16 * * *', 'select private.send_confession_emails()'
);
