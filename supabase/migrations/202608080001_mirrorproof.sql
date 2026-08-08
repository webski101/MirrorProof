create extension if not exists pgcrypto;

create type garment_category as enum ('upper_body', 'outer');
create type verification_status as enum ('draft', 'processing', 'preview_ready', 'awaiting_reality', 'verifying', 'verified', 'failed');

create table products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  brand text not null,
  category garment_category not null,
  description text not null,
  garment_image_path text not null,
  price numeric(10,2) not null check (price >= 0),
  currency text not null default 'USD',
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table verification_sessions (
  id uuid primary key default gen_random_uuid(),
  public_id text unique not null default ('MP' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 12))),
  product_id uuid not null references products(id),
  status verification_status not null default 'draft',
  person_image_path text,
  youcam_preview_path text,
  real_wear_image_path text,
  youcam_task_id text,
  youcam_status text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  completed_at timestamptz
);

create table verification_results (
  id uuid primary key default gen_random_uuid(),
  session_id uuid unique not null references verification_sessions(id) on delete cascade,
  overall_score numeric(5,2) not null check (overall_score between 0 and 100),
  colour_score numeric(5,2) not null check (colour_score between 0 and 100),
  pattern_score numeric(5,2) not null check (pattern_score between 0 and 100),
  silhouette_score numeric(5,2) not null check (silhouette_score between 0 and 100),
  length_score numeric(5,2) not null check (length_score between 0 and 100),
  person_preservation_score numeric(5,2) not null check (person_preservation_score between 0 and 100),
  analysis_confidence numeric(5,2) not null check (analysis_confidence between 0 and 100),
  reliability_label text not null,
  explanation jsonb not null default '[]'::jsonb,
  engine_version text not null,
  created_at timestamptz not null default now()
);

create view product_reliability_summaries as
select p.id as product_id, p.name, count(r.id) as completed_verifications,
  round(avg(r.overall_score),2) as average_overall_score,
  round(avg(r.colour_score),2) as average_colour_score,
  round(avg(r.pattern_score),2) as average_pattern_score,
  round(avg(r.silhouette_score),2) as average_silhouette_score,
  round(avg(r.length_score),2) as average_length_score,
  round(avg(r.person_preservation_score),2) as average_person_preservation_score,
  round(avg(r.analysis_confidence),2) as average_confidence,
  case
    when count(r.id) < 3 then 'Insufficient evidence'
    when avg(r.overall_score) >= 85 and avg(r.analysis_confidence) >= 75 and least(avg(r.colour_score),avg(r.pattern_score),avg(r.silhouette_score),avg(r.length_score),avg(r.person_preservation_score)) >= 70 then 'MirrorProof Verified'
    else 'Review recommended'
  end as badge_status
from products p
left join verification_sessions s on s.product_id = p.id
left join verification_results r on r.session_id = s.id
group by p.id, p.name;

alter table products enable row level security;
alter table verification_sessions enable row level security;
alter table verification_results enable row level security;

insert into storage.buckets (id, name, public) values ('verification-images','verification-images',false) on conflict (id) do nothing;
