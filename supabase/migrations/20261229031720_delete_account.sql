-- Lets the signed-in person delete their own account, as Google Play and the App Store require.
-- Every table that points to auth.users deletes in cascade, so nothing of the person stays.
-- A new table with personal data must do the same.
create function public.delete_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
begin
  if v_user is null then
    raise exception 'authentication required' using errcode = '42501';
  end if;

  delete from auth.users where id = v_user;
end;
$$;

revoke execute on function public.delete_account() from public, anon;
grant execute on function public.delete_account() to authenticated;

-- The rows of ai_usage go away with the account, so the daily total of the whole app is counted
-- apart. Otherwise, deleting an account and creating another would give the requests back.
create table private.ai_daily_usage (
  usage_date date primary key,
  request_count integer not null
);

alter table private.ai_daily_usage enable row level security;

insert into private.ai_daily_usage (usage_date, request_count)
select usage_date, sum(request_count) from private.ai_usage group by usage_date;

create or replace function public.consume_ai_quota()
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_today date := (now() at time zone 'America/Sao_Paulo')::date;
  v_month date := date_trunc('month', now() at time zone 'America/Sao_Paulo')::date;
  v_limits private.ai_limits;
  v_user_count integer;
  v_global_count bigint;
  v_month_count integer;
begin
  if v_user is null then
    raise exception 'authentication required' using errcode = '42501';
  end if;

  -- One request at a time, so that simultaneous ones cannot pass the global limit together.
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('consume_ai_quota', 0));

  select * into strict v_limits from private.ai_limits;

  select coalesce(sum(request_count), 0)
    into v_user_count
    from private.ai_usage
   where user_id = v_user and usage_date = v_today;

  select coalesce(sum(request_count), 0)
    into v_global_count
    from private.ai_daily_usage
   where usage_date = v_today;

  select coalesce(sum(request_count), 0)
    into v_month_count
    from private.ai_monthly_usage
   where month = v_month;

  if v_user_count >= v_limits.user_daily_limit
     or v_global_count >= v_limits.global_daily_limit
     or v_month_count >= v_limits.global_monthly_limit then
    return false;
  end if;

  insert into private.ai_usage as usage (user_id, usage_date, request_count)
  values (v_user, v_today, 1)
  on conflict (user_id, usage_date) do update set request_count = usage.request_count + 1;

  insert into private.ai_daily_usage as usage (usage_date, request_count)
  values (v_today, 1)
  on conflict (usage_date) do update set request_count = usage.request_count + 1;

  insert into private.ai_monthly_usage as usage (month, request_count)
  values (v_month, 1)
  on conflict (month) do update set request_count = usage.request_count + 1;

  return true;
end;
$$;
