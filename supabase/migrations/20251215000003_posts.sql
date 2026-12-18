create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 160),
  excerpt text not null check (char_length(excerpt) between 1 and 4000),
  image_url text not null check (char_length(image_url) between 1 and 2048),
  alt text not null check (char_length(alt) between 1 and 200),
  published_at date not null default current_date,
  created_by uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create index if not exists posts_published_at_idx on public.posts (published_at desc);

alter table public.posts enable row level security;

drop policy if exists "public reads posts" on public.posts;
create policy "public reads posts"
  on public.posts
  for select
  to anon, authenticated
  using (true);

drop policy if exists "admin inserts posts" on public.posts;
create policy "admin inserts posts"
  on public.posts
  for insert
  to authenticated
  with check (
    public.current_role() = 'admin'
    and created_by = auth.uid()
  );

revoke all on public.posts from anon;
revoke all on public.posts from authenticated;
grant select on public.posts to anon, authenticated;
grant insert on public.posts to authenticated;
