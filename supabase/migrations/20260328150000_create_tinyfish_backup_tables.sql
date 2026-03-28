create extension if not exists pgcrypto;

create table if not exists public.tinyfish_runs (
  id uuid primary key default gen_random_uuid(),
  tinyfish_run_id text not null unique,
  status text not null,
  goal text null,
  source_url text null,
  created_at_tinyfish timestamptz null,
  started_at_tinyfish timestamptz null,
  finished_at_tinyfish timestamptz null,
  raw_run jsonb not null,
  result_kind text null,
  imported_at timestamptz not null default now()
);

create index if not exists tinyfish_runs_status_idx
  on public.tinyfish_runs (status);

create index if not exists tinyfish_runs_finished_at_idx
  on public.tinyfish_runs (finished_at_tinyfish desc nulls last);

create table if not exists public.tinyfish_results (
  id uuid primary key default gen_random_uuid(),
  tinyfish_run_id text not null references public.tinyfish_runs (tinyfish_run_id) on delete cascade,
  item_index integer not null,
  title text null,
  issuer text null,
  source_url text null,
  deadline timestamptz null,
  summary text null,
  raw_item jsonb not null,
  imported_at timestamptz not null default now(),
  unique (tinyfish_run_id, item_index)
);

create index if not exists tinyfish_results_run_id_idx
  on public.tinyfish_results (tinyfish_run_id);

create index if not exists tinyfish_results_deadline_idx
  on public.tinyfish_results (deadline asc nulls last);
