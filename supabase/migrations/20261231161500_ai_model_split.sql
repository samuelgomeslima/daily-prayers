-- All the apps of the owner stay on the free plan of Groq, which gives each model 100 requests a day
-- for all of them together. This app may use 45 on gpt-oss-120b and, when they end, 40 on
-- gpt-oss-20b. Audio goes to another model, but still counts for the person and for the app.
update private.ai_limits set global_daily_limit = 85;

create table private.ai_models (
  model text primary key,
  -- The lowest one with room for the request is used.
  priority smallint not null unique,
  daily_limit integer not null check (daily_limit >= 0)
);

insert into private.ai_models (model, priority, daily_limit)
values ('openai/gpt-oss-120b', 1, 45), ('openai/gpt-oss-20b', 2, 40);

-- The requests that reach Groq, which may be more than one for each request of a person.
create table private.ai_model_usage (
  usage_date date not null,
  model text not null references private.ai_models (model) on update cascade on delete cascade,
  request_count integer not null,
  primary key (usage_date, model)
);

alter table private.ai_models enable row level security;
alter table private.ai_model_usage enable row level security;

-- Counts one AI request of the signed-in person and says which model answers it. "p_chat_calls" is
-- how many times the chat model will be asked, 0 for audio. All of them go to the same model.
-- consume_ai_quota() stays until the site that calls it is replaced.
create function public.consume_ai_request(p_chat_calls integer)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_today date := (now() at time zone 'America/Sao_Paulo')::date;
  v_model text;
begin
  if p_chat_calls is null or p_chat_calls not between 0 and 3 then
    raise exception 'invalid number of calls' using errcode = '22023';
  end if;

  -- The same lock of consume_ai_quota(), taken before choosing the model.
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('consume_ai_quota', 0));

  if p_chat_calls > 0 then
    select models.model
      into v_model
      from private.ai_models as models
      left join private.ai_model_usage as usage
        on usage.model = models.model and usage.usage_date = v_today
     where coalesce(usage.request_count, 0) + p_chat_calls <= models.daily_limit
     order by models.priority
     limit 1;

    if v_model is null then
      return jsonb_build_object('allowed', false);
    end if;
  end if;

  if not public.consume_ai_quota() then
    return jsonb_build_object('allowed', false);
  end if;

  if v_model is not null then
    insert into private.ai_model_usage as usage (usage_date, model, request_count)
    values (v_today, v_model, p_chat_calls)
    on conflict (usage_date, model) do update
      set request_count = usage.request_count + excluded.request_count;
  end if;

  return jsonb_build_object('allowed', true, 'model', v_model);
end;
$$;

revoke execute on function public.consume_ai_request(integer) from public, anon;
grant execute on function public.consume_ai_request(integer) to authenticated;
