-- Dates of each person's confessions. Only the date is stored: what is marked in the
-- examination of conscience never leaves the device.
create table public.confessions (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  confessed_on date not null check (confessed_on >= date '1900-01-01'),
  created_at timestamptz not null default now(),
  -- One per day, so that repeating a request never records the same confession twice.
  primary key (user_id, confessed_on)
);

alter table public.confessions enable row level security;

create policy "Read own confessions" on public.confessions
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Record own confessions" on public.confessions
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Remove own confessions" on public.confessions
  for delete to authenticated using ((select auth.uid()) = user_id);

revoke all on public.confessions from anon, authenticated;
grant select, delete on public.confessions to authenticated;
grant insert (user_id, confessed_on) on public.confessions to authenticated;

-- Monthly reminder. Without a row, the reminder is on.
create table public.confession_settings (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  reminder_enabled boolean not null default true
);

alter table public.confession_settings enable row level security;

create policy "Read own confession settings" on public.confession_settings
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Create own confession settings" on public.confession_settings
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Edit own confession settings" on public.confession_settings
  for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

revoke all on public.confession_settings from anon, authenticated;
grant select, insert, update on public.confession_settings to authenticated;
