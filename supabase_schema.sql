-- MONSOONWATCH incident persistence + responder-only access.
-- Run in Supabase SQL Editor. Create responder users in Authentication first,
-- then insert their auth.users UUID into responder_profiles (see README section).

create table if not exists public.responder_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('responder', 'commander')),
  display_name text,
  created_at timestamptz not null default now()
);

create or replace function public.is_monsoonwatch_responder()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.responder_profiles rp
    where rp.user_id = auth.uid()
  );
$$;

create table if not exists public.incidents (
  id text primary key,
  incident_type text not null,
  title text not null,
  description text not null default '',
  location text not null,
  latitude double precision not null check (latitude between -90 and 90),
  longitude double precision not null check (longitude between -180 and 180),
  image_url text,
  priority text not null default 'MODERATE' check (priority in ('LOW','MODERATE','IMPORTANT','HIGH','CRITICAL')),
  status text not null default 'REPORTED' check (status in ('REPORTED','UNDER_REVIEW','VERIFIED','DISPATCHED','ON_SCENE','RESOLVED','DISMISSED')),
  source_type text not null check (source_type in ('CITIZEN_REPORT','CITIZEN_SOS','SENSOR_TRIGGER','DEMO_SIMULATION')),
  is_sos boolean not null default false,
  is_simulated boolean not null default false,
  reporter_session_id text,
  internal_notes jsonb not null default '[]'::jsonb,
  assigned_resource_ids jsonb not null default '[]'::jsonb,
  timeline jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists incidents_created_at_idx on public.incidents (created_at desc);
create index if not exists incidents_active_idx on public.incidents (status, created_at desc);

alter table public.incidents enable row level security;
alter table public.responder_profiles enable row level security;

grant usage on schema public to anon, authenticated;
grant insert on public.incidents to anon, authenticated;
grant select, update on public.incidents to authenticated;
grant select on public.responder_profiles to authenticated;
revoke all on function public.is_monsoonwatch_responder() from public;
grant execute on function public.is_monsoonwatch_responder() to authenticated;

drop policy if exists "Public can submit citizen incidents" on public.incidents;
create policy "Public can submit citizen incidents"
on public.incidents for insert to anon, authenticated
with check (
  is_simulated = false
  and source_type in ('CITIZEN_REPORT', 'CITIZEN_SOS')
  and ((is_sos = true and source_type = 'CITIZEN_SOS') or (is_sos = false and source_type = 'CITIZEN_REPORT'))
);

drop policy if exists "Responders can read incidents" on public.incidents;
create policy "Responders can read incidents"
on public.incidents for select to authenticated
using (public.is_monsoonwatch_responder());

drop policy if exists "Responders can update incidents" on public.incidents;
create policy "Responders can update incidents"
on public.incidents for update to authenticated
using (public.is_monsoonwatch_responder())
with check (public.is_monsoonwatch_responder());

drop policy if exists "Responders can read own profile" on public.responder_profiles;
create policy "Responders can read own profile"
on public.responder_profiles for select to authenticated
using (user_id = auth.uid());

-- Enable Realtime publication for incident changes.
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'incidents'
  ) then
    alter publication supabase_realtime add table public.incidents;
  end if;
end $$;
