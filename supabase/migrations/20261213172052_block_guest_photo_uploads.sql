-- Guest accounts (anonymous users) cannot upload recipe photos. The cleanup
-- job for unused guest accounts runs in SQL, and Storage does not allow
-- deleting files from SQL, so guest photos would be left behind.
--
-- A restrictive policy is combined with AND on top of the existing
-- "Users manage their own recipe photos" policy. Guests keep reading and
-- deleting in their own folder (they have no photos), but cannot add or
-- replace one. Anonymous users have is_anonymous = true in their JWT.

create policy "Guests cannot upload recipe photos" on storage.objects
  as restrictive
  for insert to authenticated
  with check (bucket_id <> 'recipe-photos' or (select (auth.jwt() ->> 'is_anonymous')::boolean) is not true);

create policy "Guests cannot replace recipe photos" on storage.objects
  as restrictive
  for update to authenticated
  using (bucket_id <> 'recipe-photos' or (select (auth.jwt() ->> 'is_anonymous')::boolean) is not true)
  with check (bucket_id <> 'recipe-photos' or (select (auth.jwt() ->> 'is_anonymous')::boolean) is not true);
