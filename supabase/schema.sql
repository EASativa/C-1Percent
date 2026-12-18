-- C-1% · Esquema de Supabase
-- Ejecutar completo en: Supabase Dashboard > SQL Editor > New query > Run
-- Es idempotente en tablas/índices; las políticas se recrean con DROP IF EXISTS.

create extension if not exists "pgcrypto";

-- ───────────── Tipos ─────────────
do $$ begin
  create type pilar_enum as enum ('disciplina', 'prioridades', 'extras');
exception when duplicate_object then null; end $$;

-- ───────────── Tablas ─────────────
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  objetivo text,
  horas_sueno numeric(3,1) check (horas_sueno is null or (horas_sueno >= 0 and horas_sueno <= 24)),
  onboarding_completado boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.activities (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  nombre text not null check (char_length(nombre) between 1 and 80),
  pilar pilar_enum not null,
  -- 0 = Lunes ... 6 = Domingo
  dias_semana int[] not null default '{}'
    check (dias_semana <@ array[0,1,2,3,4,5,6]),
  horario time,
  peso int check (peso is null or (peso between 1 and 100)),
  activa boolean not null default true,
  created_at timestamptz not null default now(),
  -- El peso solo aplica a Prioridades (y es obligatorio ahí)
  constraint peso_solo_prioridades check (
    (pilar = 'prioridades' and peso is not null) or (pilar <> 'prioridades' and peso is null)
  )
);

create table if not exists public.day_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  activity_id uuid not null references public.activities(id) on delete cascade,
  fecha date not null,
  cumplido boolean not null default false,
  es_extra boolean not null default false,
  created_at timestamptz not null default now(),
  unique (user_id, activity_id, fecha)
);

-- ───────────── Índices ─────────────
create index if not exists idx_activities_user on public.activities(user_id) where activa;
create index if not exists idx_day_logs_user_fecha on public.day_logs(user_id, fecha);
create index if not exists idx_day_logs_activity on public.day_logs(activity_id);

-- ───────────── RLS ─────────────
alter table public.profiles   enable row level security;
alter table public.activities enable row level security;
alter table public.day_logs   enable row level security;

-- profiles
drop policy if exists "profiles_select_own" on public.profiles;
drop policy if exists "profiles_insert_own" on public.profiles;
drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_select_own" on public.profiles for select using (auth.uid() = id);
create policy "profiles_insert_own" on public.profiles for insert with check (auth.uid() = id);
create policy "profiles_update_own" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);

-- activities
drop policy if exists "activities_select_own" on public.activities;
drop policy if exists "activities_insert_own" on public.activities;
drop policy if exists "activities_update_own" on public.activities;
drop policy if exists "activities_delete_own" on public.activities;
create policy "activities_select_own" on public.activities for select using (auth.uid() = user_id);
create policy "activities_insert_own" on public.activities for insert with check (auth.uid() = user_id);
create policy "activities_update_own" on public.activities for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "activities_delete_own" on public.activities for delete using (auth.uid() = user_id);

-- day_logs (además exige que la actividad sea del mismo usuario)
drop policy if exists "day_logs_select_own" on public.day_logs;
drop policy if exists "day_logs_insert_own" on public.day_logs;
drop policy if exists "day_logs_update_own" on public.day_logs;
drop policy if exists "day_logs_delete_own" on public.day_logs;
create policy "day_logs_select_own" on public.day_logs for select using (auth.uid() = user_id);
create policy "day_logs_insert_own" on public.day_logs for insert with check (
  auth.uid() = user_id
  and exists (select 1 from public.activities a where a.id = activity_id and a.user_id = auth.uid())
);
create policy "day_logs_update_own" on public.day_logs for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "day_logs_delete_own" on public.day_logs for delete using (auth.uid() = user_id);

-- ───────────── Perfil automático al registrarse ─────────────
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id) values (new.id) on conflict (id) do nothing;
  return new;
end; $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
