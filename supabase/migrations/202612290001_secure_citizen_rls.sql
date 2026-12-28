-- CivicTrack: secure citizen access for passwordless/anonymous sessions.
-- Review and apply in Supabase after confirming the public map data strategy.

begin;

-- The old public SELECT policy exposed private report descriptions and photos.
drop policy if exists "r:read" on public.reports;

create policy "reports_citizen_read_own"
  on public.reports
  for select
  to authenticated
  using (citizen_id = (select auth.uid()));

create policy "reports_staff_read"
  on public.reports
  for select
  to authenticated
  using (
    current_user_role() = 'admin'
    or (
      current_user_role() = 'department'
      and assigned_dept_id = current_user_dept()
    )
  );

-- Anonymous Supabase users are authenticated users, but they must still own
-- the inserted row. The existing policy is retained and made explicit here.
drop policy if exists "reports_insert_policy" on public.reports;
create policy "reports_insert_policy"
  on public.reports
  for insert
  to authenticated
  with check (citizen_id = (select auth.uid()));

-- Citizen updates must never be able to change department-controlled fields.
drop policy if exists "r:citizen-update" on public.reports;
create policy "reports_citizen_update_resolution"
  on public.reports
  for update
  to authenticated
  using (citizen_id = (select auth.uid()) and status = 'resolved')
  with check (citizen_id = (select auth.uid()) and status = 'resolved');

-- User profiles: anonymous users may create only their own citizen profile.
drop policy if exists "u:insert" on public.users;
create policy "users_insert_own_citizen_profile"
  on public.users
  for insert
  to authenticated
  with check (
    id = (select auth.uid())
    and role = 'citizen'
  );

-- Keep profile reads limited to the owner and authorized staff.
drop policy if exists "u:read" on public.users;
create policy "users_read_own_or_staff"
  on public.users
  for select
  to authenticated
  using (
    id = (select auth.uid())
    or current_user_role() in ('department', 'admin')
  );

-- Status history is already owner-scoped; retain it and explicitly require
-- authenticated sessions for citizen history reads.
drop policy if exists "h:read" on public.status_history;
create policy "status_history_read_owner_or_staff"
  on public.status_history
  for select
  to authenticated
  using (
    current_user_role() in ('department', 'admin')
    or exists (
      select 1 from public.reports r
      where r.id = status_history.report_id
        and r.citizen_id = (select auth.uid())
    )
  );

commit;
