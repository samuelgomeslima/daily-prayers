-- Lets a shortcut of the iPhone, which Siri runs by its name, record a chaplet or a practice of the
-- life plan. A shortcut has no session: the link in it carries a key that says whose account it is.
-- The key only reaches the two functions at the end, which never return notes or the e-mail.
create table private.siri_keys (
  user_id uuid primary key references auth.users (id) on delete cascade,
  -- Kept as it is, because the app shows the links again whenever the person makes a shortcut.
  key text not null unique,
  -- Of the device that made the key, to know which day is today.
  timezone text not null,
  created_at timestamptz not null default now()
);

alter table private.siri_keys enable row level security;
revoke all on private.siri_keys from public, anon, authenticated;

create function public.siri_key()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select key from private.siri_keys where user_id = (select auth.uid());
$$;

-- Makes the key or, if there is one, replaces it, and then the old links stop working.
create function public.create_siri_key(p_timezone text default 'America/Sao_Paulo')
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_key text := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
  v_timezone text;
begin
  if v_user is null then
    raise exception 'authentication required' using errcode = '42501';
  end if;

  select name into v_timezone from pg_catalog.pg_timezone_names where name = p_timezone;

  insert into private.siri_keys (user_id, key, timezone)
  values (v_user, v_key, coalesce(v_timezone, 'America/Sao_Paulo'))
  on conflict (user_id) do update
    set key = excluded.key, timezone = excluded.timezone, created_at = now();

  return v_key;
end;
$$;

create function public.remove_siri_key()
returns void
language sql
security definer
set search_path = ''
as $$
  delete from private.siri_keys where user_id = (select auth.uid());
$$;

revoke execute on function public.siri_key(), public.create_siri_key(text),
  public.remove_siri_key() from public, anon;
grant execute on function public.siri_key(), public.create_siri_key(text),
  public.remove_siri_key() to authenticated;

-- What api/src/functions/siri.js needs to decide what to mark. Null when the key is not known.
create function public.siri_plan(p_key text)
returns json
language sql
stable
security definer
set search_path = ''
as $$
  select json_build_object(
    'today', owner.today,
    'practices', coalesce((
      select json_agg(json_build_object(
        'id', id, 'title', title, 'frequency', frequency, 'weekdays', weekdays,
        'time_of_day', time_of_day, 'tracker', tracker, 'created_at', created_at))
        from public.life_plan_practices where user_id = owner.user_id
    ), '[]'),
    -- As far back as the longest period that one mark fulfils, a month.
    'marks', coalesce((
      select json_agg(json_build_object('practice_id', practice_id, 'done_on', done_on))
        from public.life_plan_marks
       where user_id = owner.user_id and done_on >= owner.today - 31
    ), '[]'),
    'mass', coalesce((
      select json_agg(attended_on) from public.mass_attendances
       where user_id = owner.user_id and attended_on >= owner.today - 31
    ), '[]'),
    'confession', coalesce((
      select json_agg(confessed_on) from public.confessions
       where user_id = owner.user_id and confessed_on >= owner.today - 31
    ), '[]')
  )
  from (
    select user_id, (now() at time zone timezone)::date as today
      from private.siri_keys where key = p_key
  ) owner;
$$;

-- Records a practice, a chaplet or both at once. False when it repeats a chaplet of the last five
-- minutes, less than it takes to pray one: the phone may send the same request twice.
create function public.siri_record(
  p_key text,
  p_day date,
  p_practice_id uuid default null,
  p_chaplet_id text default null,
  p_quantity smallint default 1,
  p_completion_id uuid default gen_random_uuid()
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid;
  v_tracker text;
begin
  -- Locks the key, so that two requests at the same time go one after the other.
  select user_id into v_user from private.siri_keys where key = p_key for update;

  if v_user is null then
    raise exception 'unknown key' using errcode = '42501';
  end if;

  if p_chaplet_id is not null and exists (
    select 1 from public.rosary_completions
     where user_id = v_user
       and prayed_at > now() - interval '5 minutes'
       -- Those prayed in the app have the mysteries, as in "rosary-joyful".
       and (chaplet_id = p_chaplet_id
         or (p_chaplet_id = 'rosary' and chaplet_id like 'rosary-%'))
  ) then
    return false;
  end if;

  if p_practice_id is not null then
    select tracker into strict v_tracker
      from public.life_plan_practices where id = p_practice_id and user_id = v_user;

    if v_tracker = 'mass' then
      insert into public.mass_attendances (user_id, attended_on)
      values (v_user, p_day) on conflict do nothing;
    elsif v_tracker = 'confession' then
      insert into public.confessions (user_id, confessed_on)
      values (v_user, p_day) on conflict do nothing;
    else
      insert into public.life_plan_marks (user_id, practice_id, done_on)
      values (v_user, p_practice_id, p_day) on conflict do nothing;
    end if;
  end if;

  if p_chaplet_id is not null then
    insert into public.rosary_completions (id, user_id, chaplet_id, quantity)
    values (p_completion_id, v_user, p_chaplet_id, p_quantity) on conflict do nothing;
  end if;

  return true;
end;
$$;

revoke execute on function public.siri_plan(text),
  public.siri_record(text, date, uuid, text, smallint, uuid) from public, authenticated;
grant execute on function public.siri_plan(text),
  public.siri_record(text, date, uuid, text, smallint, uuid) to anon;
