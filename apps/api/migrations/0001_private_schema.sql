-- The private schema holds data that must never be readable from outside the API
-- (improvement data, acceptance records). Only the API's own connection reaches it.
create schema if not exists private;
revoke all on schema private from public;

do $$
begin
  if exists (select 1 from pg_roles where rolname = 'anon') then
    revoke all on schema private from anon;
  end if;
  if exists (select 1 from pg_roles where rolname = 'authenticated') then
    revoke all on schema private from authenticated;
  end if;
end
$$;
