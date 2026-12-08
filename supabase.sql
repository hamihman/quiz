-- Road Trip leaderboard + real answer percentages.
-- Run once in Supabase → SQL Editor → New query → paste all → Run.

create table if not exists public.scores (
  id bigint generated always as identity primary key,
  day date not null,
  name text not null check (char_length(name) between 2 and 16 and name ~ '^[A-Za-z0-9 _.-]+$'),
  km int not null check (km between 0 and 1200),
  hits int not null check (hits between 0 and 8),
  created_at timestamptz not null default now()
);
create index if not exists scores_day_km on public.scores (day, km desc);

create table if not exists public.picks (
  id bigint generated always as identity primary key,
  day date not null,
  cat text not null check (char_length(cat) <= 40),
  answer text not null check (char_length(answer) <= 80),
  created_at timestamptz not null default now()
);
create index if not exists picks_day_cat on public.picks (day, cat);

-- how many players picked each answer, per day and category
create or replace view public.pick_counts with (security_invoker = on) as
  select day, cat, answer, count(*)::int as n from public.picks group by day, cat, answer;

alter table public.scores enable row level security;
alter table public.picks enable row level security;

-- anyone can read; anyone can add a row for today only (±1 day for time zones); nobody can edit or delete
create policy "read scores" on public.scores for select to anon using (true);
create policy "add score"   on public.scores for insert to anon with check (day between current_date - 1 and current_date + 1);
create policy "read picks"  on public.picks  for select to anon using (true);
create policy "add pick"    on public.picks  for insert to anon with check (day between current_date - 1 and current_date + 1);
