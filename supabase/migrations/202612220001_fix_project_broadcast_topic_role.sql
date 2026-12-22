-- Correct the project ID offset used by the private broadcast INSERT policy.
-- The topic prefix "arcdesign-project-" is 18 characters long, so the ID starts at 19.
drop policy if exists "ArcDesign editors can broadcast realtime" on realtime.messages;

create policy "ArcDesign editors can broadcast realtime" on realtime.messages
for insert to authenticated with check (
  extension = 'broadcast'
  and realtime.topic() like 'arcdesign-project-%'
  and public.arcdesign_project_role(substr(realtime.topic(), 19)) in ('owner', 'editor')
);
