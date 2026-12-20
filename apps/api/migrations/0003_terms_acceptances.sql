-- Proof that a person accepted the terms: which version, and when. Private, never shown.
create table private.terms_acceptances (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  terms_version text not null,
  accepted_at timestamptz not null default now()
);

create index terms_acceptances_user_idx on private.terms_acceptances (user_id);
