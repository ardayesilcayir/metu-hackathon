-- SEVİYE MVP şeması (4 tablo). Supabase SQL editöründe çalıştırın.
create table if not exists assignments (
  id text primary key,
  teacher_key text not null,
  body text not null,
  level smallint not null check (level between 1 and 5),
  code text unique,                      -- LMS'den açılan ödevlerde null
  created_at timestamptz not null default now(),
  -- LMS bağlantısı
  platform text,
  deployment_id text,
  context_id text,
  resource_link_id text,
  resource_title text,
  lms_return_url text,
  grade text,                             -- sınıf düzeyi (LMS custom.grade)
  unique (platform, resource_link_id)
);
create index if not exists assignments_teacher_key_idx on assignments (teacher_key);

create table if not exists sessions (
  id text primary key,
  assignment_id text not null references assignments (id) on delete cascade,
  token text not null unique,
  nickname text not null,
  lms_user_sub text,                     -- LMS kullanıcı kimliği (opak); kod + rumuz akışında null
  draft text not null default '',
  first_draft text not null default '',
  revision_count integer not null default 0,
  status text not null default 'working' check (status in ('working', 'submitted')),
  consent_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists sessions_assignment_idx on sessions (assignment_id);
create unique index if not exists sessions_assignment_lms_user_idx on sessions (assignment_id, lms_user_sub) where lms_user_sub is not null;

create table if not exists events (
  id text primary key,
  session_id text not null references sessions (id) on delete cascade,
  type text not null check (type in ('msg', 'ai', 'draft', 'submit', 'objection', 'paste')),
  content text not null default '',
  intent text check (intent in ('write', 'idea', 'verify', 'edit', 'other')),
  out_of_level boolean not null default false,
  ai_gave_text boolean not null default false,
  created_at timestamptz not null default now(),
  prompt_version text                     -- "ai" olaylarında sistem istemi sürümü
);
create index if not exists events_session_idx on events (session_id);

create table if not exists submissions (
  session_id text primary key references sessions (id) on delete cascade,
  final_draft text not null,
  declaration text not null,
  summary_json jsonb not null,
  objection text,
  submitted_at timestamptz not null default now(),
  -- LMS'ye sonuç iletimi
  lms_outcome_status text check (lms_outcome_status in ('sent', 'failed', 'none')),
  lms_outcome_error text,
  lms_outcome_at timestamptz
);

-- Service role anahtarı yalnızca sunucuda kullanıldığı için RLS ile anonim erişim kapatılır.
alter table assignments enable row level security;
alter table sessions enable row level security;
alter table events enable row level security;
alter table submissions enable row level security;
