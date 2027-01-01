-- Errors of the screens and of the server, for the owner's panel, which reads this table. Nobody
-- who uses the app can read them. They carry no account, and the app only sends texts written in
-- its own code and technical codes: never what a person typed.
create schema monitoring;
revoke all on schema monitoring from public, anon, authenticated;

create table monitoring.app_errors (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  source text not null check (source in ('tela', 'servidor')),
  place text not null check (char_length(place) between 1 and 100),
  message text not null check (char_length(message) between 1 and 500)
);

create index app_errors_at_idx on monitoring.app_errors (at);

alter table monitoring.app_errors enable row level security;
revoke all on monitoring.app_errors from public, anon, authenticated;

-- Records one error. Anyone may call it, because people use the app without an account, so the
-- limits are here: 200 errors a day from each source, and 20 a day of the same one. Returns
-- false, without recording, when a limit was reached.
create function public.report_error(p_source text, p_place text, p_message text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_place text := left(btrim(p_place), 100);
  v_message text := left(btrim(p_message), 500);
  v_today timestamptz :=
    date_trunc('day', now() at time zone 'America/Sao_Paulo') at time zone 'America/Sao_Paulo';
  v_total integer;
  v_same integer;
begin
  if p_source is null or p_source not in ('tela', 'servidor')
     or coalesce(v_place, '') = '' or coalesce(v_message, '') = '' then
    raise exception 'invalid error report' using errcode = '22023';
  end if;

  -- One report at a time, so that simultaneous ones cannot pass the limit together.
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('report_error', 0));

  select count(*), count(*) filter (where place = v_place and message = v_message)
    into v_total, v_same
    from monitoring.app_errors
   where at >= v_today and source = p_source;

  if v_total >= 200 or v_same >= 20 then
    return false;
  end if;

  insert into monitoring.app_errors (source, place, message)
  values (p_source, v_place, v_message);

  return true;
end;
$$;

revoke execute on function public.report_error(text, text, text) from public;
grant execute on function public.report_error(text, text, text) to anon, authenticated;

-- Every day at 3:40 in Brasília (UTC-3).
select cron.schedule(
  'delete-old-app-errors', '40 6 * * *',
  $$delete from monitoring.app_errors where at < now() - interval '30 days'$$
);
