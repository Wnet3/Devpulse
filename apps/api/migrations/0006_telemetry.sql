-- How the site is used, to improve it. Private: only the API writes here, nothing is shown to other members.
-- A visitor is a random identifier created in the browser of someone who accepted the terms; it holds no name.
-- Nothing here is ever deleted by a timer: when an account is deleted, its rows stay but are unlinked from it.
create table private.visitors (
  visitor_id uuid primary key,
  user_id uuid references auth.users (id) on delete set null,
  first_seen timestamptz not null default now(),
  last_seen timestamptz not null default now(),
  sessions integer not null default 0 check (sessions >= 0),
  language text,
  timezone text,
  country text,
  device text,
  os text,
  browser text,
  screen text,
  referrer text
);

create table private.events (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  name text not null,
  visitor_id uuid references private.visitors (visitor_id),
  user_id uuid references auth.users (id) on delete set null,
  props jsonb not null default '{}',
  constraint events_props_object check (jsonb_typeof(props) = 'object')
);

create index events_name_at_idx on private.events (name, at);
create index events_visitor_at_idx on private.events (visitor_id, at);
create index events_user_idx on private.events (user_id) where user_id is not null;
create index visitors_user_idx on private.visitors (user_id) where user_id is not null;
