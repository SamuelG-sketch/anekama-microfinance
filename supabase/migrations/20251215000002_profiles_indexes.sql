create index if not exists profiles_created_at_idx on public.profiles (created_at desc);
create index if not exists profiles_role_created_at_idx on public.profiles (role, created_at desc);
