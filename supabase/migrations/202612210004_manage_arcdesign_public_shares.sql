-- Allow project owners to list and revoke only their own public preview links.
grant select, insert, delete on public.arcdesign_public_shares to authenticated;

drop policy if exists "Owners can view ArcDesign shares" on public.arcdesign_public_shares;
create policy "Owners can view ArcDesign shares" on public.arcdesign_public_shares
  for select to authenticated using (auth.uid() = owner_id);

drop policy if exists "Owners can create ArcDesign shares" on public.arcdesign_public_shares;
create policy "Owners can create ArcDesign shares" on public.arcdesign_public_shares
  for insert to authenticated with check (auth.uid() = owner_id);

drop policy if exists "Owners can revoke ArcDesign shares" on public.arcdesign_public_shares;
create policy "Owners can revoke ArcDesign shares" on public.arcdesign_public_shares
  for delete to authenticated using (auth.uid() = owner_id);
