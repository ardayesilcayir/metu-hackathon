-- 0002: LMS bağlantı katmanı. Mevcut (0001 = schema.sql'in ilk hâli) üzerine uygulanır.

alter table assignments alter column code drop not null;
alter table assignments
  add column if not exists platform text,
  add column if not exists deployment_id text,
  add column if not exists context_id text,
  add column if not exists resource_link_id text,
  add column if not exists resource_title text,
  add column if not exists lms_return_url text;
alter table assignments add constraint assignments_platform_resource_link_key unique (platform, resource_link_id);

alter table sessions add column if not exists lms_user_sub text;
create unique index if not exists sessions_assignment_lms_user_idx
  on sessions (assignment_id, lms_user_sub) where lms_user_sub is not null;

alter table submissions
  add column if not exists lms_outcome_status text check (lms_outcome_status in ('sent', 'failed', 'none')),
  add column if not exists lms_outcome_error text,
  add column if not exists lms_outcome_at timestamptz;
