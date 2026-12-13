-- A private bucket for recipe photos. Files are stored under
-- <user id>/<recipe id>/<random name>, so the first folder says who owns it.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'recipe-photos',
  'recipe-photos',
  false,
  5242880, -- 5 MB
  array['image/jpeg', 'image/png', 'image/webp']
);

-- Each user can only read and write files in their own folder.
create policy "Users manage their own recipe photos" on storage.objects
  for all to authenticated
  using (bucket_id = 'recipe-photos' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'recipe-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
