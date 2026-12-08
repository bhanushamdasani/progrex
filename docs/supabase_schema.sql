-- Supabase PostgreSQL Schema with Row Level Security (RLS)
-- Optional cloud sync schema for AetherFit OS

create extension if not exists "uuid-ossp";

create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  name text not null default 'Athlete',
  age int not null default 23,
  sex text not null default 'male',
  height_cm numeric not null default 183,
  weight_kg numeric not null default 110,
  target_weight_kg numeric not null default 85,
  experience_months int not null default 2,
  knee_pain_level int not null default 2,
  elbow_pain_level int not null default 2,
  daily_step_target int not null default 8500,
  study_target_hours numeric not null default 6,
  calorie_override int,
  protein_override int,
  equipment jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.workout_sessions (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users on delete cascade not null,
  plan_day text not null,
  started_at timestamptz not null,
  completed_at timestamptz,
  total_volume_kg numeric not null default 0,
  exercises jsonb not null default '[]'::jsonb,
  notes text
);

create table if not exists public.meal_logs (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users on delete cascade not null,
  log_date date not null,
  slot text not null,
  items jsonb not null default '[]'::jsonb,
  total_kcal numeric not null default 0,
  total_protein numeric not null default 0,
  total_carbs numeric not null default 0,
  total_fat numeric not null default 0,
  total_fibre numeric not null default 0
);

create table if not exists public.daily_metrics (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users on delete cascade not null,
  log_date date not null,
  weight_kg numeric,
  steps int,
  water_liters numeric,
  sleep_hours numeric,
  sleep_quality int,
  readiness_score int,
  study_minutes int,
  waist_cm numeric,
  hip_cm numeric,
  chest_cm numeric,
  thigh_cm numeric,
  arm_cm numeric,
  unique(user_id, log_date)
);

-- Enable RLS
alter table public.profiles enable row level security;
alter table public.workout_sessions enable row level security;
alter table public.meal_logs enable row level security;
alter table public.daily_metrics enable row level security;

-- Policies: users can only read/write their own rows
create policy "Users manage own profile" on public.profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

create policy "Users manage own workouts" on public.workout_sessions
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own meals" on public.meal_logs
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own metrics" on public.daily_metrics
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
