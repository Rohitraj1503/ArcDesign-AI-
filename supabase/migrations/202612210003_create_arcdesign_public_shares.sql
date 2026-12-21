create table if not exists public.arcdesign_public_shares (
  token text primary key check (length(token) between 24 and 96),
  project_id text not null,
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null default 'Shared design',
  project_data jsonb not null,
  created_at timestamptz not null default now()
);

create index if not exists arcdesign_public_shares_owner_idx on public.arcdesign_public_shares(owner_id, created_at desc);
alter table public.arcdesign_public_shares enable row level security;

drop policy if exists "Owners can create ArcDesign shares" on public.arcdesign_public_shares;
create policy "Owners can create ArcDesign shares" on public.arcdesign_public_shares
  for insert with check (auth.uid() = owner_id);

drop policy if exists "Owners can revoke ArcDesign shares" on public.arcdesign_public_shares;
create policy "Owners can revoke ArcDesign shares" on public.arcdesign_public_shares
  for delete using (auth.uid() = owner_id);

grant select on public.arcdesign_public_shares to anon, authenticated;
grant select, insert, delete on public.arcdesign_public_shares to authenticated;

drop policy if exists "Owners can view ArcDesign shares" on public.arcdesign_public_shares;
create policy "Owners can view ArcDesign shares" on public.arcdesign_public_shares
  for select to authenticated using (auth.uid() = owner_id);

-- Expose only a token-matched snapshot; do not grant table-wide public reads.
revoke all on public.arcdesign_public_shares from anon, authenticated;
grant insert, delete on public.arcdesign_public_shares to authenticated;

create or replace function public.get_arcdesign_public_share(p_token text)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select jsonb_build_object('title', title, 'project_data', project_data)
  from public.arcdesign_public_shares
  where token = p_token
  limit 1;
$$;

revoke all on function public.get_arcdesign_public_share(text) from public;
grant execute on function public.get_arcdesign_public_share(text) to anon, authenticated;
