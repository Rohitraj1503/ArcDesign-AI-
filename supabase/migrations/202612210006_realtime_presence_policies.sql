-- Presence is visible only to authenticated members of the matching project.
drop policy if exists "ArcDesign members can track presence" on realtime.messages;
create policy "ArcDesign members can track presence" on realtime.messages
for insert to authenticated with check (
  extension='presence' and realtime.topic() like 'arcdesign-project-%'
  and public.arcdesign_is_project_member(substr(realtime.topic(),19))
);
drop policy if exists "ArcDesign members can read presence" on realtime.messages;
create policy "ArcDesign members can read presence" on realtime.messages
for select to authenticated using (
  extension='presence' and realtime.topic() like 'arcdesign-project-%'
  and public.arcdesign_is_project_member(substr(realtime.topic(),19))
);
