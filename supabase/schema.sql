-- FX Arena MVP schema (Supabase/Postgres)

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  rating integer not null default 1500,
  participation_count integer not null default 0,
  avg_abs_error numeric(6,3),
  direction_hit_rate numeric(5,4),
  streak integer not null default 0,
  is_developer boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.instruments (
  id bigserial primary key,
  symbol text not null unique, -- e.g. USDJPY
  name text not null,
  min_rate numeric(6,2) not null default -20.00,
  max_rate numeric(6,2) not null default 20.00,
  tick numeric(6,2) not null default 0.01,
  is_active boolean not null default true
);

create table if not exists public.rounds (
  id bigserial primary key,
  instrument_id bigint not null references public.instruments(id),
  base_date date not null,
  target_date date not null,
  submission_open_at timestamptz not null,
  submission_close_at timestamptz not null,
  base_price numeric(12,4),
  target_price numeric(12,4),
  actual_rate_pct numeric(7,4),
  status text not null check (status in ('scheduled','open','locked','settled','void')) default 'scheduled',
  created_at timestamptz not null default now()
);

create table if not exists public.predictions (
  id bigserial primary key,
  round_id bigint references public.rounds(id) on delete cascade,
  round_key text, -- app-generated key (e.g. r-2026w-usdjpy) for MVP
  user_id uuid not null references public.profiles(id) on delete cascade,
  predicted_rate_pct numeric(6,2) not null,
  submitted_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  is_valid boolean not null default true,
  unique (round_id, user_id)
);

create unique index if not exists idx_predictions_round_key_user on public.predictions(round_key, user_id) where round_key is not null;

create table if not exists public.prediction_scores (
  id bigserial primary key,
  round_id bigint not null references public.rounds(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  error_pct numeric(7,4) not null,
  score numeric(6,2) not null,
  direction_hit boolean not null,
  rating_before integer not null,
  rating_after integer not null,
  created_at timestamptz not null default now(),
  unique (round_id, user_id)
);

create index if not exists idx_predictions_round on public.predictions(round_id);
create index if not exists idx_predictions_user on public.predictions(user_id);
create index if not exists idx_rounds_status on public.rounds(status);
create index if not exists idx_scores_user on public.prediction_scores(user_id);

create table if not exists public.job_runs (
  id bigserial primary key,
  job_name text not null,
  status text not null check (status in ('running','success','failed')),
  detail jsonb,
  started_at timestamptz not null default now(),
  finished_at timestamptz
);

create table if not exists public.round_results (
  round_key text primary key,
  pair text not null,
  base_date date not null,
  target_date date not null,
  base_close numeric(12,5),
  target_close numeric(12,5),
  actual_rate_pct numeric(8,4),
  settled_at timestamptz not null default now(),
  source text not null default 'dukascopy'
);

-- Seed instrument
insert into public.instruments (symbol, name)
values ('USDJPY', 'USD / JPY')
on conflict (symbol) do nothing;

-- RLS (defense in depth; server uses service role for controlled writes)
alter table public.profiles enable row level security;
alter table public.rounds enable row level security;
alter table public.predictions enable row level security;
alter table public.prediction_scores enable row level security;
alter table public.instruments enable row level security;
alter table public.round_results enable row level security;
alter table public.job_runs enable row level security;

-- profiles
drop policy if exists "profiles_select_all" on public.profiles;
create policy "profiles_select_all" on public.profiles for select using (true);
drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own" on public.profiles for insert with check (auth.uid() = id);
drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);

-- instruments/rounds/scores: readable
drop policy if exists "instruments_select_all" on public.instruments;
create policy "instruments_select_all" on public.instruments for select using (true);
drop policy if exists "rounds_select_all" on public.rounds;
create policy "rounds_select_all" on public.rounds for select using (true);
drop policy if exists "scores_select_all" on public.prediction_scores;
create policy "scores_select_all" on public.prediction_scores for select using (true);

drop policy if exists "round_results_select_all" on public.round_results;
create policy "round_results_select_all" on public.round_results for select using (true);

-- predictions: insert own only, no update/delete by client
create or replace function public.has_submitted(round_key_text text)
returns boolean
language sql
security definer
stable
as $$
  select exists(
    select 1 from public.predictions p
    where p.round_key = round_key_text and p.user_id = auth.uid()
  );
$$;

drop policy if exists "predictions_select_auth" on public.predictions;
drop policy if exists "predictions_select_after_submit" on public.predictions;
create policy "predictions_select_after_submit" on public.predictions
for select using (public.has_submitted(round_key));

drop policy if exists "predictions_insert_own" on public.predictions;
create policy "predictions_insert_own" on public.predictions
for insert with check (auth.uid() = user_id);
-- no update/delete policies => blocked for anon/authenticated clients
