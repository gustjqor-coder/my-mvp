-- S2. 몰 데이터 표와 권한
-- 구역(zones)과 장소(places)를 만들고, 누구나 읽기만 할 수 있게 해요.
-- 넣기·고치기·지우기는 만든 사람이 Supabase 대시보드에서만 해요 (decisions.md D3).

create table if not exists public.zones (
  id          bigint generated always as identity primary key,
  floor       text    not null,               -- 화면에 보이는 층 이름 (예: B1)
  floor_level integer not null,               -- 층 거리 계산용 숫자 (B2 = -2, B1 = -1, 1F = 1)
  name        text    not null,               -- 구역 이름 (예: C구역)
  order_no    integer not null,               -- 층 안에서 한 바퀴 도는 순서
  updated_on  date    not null default current_date,
  unique (floor, name),
  unique (floor_level, order_no)
);

create table if not exists public.places (
  id         bigint generated always as identity primary key,
  name       text   not null,
  kind       text   not null check (kind in ('store', 'toilet', 'elevator', 'escalator', 'parking')),
  zone_id    bigint not null references public.zones (id) on delete restrict,
  updated_on date   not null default current_date
);

create index if not exists places_zone_id_idx on public.places (zone_id);
create index if not exists places_kind_idx on public.places (kind);

-- 권한: 행 수준 보안(RLS)을 켜고, 읽기 정책만 만들어요.
alter table public.zones  enable row level security;
alter table public.places enable row level security;

drop policy if exists "누구나 구역을 읽을 수 있다" on public.zones;
create policy "누구나 구역을 읽을 수 있다"
  on public.zones for select
  to anon, authenticated
  using (true);

drop policy if exists "누구나 장소를 읽을 수 있다" on public.places;
create policy "누구나 장소를 읽을 수 있다"
  on public.places for select
  to anon, authenticated
  using (true);

-- 앱(공개 키)으로는 쓰기 자체를 못 하게 막아 둬요.
revoke insert, update, delete, truncate on public.zones  from anon, authenticated;
revoke insert, update, delete, truncate on public.places from anon, authenticated;
grant select on public.zones  to anon, authenticated;
grant select on public.places to anon, authenticated;
