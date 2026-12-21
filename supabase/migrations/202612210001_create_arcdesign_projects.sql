create table if not exists public.arcdesign_projects (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null default 'Untitled canvas',
  project_data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create index if not exists arcdesign_projects_user_updated_idx
  on public.arcdesign_projects (user_id, updated_at desc);

alter table public.arcdesign_projects enable row level security;

drop policy if exists "Users can read their ArcDesign projects" on public.arcdesign_projects;
create policy "Users can read their ArcDesign projects"
  on public.arcdesign_projects for select
  using (auth.uid() = user_id);

drop policy if exists "Users can create their ArcDesign projects" on public.arcdesign_projects;
create policy "Users can create their ArcDesign projects"
  on public.arcdesign_projects for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update their ArcDesign projects" on public.arcdesign_projects;
create policy "Users can update their ArcDesign projects"
  on public.arcdesign_projects for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete their ArcDesign projects" on public.arcdesign_projects;
create policy "Users can delete their ArcDesign projects"
  on public.arcdesign_projects for delete
  using (auth.uid() = user_id);
