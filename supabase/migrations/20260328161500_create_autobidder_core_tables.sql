create extension if not exists pgcrypto;

do $$
begin
  if not exists (
    select 1 from pg_type where typname = 'app_role' and typnamespace = 'public'::regnamespace
  ) then
    create type public.app_role as enum ('admin', 'contractor', 'viewer');
  end if;

  if not exists (
    select 1 from pg_type where typname = 'bid_status' and typnamespace = 'public'::regnamespace
  ) then
    create type public.bid_status as enum (
      'discovered',
      'processing',
      'drafting',
      'ready_for_review',
      'approved',
      'submitted',
      'archived'
    );
  end if;

  if not exists (
    select 1 from pg_type where typname = 'document_kind' and typnamespace = 'public'::regnamespace
  ) then
    create type public.document_kind as enum (
      'rfp',
      'attachment',
      'parsed_output',
      'submission_artifact'
    );
  end if;

  if not exists (
    select 1 from pg_type where typname = 'submission_status' and typnamespace = 'public'::regnamespace
  ) then
    create type public.submission_status as enum (
      'draft',
      'needs_review',
      'approved',
      'rejected',
      'submitted',
      'failed'
    );
  end if;

  if not exists (
    select 1 from pg_type where typname = 'agent_run_type' and typnamespace = 'public'::regnamespace
  ) then
    create type public.agent_run_type as enum (
      'discovery',
      'document',
      'analysis',
      'prefill',
      'submission',
      'notification'
    );
  end if;

  if not exists (
    select 1 from pg_type where typname = 'agent_run_status' and typnamespace = 'public'::regnamespace
  ) then
    create type public.agent_run_status as enum (
      'queued',
      'running',
      'succeeded',
      'failed',
      'cancelled'
    );
  end if;
end
$$;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table if not exists public.companies (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.users (
  id uuid primary key references auth.users (id) on delete cascade,
  company_id uuid null references public.companies (id) on delete set null,
  email text not null unique,
  full_name text null,
  title text null,
  avatar_url text null,
  role public.app_role not null default 'viewer',
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.bids (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id) on delete cascade,
  tinyfish_result_id uuid null references public.tinyfish_results (id) on delete set null,
  external_id text null,
  title text not null,
  source_url text not null,
  deadline timestamptz null,
  status public.bid_status not null default 'discovered',
  priority integer not null default 0,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id) on delete cascade,
  bid_id uuid not null references public.bids (id) on delete cascade,
  name text not null,
  kind public.document_kind not null default 'attachment',
  storage_path text null,
  file_url text null,
  parsed_content jsonb not null default '{}'::jsonb,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.submissions (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id) on delete cascade,
  bid_id uuid not null references public.bids (id) on delete cascade,
  status public.submission_status not null default 'draft',
  payload jsonb not null default '{}'::jsonb,
  approved_by uuid null references public.users (id) on delete set null,
  submitted_at timestamptz null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.agent_runs (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id) on delete cascade,
  bid_id uuid null references public.bids (id) on delete cascade,
  submission_id uuid null references public.submissions (id) on delete cascade,
  tinyfish_run_id text null references public.tinyfish_runs (tinyfish_run_id) on delete set null,
  type public.agent_run_type not null,
  status public.agent_run_status not null default 'queued',
  logs jsonb not null default '[]'::jsonb,
  context jsonb not null default '{}'::jsonb,
  started_at timestamptz null,
  finished_at timestamptz null,
  created_by uuid null references public.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists users_company_id_idx
  on public.users (company_id);

create index if not exists bids_company_id_idx
  on public.bids (company_id);

create index if not exists bids_status_deadline_idx
  on public.bids (status, deadline asc nulls last);

create index if not exists bids_tinyfish_result_id_idx
  on public.bids (tinyfish_result_id);

create index if not exists documents_company_id_idx
  on public.documents (company_id);

create index if not exists documents_bid_id_kind_idx
  on public.documents (bid_id, kind);

create index if not exists submissions_company_id_idx
  on public.submissions (company_id);

create index if not exists submissions_bid_id_status_idx
  on public.submissions (bid_id, status);

create index if not exists agent_runs_company_id_idx
  on public.agent_runs (company_id);

create index if not exists agent_runs_status_created_at_idx
  on public.agent_runs (status, created_at desc);

create index if not exists agent_runs_tinyfish_run_id_idx
  on public.agent_runs (tinyfish_run_id);

drop trigger if exists companies_set_updated_at on public.companies;
create trigger companies_set_updated_at
before update on public.companies
for each row
execute function public.set_updated_at();

drop trigger if exists users_set_updated_at on public.users;
create trigger users_set_updated_at
before update on public.users
for each row
execute function public.set_updated_at();

drop trigger if exists bids_set_updated_at on public.bids;
create trigger bids_set_updated_at
before update on public.bids
for each row
execute function public.set_updated_at();

drop trigger if exists documents_set_updated_at on public.documents;
create trigger documents_set_updated_at
before update on public.documents
for each row
execute function public.set_updated_at();

drop trigger if exists submissions_set_updated_at on public.submissions;
create trigger submissions_set_updated_at
before update on public.submissions
for each row
execute function public.set_updated_at();

drop trigger if exists agent_runs_set_updated_at on public.agent_runs;
create trigger agent_runs_set_updated_at
before update on public.agent_runs
for each row
execute function public.set_updated_at();

create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.users (id, email, full_name)
  values (
    new.id,
    coalesce(new.email, concat(new.id::text, '@placeholder.local')),
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(coalesce(new.email, ''), '@', 1))
  )
  on conflict (id) do update
    set email = excluded.email;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row
execute function public.handle_new_auth_user();

create or replace function public.current_company_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select company_id
  from public.users
  where id = auth.uid();
$$;

create or replace function public.current_user_role()
returns public.app_role
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (select role from public.users where id = auth.uid()),
    'viewer'::public.app_role
  );
$$;

create or replace function public.is_company_member(target_company_id uuid)
returns boolean
language sql
stable
as $$
  select target_company_id is not null
    and target_company_id = public.current_company_id();
$$;

create or replace function public.can_manage_company(target_company_id uuid)
returns boolean
language sql
stable
as $$
  select public.is_company_member(target_company_id)
    and public.current_user_role() in ('admin', 'contractor');
$$;

alter table public.companies enable row level security;
alter table public.users enable row level security;
alter table public.bids enable row level security;
alter table public.documents enable row level security;
alter table public.submissions enable row level security;
alter table public.agent_runs enable row level security;

drop policy if exists "companies_select_own" on public.companies;
create policy "companies_select_own"
on public.companies
for select
to authenticated
using (id = public.current_company_id());

drop policy if exists "companies_update_admin" on public.companies;
create policy "companies_update_admin"
on public.companies
for update
to authenticated
using (public.current_user_role() = 'admin' and id = public.current_company_id())
with check (public.current_user_role() = 'admin' and id = public.current_company_id());

drop policy if exists "users_select_company" on public.users;
create policy "users_select_company"
on public.users
for select
to authenticated
using (
  id = auth.uid()
  or (
    company_id is not null
    and company_id = public.current_company_id()
  )
);

drop policy if exists "users_update_self_or_admin" on public.users;
create policy "users_update_self_or_admin"
on public.users
for update
to authenticated
using (
  id = auth.uid()
  or (
    public.current_user_role() = 'admin'
    and company_id = public.current_company_id()
  )
)
with check (
  id = auth.uid()
  or (
    public.current_user_role() = 'admin'
    and company_id = public.current_company_id()
  )
);

drop policy if exists "bids_select_company" on public.bids;
create policy "bids_select_company"
on public.bids
for select
to authenticated
using (public.is_company_member(company_id));

drop policy if exists "bids_insert_manage" on public.bids;
create policy "bids_insert_manage"
on public.bids
for insert
to authenticated
with check (public.can_manage_company(company_id));

drop policy if exists "bids_update_manage" on public.bids;
create policy "bids_update_manage"
on public.bids
for update
to authenticated
using (public.can_manage_company(company_id))
with check (public.can_manage_company(company_id));

drop policy if exists "bids_delete_admin" on public.bids;
create policy "bids_delete_admin"
on public.bids
for delete
to authenticated
using (public.current_user_role() = 'admin' and company_id = public.current_company_id());

drop policy if exists "documents_select_company" on public.documents;
create policy "documents_select_company"
on public.documents
for select
to authenticated
using (public.is_company_member(company_id));

drop policy if exists "documents_insert_manage" on public.documents;
create policy "documents_insert_manage"
on public.documents
for insert
to authenticated
with check (public.can_manage_company(company_id));

drop policy if exists "documents_update_manage" on public.documents;
create policy "documents_update_manage"
on public.documents
for update
to authenticated
using (public.can_manage_company(company_id))
with check (public.can_manage_company(company_id));

drop policy if exists "documents_delete_admin" on public.documents;
create policy "documents_delete_admin"
on public.documents
for delete
to authenticated
using (public.current_user_role() = 'admin' and company_id = public.current_company_id());

drop policy if exists "submissions_select_company" on public.submissions;
create policy "submissions_select_company"
on public.submissions
for select
to authenticated
using (public.is_company_member(company_id));

drop policy if exists "submissions_insert_manage" on public.submissions;
create policy "submissions_insert_manage"
on public.submissions
for insert
to authenticated
with check (public.can_manage_company(company_id));

drop policy if exists "submissions_update_manage" on public.submissions;
create policy "submissions_update_manage"
on public.submissions
for update
to authenticated
using (public.can_manage_company(company_id))
with check (public.can_manage_company(company_id));

drop policy if exists "submissions_delete_admin" on public.submissions;
create policy "submissions_delete_admin"
on public.submissions
for delete
to authenticated
using (public.current_user_role() = 'admin' and company_id = public.current_company_id());

drop policy if exists "agent_runs_select_company" on public.agent_runs;
create policy "agent_runs_select_company"
on public.agent_runs
for select
to authenticated
using (public.is_company_member(company_id));

drop policy if exists "agent_runs_insert_manage" on public.agent_runs;
create policy "agent_runs_insert_manage"
on public.agent_runs
for insert
to authenticated
with check (public.can_manage_company(company_id));

drop policy if exists "agent_runs_update_manage" on public.agent_runs;
create policy "agent_runs_update_manage"
on public.agent_runs
for update
to authenticated
using (public.can_manage_company(company_id))
with check (public.can_manage_company(company_id));

drop policy if exists "agent_runs_delete_admin" on public.agent_runs;
create policy "agent_runs_delete_admin"
on public.agent_runs
for delete
to authenticated
using (public.current_user_role() = 'admin' and company_id = public.current_company_id());

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    begin
      execute 'alter publication supabase_realtime add table public.bids';
    exception
      when duplicate_object then null;
    end;

    begin
      execute 'alter publication supabase_realtime add table public.documents';
    exception
      when duplicate_object then null;
    end;

    begin
      execute 'alter publication supabase_realtime add table public.submissions';
    exception
      when duplicate_object then null;
    end;

    begin
      execute 'alter publication supabase_realtime add table public.agent_runs';
    exception
      when duplicate_object then null;
    end;
  end if;
end
$$;
