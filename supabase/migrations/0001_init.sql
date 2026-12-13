-- Portfolio di Ilaria Ferrari: schema iniziale. Ripetibile (idempotente).
-- Esegui nel SQL Editor di Supabase oppure con `supabase db push`.
-- Tutto l'accesso ai dati passa dal server Next.js con la chiave service_role:
-- RLS è attiva e NON esistono policy per anon/authenticated, quindi l'accesso diretto è negato.

create extension if not exists pgcrypto;

create or replace function public.set_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

-- ARTICOLI -----------------------------------------------------------------
create table if not exists public.articles (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null check (char_length(title) between 1 and 300),
  outlet text not null default '' check (char_length(outlet) <= 120),
  topic text not null default '' check (char_length(topic) <= 120),
  summary text not null default '' check (char_length(summary) <= 600),
  body_text text not null default '' check (char_length(body_text) <= 100000),
  original_url text check (original_url is null or original_url ~* '^https?://'),
  paywalled boolean not null default false,
  published_on date,
  status text not null default 'draft' check (status in ('draft', 'published', 'withdrawn')),
  image_path text,
  image_alt text not null default '',
  image_credit text not null default '',
  pdf_path text,
  pdf_visible boolean not null default false,
  rights_confirmed boolean not null default false,
  featured_position smallint check (featured_position between 1 and 6),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists articles_featured_position_key
  on public.articles (featured_position) where featured_position is not null;
create index if not exists articles_status_date_idx on public.articles (status, published_on desc);

-- PODCAST ------------------------------------------------------------------
create table if not exists public.podcasts (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 200),
  description text not null default '' check (char_length(description) <= 1500),
  youtube_url text check (youtube_url is null or youtube_url ~* '^https?://'),
  spotify_url text check (spotify_url is null or spotify_url ~* '^https?://'),
  image_path text,
  image_alt text not null default '',
  position integer not null default 0,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ALTRI PROGETTI -------------------------------------------------------------
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 200),
  kind text not null default '' check (char_length(kind) <= 80),
  description text not null default '' check (char_length(description) <= 1500),
  url text check (url is null or url ~* '^https?://'),
  image_path text,
  image_alt text not null default '',
  position integer not null default 0,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- PROFILO (riga singola) ----------------------------------------------------
create table if not exists public.profile (
  id smallint primary key default 1 check (id = 1),
  headline text not null default 'Ilaria Ferrari, giornalista e divulgatrice',
  bio_short text not null default '',
  bio_long text not null default '',
  areas text not null default '',
  services text not null default 'Scrittura giornalistica
Realizzazione di podcast
Progetti di divulgazione, presentazioni di film e rassegne',
  public_email text,
  linkedin_url text check (linkedin_url is null or linkedin_url ~* '^https?://'),
  instagram_url text check (instagram_url is null or instagram_url ~* '^https?://'),
  portrait_path text,
  portrait_alt text not null default '',
  updated_at timestamptz not null default now()
);
insert into public.profile (id) values (1) on conflict (id) do nothing;

alter table public.articles enable row level security;
alter table public.podcasts enable row level security;
alter table public.projects enable row level security;
alter table public.profile enable row level security;

do $$
declare t text;
begin
  foreach t in array array['articles', 'podcasts', 'projects', 'profile'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop trigger if exists %I on public.%I', t || '_updated_at', t);
    execute format('create trigger %I before update on public.%I for each row execute function public.set_updated_at()', t || '_updated_at', t);
  end loop;
end $$;

-- Le tabelle non sono raggiungibili con le chiavi pubbliche.
revoke all on public.articles, public.podcasts, public.projects, public.profile from anon, authenticated;

-- STORAGE -------------------------------------------------------------------
-- Un solo bucket PRIVATO: nessun URL pubblico permanente. I file sono serviti
-- dal sito (/media, /files) solo se il contenuto è pubblicato e autorizzato.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', false, 10485760,
        array['application/pdf', 'image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = false,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;
