-- Keeps the AI of the whole app under 50 US dollars a month, even if it moves to a paid plan.
-- One question to gpt-oss-120b on Groq uses at most about 5,000 input and 1,500 output tokens,
-- less than 0.003 dollars at the prices of December 2026, so 10,000 questions stay under 30.
-- Work this out again before changing the model or the limits of api/src/lib/doctrine.js.
alter table private.ai_limits
  add column global_monthly_limit integer not null default 10000 check (global_monthly_limit >= 0);

-- The free plan of Groq takes 100 requests a day, and nobody should use them all alone.
update private.ai_limits set user_daily_limit = 20, global_daily_limit = 100;

-- Apart from ai_usage, whose rows go away with the account of the person.
create table private.ai_monthly_usage (
  month date primary key,
  request_count integer not null
);

alter table private.ai_monthly_usage enable row level security;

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

  select coalesce(sum(request_count), 0),
         coalesce(sum(request_count) filter (where user_id = v_user), 0)
    into v_global_count, v_user_count
    from private.ai_usage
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

  insert into private.ai_monthly_usage as usage (month, request_count)
  values (v_month, 1)
  on conflict (month) do update set request_count = usage.request_count + 1;

  return true;
end;
$$;
