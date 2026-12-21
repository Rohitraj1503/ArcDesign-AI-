-- Workspace membership, invitations, and authenticated realtime access.
create table if not exists public.arcdesign_project_members (
  project_id text not null references public.arcdesign_projects(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'editor' check (role in ('owner','editor','viewer')),
  created_at timestamptz not null default now(),
  primary key(project_id,user_id)
);
create index if not exists arcdesign_project_members_user_idx on public.arcdesign_project_members(user_id,project_id);
alter table public.arcdesign_project_members enable row level security;

create table if not exists public.arcdesign_invitations (
  id uuid primary key default gen_random_uuid(),
  project_id text not null references public.arcdesign_projects(id) on delete cascade,
  invited_by uuid not null references auth.users(id) on delete cascade,
  email text not null,
  role text not null default 'editor' check (role in ('editor','viewer')),
  token text not null unique default encode(gen_random_bytes(24),'hex'),
  expires_at timestamptz not null default now()+interval '7 days',
  accepted_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists arcdesign_invitations_project_idx on public.arcdesign_invitations(project_id,created_at desc);
alter table public.arcdesign_invitations enable row level security;

-- Existing project owners are automatically granted the owner role.
insert into public.arcdesign_project_members(project_id,user_id,role)
select id,user_id,'owner' from public.arcdesign_projects
on conflict(project_id,user_id) do update set role='owner';

create or replace function public.arcdesign_sync_project_owner()
returns trigger language plpgsql security definer set search_path=public as $$
begin
  insert into public.arcdesign_project_members(project_id,user_id,role)
  values(new.id,new.user_id,'owner')
  on conflict(project_id,user_id) do update set role='owner';
  return new;
end;
$$;
drop trigger if exists arcdesign_project_owner_membership on public.arcdesign_projects;
create trigger arcdesign_project_owner_membership after insert or update of user_id on public.arcdesign_projects
for each row execute function public.arcdesign_sync_project_owner();

create or replace function public.arcdesign_is_project_member(p_project_id text)
returns boolean language sql stable security definer set search_path=public as $$
  select exists(select 1 from public.arcdesign_project_members m where m.project_id=p_project_id and m.user_id=auth.uid());
$$;
create or replace function public.arcdesign_project_role(p_project_id text)
returns text language sql stable security definer set search_path=public as $$
  select role from public.arcdesign_project_members where project_id=p_project_id and user_id=auth.uid() limit 1;
$$;

drop policy if exists "Users can read their ArcDesign projects" on public.arcdesign_projects;
create policy "Project members can read ArcDesign projects" on public.arcdesign_projects
for select to authenticated using (public.arcdesign_is_project_member(id));
drop policy if exists "Users can insert their ArcDesign projects" on public.arcdesign_projects;
create policy "Authenticated users create owned ArcDesign projects" on public.arcdesign_projects
for insert to authenticated with check (auth.uid()=user_id);
drop policy if exists "Users can update their ArcDesign projects" on public.arcdesign_projects;
create policy "Project editors can update ArcDesign projects" on public.arcdesign_projects
for update to authenticated using (public.arcdesign_project_role(id) in ('owner','editor')) with check (public.arcdesign_project_role(id) in ('owner','editor'));
drop policy if exists "Users can delete their ArcDesign projects" on public.arcdesign_projects;
create policy "Only owners can delete ArcDesign projects" on public.arcdesign_projects
for delete to authenticated using (public.arcdesign_project_role(id)='owner');

drop policy if exists "Members can view project membership" on public.arcdesign_project_members;
create policy "Members can view project membership" on public.arcdesign_project_members
for select to authenticated using (public.arcdesign_is_project_member(project_id));
drop policy if exists "Owners manage project membership" on public.arcdesign_project_members;
create policy "Owners manage project membership" on public.arcdesign_project_members
for all to authenticated using (public.arcdesign_project_role(project_id)='owner') with check (public.arcdesign_project_role(project_id)='owner');

drop policy if exists "Owners manage project invitations" on public.arcdesign_invitations;
create policy "Owners manage project invitations" on public.arcdesign_invitations
for all to authenticated using (public.arcdesign_project_role(project_id)='owner') with check (public.arcdesign_project_role(project_id)='owner');

create or replace function public.arcdesign_create_invitation(p_project_id text,p_email text,p_role text default 'editor')
returns table(invitation_id uuid, invitation_token text, expires_at timestamptz)
language plpgsql security definer set search_path=public as $$
declare v_inv public.arcdesign_invitations;
begin
  if auth.uid() is null or public.arcdesign_project_role(p_project_id)<>'owner' then raise exception 'Only project owners can invite collaborators'; end if;
  if p_role not in ('editor','viewer') then raise exception 'Invalid invitation role'; end if;
  if length(trim(p_email))<5 or position('@' in p_email)=0 then raise exception 'A valid email address is required'; end if;
  insert into public.arcdesign_invitations(project_id,invited_by,email,role)
  values(p_project_id,auth.uid(),lower(trim(p_email)),p_role) returning * into v_inv;
  return query select v_inv.id,v_inv.token,v_inv.expires_at;
end;
$$;

create or replace function public.arcdesign_accept_invitation(p_token text)
returns table(project_id text,role text)
language plpgsql security definer set search_path=public as $$
declare v_inv public.arcdesign_invitations; v_email text;
begin
  if auth.uid() is null then raise exception 'Sign in before accepting an invitation'; end if;
  select lower(email) into v_email from auth.users where id=auth.uid();
  select * into v_inv from public.arcdesign_invitations where token=p_token and accepted_at is null and expires_at>now() for update;
  if not found then raise exception 'Invitation is invalid, expired, or already used'; end if;
  if lower(v_inv.email)<>v_email then raise exception 'This invitation was issued to a different email address'; end if;
  insert into public.arcdesign_project_members(project_id,user_id,role) values(v_inv.project_id,auth.uid(),v_inv.role)
  on conflict(project_id,user_id) do update set role=excluded.role;
  update public.arcdesign_invitations set accepted_at=now() where id=v_inv.id;
  return query select v_inv.project_id,v_inv.role;
end;
$$;

revoke all on function public.arcdesign_create_invitation(text,text,text) from public;
revoke all on function public.arcdesign_accept_invitation(text) from public;
grant execute on function public.arcdesign_create_invitation(text,text,text) to authenticated;
grant execute on function public.arcdesign_accept_invitation(text) to authenticated;

-- Private realtime topics are scoped to projects the authenticated user belongs to.
drop policy if exists "ArcDesign members can receive realtime" on realtime.messages;
create policy "ArcDesign members can receive realtime" on realtime.messages
for select to authenticated using (
  extension='broadcast' and realtime.topic() like 'arcdesign-project-%'
  and public.arcdesign_is_project_member(substr(realtime.topic(),19))
);
drop policy if exists "ArcDesign editors can broadcast realtime" on realtime.messages;
create policy "ArcDesign editors can broadcast realtime" on realtime.messages
for insert to authenticated with check (
  extension='broadcast' and realtime.topic() like 'arcdesign-project-%'
  and public.arcdesign_project_role(substr(realtime.topic(),17)) in ('owner','editor')
);
