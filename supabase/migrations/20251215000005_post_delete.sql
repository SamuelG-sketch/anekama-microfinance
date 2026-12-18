drop policy if exists "admin deletes posts" on public.posts;
create policy "admin deletes posts"
  on public.posts
  for delete
  to authenticated
  using (public.current_role() = 'admin');

grant delete on public.posts to authenticated;

drop policy if exists "admin deletes blog images" on storage.objects;
create policy "admin deletes blog images"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'blog-images'
    and public.current_role() = 'admin'
  );
