-- ArcDesign AI cloud asset storage.
-- Public read URLs are used so exported/published designs can load their images.
-- Upload, update and delete are restricted to the authenticated user's own folder.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('arcdesign-assets', 'arcdesign-assets', true, 12582912,
  array['image/png','image/jpeg','image/webp','image/gif','image/svg+xml'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "ArcDesign users upload own assets" on storage.objects;
create policy "ArcDesign users upload own assets"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'arcdesign-assets'
  and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists "ArcDesign users update own assets" on storage.objects;
create policy "ArcDesign users update own assets"
on storage.objects for update to authenticated
using (
  bucket_id = 'arcdesign-assets'
  and (storage.foldername(name))[1] = auth.uid()::text
)
with check (
  bucket_id = 'arcdesign-assets'
  and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists "ArcDesign users delete own assets" on storage.objects;
create policy "ArcDesign users delete own assets"
on storage.objects for delete to authenticated
using (
  bucket_id = 'arcdesign-assets'
  and (storage.foldername(name))[1] = auth.uid()::text
);
