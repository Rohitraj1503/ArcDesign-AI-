-- Preserve ownership during account invitations and revoke stale owners on transfer.
-- An invitation must never downgrade an existing owner or silently change an existing member's role.

create or replace function public.arcdesign_sync_project_owner()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'UPDATE' and old.user_id is distinct from new.user_id then
    delete from public.arcdesign_project_members
    where project_id = old.id
      and user_id = old.user_id
      and role = 'owner';
  end if;

  insert into public.arcdesign_project_members(project_id, user_id, role)
  values (new.id, new.user_id, 'owner')
  on conflict (project_id, user_id) do update
    set role = 'owner';

  return new;
end;
$$;

create or replace function public.arcdesign_accept_invitation(p_token text)
returns table(project_id text, role text)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_inv public.arcdesign_invitations;
  v_email text;
  v_role text;
begin
  if auth.uid() is null then
    raise exception 'Sign in before accepting an invitation';
  end if;

  if p_token is null or length(p_token) <> 48 then
    raise exception 'Invitation is invalid, expired, or already used';
  end if;

  select lower(coalesce(email, ''))
    into v_email
    from auth.users
   where id = auth.uid();

  select *
    into v_inv
    from public.arcdesign_invitations
   where token = p_token
     and accepted_at is null
     and expires_at > now()
   for update;

  if not found then
    raise exception 'Invitation is invalid, expired, or already used';
  end if;

  if lower(v_inv.email) <> v_email then
    raise exception 'This invitation was issued to a different email address';
  end if;

  -- Keep an existing membership's role unchanged (especially owner).
  insert into public.arcdesign_project_members(project_id, user_id, role)
  values (v_inv.project_id, auth.uid(), v_inv.role)
  on conflict (project_id, user_id) do nothing;

  select m.role
    into v_role
    from public.arcdesign_project_members m
   where m.project_id = v_inv.project_id
     and m.user_id = auth.uid();

  update public.arcdesign_invitations
     set accepted_at = now()
   where id = v_inv.id;

  return query select v_inv.project_id, v_role;
end;
$$;

revoke all on function public.arcdesign_accept_invitation(text) from public;
grant execute on function public.arcdesign_accept_invitation(text) to authenticated;
