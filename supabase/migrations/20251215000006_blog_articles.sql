alter table public.posts
  add column if not exists content text not null default '',
  add column if not exists category text not null default 'General',
  add column if not exists reading_time integer not null default 3;

update public.posts
set content = excerpt
where content = '';

alter table public.posts
  add constraint posts_content_length check (char_length(content) between 1 and 50000),
  add constraint posts_category_length check (char_length(category) between 1 and 80),
  add constraint posts_reading_time_range check (reading_time between 1 and 60);
