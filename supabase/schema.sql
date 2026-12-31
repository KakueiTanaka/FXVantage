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

-- Seed instrument
insert into public.instruments (symbol, name)
values ('USDJPY', 'USD / JPY')
on conflict (symbol) do nothing;
