-- =====================================================
-- PokéVisa - Pokémon Champions shared teams
-- =====================================================
-- Each row is one saved team (6-slot array: { pid, nature, sp, ability,
-- item, moves }). Users can keep teams private (only visible to their account)
-- or publish them with is_public = true so every visitor can browse/copy them
-- from the Community Teams section.
--
-- Replaces the earlier one-row-per-account A/B draft schema.
drop table if exists champions_teams cascade;

create table champions_teams (
  id uuid primary key default uuid_generate_v4(),
  account_id uuid not null references accounts(id) on delete cascade,
  name text not null default 'Untitled team' check (char_length(trim(name)) between 1 and 80),
  team jsonb not null default '[]'::jsonb check (jsonb_typeof(team) = 'array'),
  is_public boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_champions_teams_account on champions_teams(account_id);
create index if not exists idx_champions_teams_public
  on champions_teams(updated_at desc) where is_public;

alter table champions_teams enable row level security;

-- Anyone (even guests) can read public teams; owners can also read their own
-- private teams.
create policy "Champions teams: read public or own" on champions_teams
  for select using (
    is_public = true
    or account_id in (select id from accounts where auth_id = auth.uid())
  );

create policy "Champions teams: insert own" on champions_teams
  for insert with check (
    account_id in (select id from accounts where auth_id = auth.uid())
  );

create policy "Champions teams: update own" on champions_teams
  for update using (
    account_id in (select id from accounts where auth_id = auth.uid())
  ) with check (
    account_id in (select id from accounts where auth_id = auth.uid())
  );

create policy "Champions teams: delete own" on champions_teams
  for delete using (
    account_id in (select id from accounts where auth_id = auth.uid())
  );

create or replace function update_champions_teams_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger champions_teams_updated_at
  before update on champions_teams
  for each row execute function update_champions_teams_updated_at();
