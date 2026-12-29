-- Answers of the AI that people reported as wrong or offensive, which Google Play requires. The
-- app only writes here. Whoever maintains it reads the reports in the Supabase dashboard.
create table public.ai_reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  feature text not null check (feature in ('doctrine', 'life-plan', 'month-review')),
  question text not null default '' check (char_length(question) <= 500),
  answer text not null check (char_length(answer) between 1 and 10000),
  comment text not null default '' check (char_length(comment) <= 1000),
  created_at timestamptz not null default now()
);

create index ai_reports_user_idx on public.ai_reports (user_id);

alter table public.ai_reports enable row level security;

create policy "Report answers" on public.ai_reports
  for insert to authenticated with check ((select auth.uid()) = user_id);

revoke all on public.ai_reports from anon, authenticated;
grant insert (feature, question, answer, comment) on public.ai_reports to authenticated;
