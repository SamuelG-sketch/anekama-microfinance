grant delete on public.loan_applications to authenticated;
grant delete on public.profiles to authenticated;

drop policy if exists "owner or admin deletes applications" on public.loan_applications;
create policy "owner or admin deletes applications"
  on public.loan_applications
  for delete
  to authenticated
  using (
    (user_id = auth.uid() and public.current_role() = 'customer')
    or public.current_role() = 'admin'
  );

drop policy if exists "admin deletes profiles" on public.profiles;
create policy "admin deletes profiles"
  on public.profiles
  for delete
  to authenticated
  using (public.current_role() = 'admin' and id <> auth.uid());

create or replace function public.admin_delete_user(target_user_id uuid)
returns void
language plpgsql
security definer
set search_path = public, auth
as $$
begin
  if auth.uid() is null or public.current_role() is distinct from 'admin' then
    raise exception 'Only an admin can delete users';
  end if;
  if target_user_id is null or target_user_id = auth.uid() then
    raise exception 'You cannot delete your own account';
  end if;
  delete from auth.users where id = target_user_id;
end;
$$;

revoke all on function public.admin_delete_user(uuid) from public, anon;
grant execute on function public.admin_delete_user(uuid) to authenticated;
