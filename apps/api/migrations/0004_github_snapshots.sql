-- What GitHub says about a member (public data only), kept so the directory never calls GitHub when it is read.
-- One row per profile; it disappears with the profile.
create table discover.github_snapshots (
  user_id uuid primary key references discover.profiles (user_id) on delete cascade,
  public_repos integer not null check (public_repos >= 0),
  languages jsonb not null default '[]',
  pinned jsonb not null default '[]',
  synced_at timestamptz not null default now(),
  constraint github_snapshots_languages_array check (jsonb_typeof(languages) = 'array'),
  constraint github_snapshots_pinned_array check (jsonb_typeof(pinned) = 'array')
);

-- Nothing here is readable from outside the API
do $$
begin
  if exists (select 1 from pg_roles where rolname = 'anon') then
    revoke all on all tables in schema discover from anon;
  end if;
  if exists (select 1 from pg_roles where rolname = 'authenticated') then
    revoke all on all tables in schema discover from authenticated;
  end if;
end
$$;
