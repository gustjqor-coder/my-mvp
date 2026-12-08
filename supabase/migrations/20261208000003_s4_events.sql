-- S4. 지표용 익명 기록(events)과 권한
-- 누구나 기록을 "쓰기만" 할 수 있고, 읽기는 만든 사람이 Supabase 대시보드에서만 해요 (decisions.md D12·D13).
-- 이름·연락처·정확한 주차 자리는 남기지 않아요. 무작위 기기 번호만 써요.

create table if not exists public.events (
  id         bigint generated always as identity primary key,
  device_id  text        not null check (char_length(device_id) between 8 and 64),
  user_id    uuid        null,                   -- 로그인(S1) 전에는 항상 비어 있어요
  kind       text        not null check (kind in (
               'route_created', 'stop_checked', 'stop_skipped', 'completed', 'survey_answered'
             )),
  payload    jsonb       not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists events_kind_created_idx on public.events (kind, created_at);
create index if not exists events_device_idx on public.events (device_id);

alter table public.events enable row level security;

-- 쓰기만 허용해요. 로그인 기능이 생기기 전까지 user_id는 비어 있어야 해요.
drop policy if exists "누구나 익명 기록을 남길 수 있다" on public.events;
create policy "누구나 익명 기록을 남길 수 있다"
  on public.events for insert
  to anon, authenticated
  with check (user_id is null);

-- 읽기·고치기·지우기 정책은 만들지 않아요. 앱에서는 기록을 볼 수 없어요.
revoke select, update, delete, truncate on public.events from anon, authenticated;
grant insert on public.events to anon, authenticated;
