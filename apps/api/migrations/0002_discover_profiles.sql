-- Discover: the public directory. A profile exists only if the person joined, and disappears with the account.
-- The allowed values repeat apps/api/src/modules/discover/options.ts (a test keeps them in sync).
create schema if not exists discover;
revoke all on schema discover from public;

create table discover.profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  github_id text not null unique,          -- stable GitHub account number (the login can change)
  github_login text not null,
  avatar_url text,
  seeking text[] not null,
  vibe text not null default 'either',
  level text not null,
  availability text not null,
  topics text[] not null default '{}',
  bio text not null default '',
  offer text not null default '',          -- "what I can bring"
  visible boolean not null default true,   -- false = hidden from the directory, kept for the owner
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_seeking_valid check (
    cardinality(seeking) between 1 and 4
    and seeking <@ array['collaborator', 'project', 'mentor', 'mentee']
  ),
  constraint profiles_vibe_valid check (vibe in ('fun', 'serious', 'either')),
  constraint profiles_level_valid check (level in ('beginner', 'intermediate', 'advanced', 'expert')),
  constraint profiles_availability_valid check (availability in ('few_hours', 'part_time', 'full_time')),
  constraint profiles_topics_max check (cardinality(topics) <= 5),
  constraint profiles_bio_max check (char_length(bio) <= 200),
  constraint profiles_offer_max check (char_length(offer) <= 140)
);

create index profiles_visible_idx on discover.profiles (updated_at desc) where visible;

-- Nothing here is readable from outside the API
do $$
begin
  if exists (select 1 from pg_roles where rolname = 'anon') then
    revoke all on schema discover from anon;
    revoke all on all tables in schema discover from anon;
  end if;
  if exists (select 1 from pg_roles where rolname = 'authenticated') then
    revoke all on schema discover from authenticated;
    revoke all on all tables in schema discover from authenticated;
  end if;
end
$$;
