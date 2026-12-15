do $$
begin
  create type public.user_role as enum ('customer', 'staff', 'admin');
exception
  when duplicate_object then null;
end
$$;

do $$
begin
  create type public.loan_type as enum ('personal', 'business', 'emergency');
exception
  when duplicate_object then null;
end
$$;

do $$
begin
  create type public.application_status as enum ('submitted', 'in_review', 'approved', 'declined');
exception
  when duplicate_object then null;
end
$$;

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  phone text,
  role public.user_role not null default 'customer',
  created_at timestamptz not null default now()
);

create table if not exists public.loan_applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  full_name text not null,
  email text not null,
  phone text,
  loan_type public.loan_type not null,
  amount numeric(14, 2) not null check (amount > 0),
  term_months integer not null check (term_months > 0),
  purpose text not null,
  status public.application_status not null default 'submitted',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists loan_applications_user_id_idx on public.loan_applications (user_id);
create index if not exists loan_applications_created_at_idx on public.loan_applications (created_at desc);

create or replace function public.current_role()
returns public.user_role
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid()
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, phone, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    new.raw_user_meta_data->>'phone',
    'customer'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.enforce_profile_update()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if current_user in ('authenticated', 'anon') then
    if new.role is distinct from old.role and public.current_role() is distinct from 'admin' then
      raise exception 'Only an admin can change roles';
    end if;
    if auth.uid() = old.id and new.role is distinct from old.role then
      raise exception 'You cannot change your own role';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_protect_role on public.profiles;
create trigger profiles_protect_role
  before update on public.profiles
  for each row execute function public.enforce_profile_update();

create or replace function public.enforce_application_update()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if current_user in ('authenticated', 'anon') then
    if public.current_role() not in ('staff', 'admin') then
      raise exception 'You cannot update applications';
    end if;
    if new.user_id is distinct from old.user_id
      or new.full_name is distinct from old.full_name
      or new.email is distinct from old.email
      or new.phone is distinct from old.phone
      or new.loan_type is distinct from old.loan_type
      or new.amount is distinct from old.amount
      or new.term_months is distinct from old.term_months
      or new.purpose is distinct from old.purpose
      or new.created_at is distinct from old.created_at
    then
      raise exception 'Only status can be updated';
    end if;
  end if;
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists loan_applications_protect_fields on public.loan_applications;
create trigger loan_applications_protect_fields
  before update on public.loan_applications
  for each row execute function public.enforce_application_update();

alter table public.profiles enable row level security;
alter table public.loan_applications enable row level security;

drop policy if exists "read own or admin profiles" on public.profiles;
create policy "read own or admin profiles"
  on public.profiles
  for select
  to authenticated
  using (id = auth.uid() or public.current_role() = 'admin');

drop policy if exists "admin updates profiles" on public.profiles;
create policy "admin updates profiles"
  on public.profiles
  for update
  to authenticated
  using (public.current_role() = 'admin')
  with check (public.current_role() = 'admin');

drop policy if exists "customer inserts own application" on public.loan_applications;
create policy "customer inserts own application"
  on public.loan_applications
  for insert
  to authenticated
  with check (
    user_id = auth.uid()
    and public.current_role() = 'customer'
    and status = 'submitted'
  );

drop policy if exists "read own or staff applications" on public.loan_applications;
create policy "read own or staff applications"
  on public.loan_applications
  for select
  to authenticated
  using (user_id = auth.uid() or public.current_role() in ('staff', 'admin'));

drop policy if exists "staff updates application status" on public.loan_applications;
create policy "staff updates application status"
  on public.loan_applications
  for update
  to authenticated
  using (public.current_role() in ('staff', 'admin'))
  with check (public.current_role() in ('staff', 'admin'));

revoke all on public.profiles from anon;
revoke all on public.loan_applications from anon;
grant select, update on public.profiles to authenticated;
grant select, insert, update on public.loan_applications to authenticated;
grant execute on function public.current_role() to authenticated;
