-- Run this once in your free Supabase SQL Editor when you deploy to production
create table if not exists public.waitlist_leads (
  id text primary key,
  email text not null,
  role text default 'SaaS Founder',
  plan_interest text default 'starter',
  alert_channel text default 'email',
  competitor_urls jsonb default '[]'::jsonb,
  created_at timestamptz default now()
);

create table if not exists public.snapshots (
  id text primary key,
  url text not null,
  domain text not null,
  content_hash text not null,
  payload jsonb not null,
  captured_at timestamptz default now()
);

create index if not exists idx_snapshots_url_captured on public.snapshots (url, captured_at desc);
