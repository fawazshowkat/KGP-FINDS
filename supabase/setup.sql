-- KGP FINDS database setup
-- Run this complete script in Supabase Dashboard -> SQL Editor.
-- The storage bucket is private. Public downloads are mediated by a server route
-- that checks status='approved' before generating a 60-second signed URL.

create extension if not exists pgcrypto;

do $$ begin
  create type public.resource_status as enum ('pending', 'approved', 'rejected');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.resource_category as enum (
    'PYQs', 'Assignments', 'Notes', 'Practical files',
    'Important questions', 'Projects', 'Lab reports', 'Feedback', 'Suggestions'
  );
exception when duplicate_object then null; end $$;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default 'Student',
  semester text,
  role text not null default 'student' check (role in ('student', 'admin')),
  created_at timestamptz not null default now(),
  constraint profiles_full_name_length check (char_length(full_name) between 1 and 100)
);

create table if not exists public.resource_submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null check (char_length(title) between 3 and 120),
  subject text not null check (char_length(subject) between 2 and 100),
  category public.resource_category not null,
  semester text,
  description text check (description is null or char_length(description) <= 600),
  file_path text not null unique,
  file_name text not null,
  mime_type text,
  file_size bigint not null check (file_size > 0 and file_size <= 26214400),
  status public.resource_status not null default 'pending',
  reviewed_by uuid references public.profiles(id),
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists resource_submissions_status_created_idx
  on public.resource_submissions(status, created_at desc);
create index if not exists resource_submissions_user_created_idx
  on public.resource_submissions(user_id, created_at desc);

-- New accounts always get role=student. User-provided metadata cannot choose a role.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, semester, role)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), 'Student'),
    nullif(new.raw_user_meta_data ->> 'semester', ''),
    'student'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

-- Security-definer helper prevents recursive profile-table RLS checks.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.role = 'admin'
  );
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

alter table public.profiles enable row level security;
alter table public.resource_submissions enable row level security;

grant select, insert, update on public.profiles to authenticated;
grant select on public.resource_submissions to anon, authenticated;
grant insert, update, delete on public.resource_submissions to authenticated;

-- Profiles: users can read their own profile; admins can inspect all profiles.
drop policy if exists "profiles_select_self_or_admin" on public.profiles;
create policy "profiles_select_self_or_admin" on public.profiles
for select to authenticated
using (id = (select auth.uid()) or (select public.is_admin()));

-- Users may edit their own name/semester but cannot self-promote.
drop policy if exists "profiles_update_self_student" on public.profiles;
create policy "profiles_update_self_student" on public.profiles
for update to authenticated
using (id = (select auth.uid()))
with check (id = (select auth.uid()) and role = 'student');

-- Public visitors see only approved resource metadata.
drop policy if exists "resources_public_read_approved" on public.resource_submissions;
create policy "resources_public_read_approved" on public.resource_submissions
for select to anon, authenticated
using (status = 'approved');

-- Students can also see their own pending/rejected items; admins can see everything.
drop policy if exists "resources_read_owner_or_admin" on public.resource_submissions;
create policy "resources_read_owner_or_admin" on public.resource_submissions
for select to authenticated
using (user_id = (select auth.uid()) or (select public.is_admin()));

-- A student can only create a pending record under their own account.
drop policy if exists "resources_insert_own_pending" on public.resource_submissions;
create policy "resources_insert_own_pending" on public.resource_submissions
for insert to authenticated
with check (user_id = (select auth.uid()) and status = 'pending' and reviewed_by is null and reviewed_at is null);

-- Students cannot change review fields/status; admins can moderate any record.
drop policy if exists "resources_update_admin_only" on public.resource_submissions;
create policy "resources_update_admin_only" on public.resource_submissions
for update to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

drop policy if exists "resources_delete_owner_pending_or_admin" on public.resource_submissions;
create policy "resources_delete_owner_pending_or_admin" on public.resource_submissions
for delete to authenticated
using (((user_id = (select auth.uid())) and status = 'pending') or (select public.is_admin()));

-- Private file bucket: direct public downloads are disabled.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'kgp-resources', 'kgp-resources', false, 26214400,
  array[
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-powerpoint',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation'
  ]
)
on conflict (id) do update set
  public = false,
  file_size_limit = 26214400,
  allowed_mime_types = excluded.allowed_mime_types;

-- Students can upload only into a first-level folder named with their own auth UID.
drop policy if exists "resource_upload_own_folder" on storage.objects;
create policy "resource_upload_own_folder" on storage.objects
for insert to authenticated
with check (
  bucket_id = 'kgp-resources'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

-- Students can see/remove their own files; admins can inspect and remove all files.
drop policy if exists "resource_read_own_or_admin" on storage.objects;
create policy "resource_read_own_or_admin" on storage.objects
for select to authenticated
using (
  bucket_id = 'kgp-resources'
  and ((storage.foldername(name))[1] = (select auth.uid())::text or (select public.is_admin()))
);

drop policy if exists "resource_delete_own_or_admin" on storage.objects;
create policy "resource_delete_own_or_admin" on storage.objects
for delete to authenticated
using (
  bucket_id = 'kgp-resources'
  and (
    (select public.is_admin())
    or exists (
      select 1 from public.resource_submissions r
      where r.file_path = name
        and r.user_id = (select auth.uid())
        and r.status = 'pending'
    )
  )
);

-- After your first account is created, promote it using the admin procedure
-- in README.md. Never expose a service-role key in browser code.
