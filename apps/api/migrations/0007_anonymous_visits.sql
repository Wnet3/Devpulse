-- How the site is used by people who did not sign in, to improve it.
-- A visit is a random identifier that lives only in the page of the browser while it is open: nothing is stored on the device,
-- no IP address is kept, and nothing here is ever linked to an account.
create table private.anonymous_visits (
  visit_id uuid primary key,
  started_at timestamptz not null default now(),
  language text,
  country text,
  device text,
  os text,
  browser text,
  screen text,
  referrer text
);

create table private.anonymous_events (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  name text not null,
  visit_id uuid not null references private.anonymous_visits (visit_id),
  props jsonb not null default '{}',
  constraint anonymous_events_props_object check (jsonb_typeof(props) = 'object')
);

create index anonymous_events_name_at_idx on private.anonymous_events (name, at);
create index anonymous_events_visit_at_idx on private.anonymous_events (visit_id, at);
