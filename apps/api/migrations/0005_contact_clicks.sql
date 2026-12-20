-- Who opened whose GitHub profile through "Contact", one row per person and per day (UTC).
-- Used only to cap how many different people someone can contact in a day. Private: never shown, never sent anywhere.
create table private.contact_clicks (
  user_id uuid not null references auth.users (id) on delete cascade,
  target_user_id uuid not null references discover.profiles (user_id) on delete cascade,
  day date not null default ((now() at time zone 'utc')::date),
  clicked_at timestamptz not null default now(),
  primary key (user_id, day, target_user_id)
);

-- "Contact" finds a profile by login, whatever the letter case
create index profiles_login_lower_idx on discover.profiles (lower(github_login));
