-- JUFRA Manyama: Minister-only member management with safe archiving.
-- This migration does NOT delete auth.users or any historical member records.
-- Review and run in the Supabase SQL Editor after taking a database backup.

begin;

-- Soft-archive metadata. Existing rows remain active because archived_at is NULL.
alter table public.members
  add column if not exists archived_at timestamptz,
  add column if not exists archived_by uuid references public.profiles(id) on delete set null,
  add column if not exists archive_reason text;

create index if not exists members_active_name_idx
  on public.members (full_name)
  where archived_at is null;

create index if not exists members_archived_at_idx
  on public.members (archived_at)
  where archived_at is not null;

-- Replace the broad Minister+Secretary ALL policy. Existing SELECT policy
-- continues to allow the Secretary to view the register; only the Minister
-- receives UPDATE permission. There is deliberately no DELETE policy.
drop policy if exists members_manage_secretary_minister on public.members;
drop policy if exists members_update_minister_only on public.members;
create policy members_update_minister_only
  on public.members
  for update
  to authenticated
  using (public.has_portal_role(array['minister']::text[]))
  with check (public.has_portal_role(array['minister']::text[]));

-- Private audit table for sensitive member-register actions.
create table if not exists public.member_admin_audit (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null,
  actor_id uuid not null references public.profiles(id) on delete restrict,
  action text not null check (action in ('updated','archived','restored')),
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.member_admin_audit enable row level security;
drop policy if exists member_admin_audit_minister_read on public.member_admin_audit;
create policy member_admin_audit_minister_read
  on public.member_admin_audit
  for select
  to authenticated
  using (public.has_portal_role(array['minister']::text[]));

-- No direct INSERT/UPDATE/DELETE policies for audit rows: only trusted functions write them.

create or replace function public.jufra_update_member(
  p_member_id uuid,
  p_membership_number text,
  p_full_name text,
  p_date_of_birth date,
  p_gender text,
  p_formation_stage text,
  p_membership_status text,
  p_joined_on date
) returns jsonb
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_actor uuid := auth.uid();
  v_profile_id uuid;
  v_old jsonb;
  v_new jsonb;
begin
  if v_actor is null or not exists (
    select 1 from public.profiles p
    where p.id = v_actor and p.role = 'minister' and p.active = true
  ) then
    raise exception 'Only an active Minister can edit member records.' using errcode = '42501';
  end if;

  if p_full_name is null or char_length(trim(p_full_name)) < 2 or char_length(trim(p_full_name)) > 120 then
    raise exception 'Enter a valid full name (2–120 characters).';
  end if;
  if p_gender is not null and p_gender not in ('Male','Female') then
    raise exception 'Gender must be Male or Female.';
  end if;
  if p_membership_status not in ('Pending','Active','Inactive','Suspended','Transferred','Graduated') then
    raise exception 'Select a valid membership status.';
  end if;

  select to_jsonb(m), m.profile_id into v_old, v_profile_id
  from public.members m
  where m.id = p_member_id and m.archived_at is null
  for update;
  if not found then
    raise exception 'Active member record not found.' using errcode = 'P0002';
  end if;

  update public.members
  set membership_number = nullif(trim(p_membership_number), ''),
      full_name = trim(p_full_name),
      date_of_birth = p_date_of_birth,
      gender = p_gender,
      formation_stage = nullif(trim(p_formation_stage), ''),
      membership_status = p_membership_status,
      joined_on = p_joined_on,
      updated_at = now()
  where id = p_member_id
  returning to_jsonb(m) into v_new;

  -- Keep the linked profile display name aligned without changing the login account.
  if v_profile_id is not null then
    update public.profiles set full_name = trim(p_full_name), updated_at = now()
    where id = v_profile_id;
  end if;

  insert into public.member_admin_audit(member_id, actor_id, action, details)
  values (p_member_id, v_actor, 'updated', jsonb_build_object('before', v_old, 'after', v_new));

  return jsonb_build_object('success', true, 'member_id', p_member_id);
exception
  when unique_violation then
    raise exception 'That membership number is already assigned to another member.' using errcode = '23505';
end;
$$;

create or replace function public.jufra_archive_member(
  p_member_id uuid,
  p_reason text default null
) returns jsonb
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_actor uuid := auth.uid();
  v_before jsonb;
begin
  if v_actor is null or not exists (
    select 1 from public.profiles p
    where p.id = v_actor and p.role = 'minister' and p.active = true
  ) then
    raise exception 'Only an active Minister can archive member records.' using errcode = '42501';
  end if;

  select to_jsonb(m) into v_before
  from public.members m
  where m.id = p_member_id and m.archived_at is null
  for update;
  if not found then
    raise exception 'Active member record not found or already archived.' using errcode = 'P0002';
  end if;

  update public.members
  set archived_at = now(), archived_by = v_actor,
      archive_reason = nullif(trim(p_reason), ''), updated_at = now()
  where id = p_member_id;

  insert into public.member_admin_audit(member_id, actor_id, action, details)
  values (p_member_id, v_actor, 'archived', jsonb_build_object('before', v_before, 'reason', nullif(trim(p_reason), '')));

  return jsonb_build_object('success', true, 'member_id', p_member_id, 'archived', true);
end;
$$;

create or replace function public.jufra_restore_member(
  p_member_id uuid
) returns jsonb
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_actor uuid := auth.uid();
  v_before jsonb;
begin
  if v_actor is null or not exists (
    select 1 from public.profiles p
    where p.id = v_actor and p.role = 'minister' and p.active = true
  ) then
    raise exception 'Only an active Minister can restore member records.' using errcode = '42501';
  end if;

  select to_jsonb(m) into v_before
  from public.members m
  where m.id = p_member_id and m.archived_at is not null
  for update;
  if not found then
    raise exception 'Archived member record not found.' using errcode = 'P0002';
  end if;

  update public.members
  set archived_at = null, archived_by = null, archive_reason = null, updated_at = now()
  where id = p_member_id;

  insert into public.member_admin_audit(member_id, actor_id, action, details)
  values (p_member_id, v_actor, 'restored', jsonb_build_object('before', v_before));

  return jsonb_build_object('success', true, 'member_id', p_member_id, 'archived', false);
end;
$$;

revoke all on function public.jufra_update_member(uuid,text,text,date,text,text,text,date) from public, anon;
revoke all on function public.jufra_archive_member(uuid,text) from public, anon;
revoke all on function public.jufra_restore_member(uuid) from public, anon;
grant execute on function public.jufra_update_member(uuid,text,text,date,text,text,text,date) to authenticated;
grant execute on function public.jufra_archive_member(uuid,text) to authenticated;
grant execute on function public.jufra_restore_member(uuid) to authenticated;

commit;

-- After applying this migration, filter the active Member Register with:
-- .is('archived_at', null)
-- The archived register should query .not('archived_at', 'is', null).
