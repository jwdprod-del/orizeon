-- Exécuter dans le SQL editor d’un projet Supabase dédié. Ne jamais exposer service_role.
create table if not exists public.orizeon_requests (
  request_id text primary key,
  created_at timestamptz not null default now(),
  kind text not null check (kind in ('contact','reservation')),
  first_name text not null,
  last_name text not null,
  email text not null,
  phone text,
  profile text not null,
  organization text,
  course text,
  session text,
  topic text,
  message text,
  accepted_privacy boolean not null,
  accepted_conditions boolean not null,
  notification_status text not null default 'pending',
  status text not null default 'new'
);
alter table public.orizeon_requests enable row level security;
revoke all on public.orizeon_requests from anon, authenticated;
grant select,insert,update on public.orizeon_requests to service_role;
create index if not exists orizeon_req_email_time on public.orizeon_requests(email,created_at desc);
-- Gérer les demandes dans le dashboard Supabase : new / contacted / confirmed / declined.
-- Préinscriptions uniquement, la capacité finale est contrôlée avant confirmation écrite par ORIZEON.
