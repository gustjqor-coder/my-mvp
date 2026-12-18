-- 키스크린 확인용 예시 데이터 (실제 몰 데이터가 아니에요)
-- 목적: /plan · /route · /done 화면에서 "층 이동", "엘리베이터만 vs 에스컬레이터", "최대 8곳"을 눈으로 확인해요.
-- 구조는 그대로 써요: zones(층·구역) + places(장소). decisions.md D2(층+구역), D5(최대 8곳), D7(이동 수단), D8(순서 규칙)
--
-- 넣는 것
--   1F(floor_level 1) · 2F(floor_level 2) 두 층 × 구역 4개(A~D)
--   예시 매장 12곳 (이름이 모두 "예시 "로 시작해요)
--   기존 1번·2번 엘리베이터를 1F·2F까지 늘려요 (이름이 같아야 한 대로 묶여요)
--   기존 1번·2번 에스컬레이터를 1F·2F까지 늘려요 (에스컬레이터는 한 층씩만 타요)
--   화장실 층마다 1곳
--
-- 기존 B1·B2 샘플은 건드리지 않아요.
-- 예시는 모두 1F·2F에만 있어서, 나중에 example_key_screens_delete.sql 하나로 한 번에 지울 수 있어요.
-- 여러 번 실행해도 같은 결과가 나오도록, 예시를 먼저 지우고 다시 넣어요.

delete from public.places where zone_id in (
  select id from public.zones where floor in ('1F', '2F')
);
delete from public.zones where floor in ('1F', '2F');

insert into public.zones (floor, floor_level, name, order_no) values
  ('1F', 1, 'A구역', 1),
  ('1F', 1, 'B구역', 2),
  ('1F', 1, 'C구역', 3),
  ('1F', 1, 'D구역', 4),
  ('2F', 2, 'A구역', 1),
  ('2F', 2, 'B구역', 2),
  ('2F', 2, 'C구역', 3),
  ('2F', 2, 'D구역', 4);

insert into public.places (name, kind, zone_id)
select v.name, v.kind, z.id
from (values
  -- 예시 매장 6곳 (1F)
  ('예시 빵집',          'store',     '1F', 'A구역'),
  ('예시 꽃집',          'store',     '1F', 'A구역'),
  ('예시 서점',          'store',     '1F', 'B구역'),
  ('예시 향수',          'store',     '1F', 'B구역'),
  ('예시 카페',          'store',     '1F', 'C구역'),
  ('예시 마트',          'store',     '1F', 'D구역'),
  -- 예시 매장 6곳 (2F)
  ('예시 아동복',        'store',     '2F', 'A구역'),
  ('예시 운동화',        'store',     '2F', 'B구역'),
  ('예시 식당',          'store',     '2F', 'C구역'),
  ('예시 키즈카페',      'store',     '2F', 'C구역'),
  ('예시 가전',          'store',     '2F', 'D구역'),
  ('예시 스포츠',        'store',     '2F', 'D구역'),
  -- 엘리베이터: 기존 2대를 1F·2F까지 (B2 P1 → B1 A → 1F A → 2F A / B2 P3 → B1 C → 1F C → 2F C)
  ('1번 엘리베이터',     'elevator',  '1F', 'A구역'),
  ('1번 엘리베이터',     'elevator',  '2F', 'A구역'),
  ('2번 엘리베이터',     'elevator',  '1F', 'C구역'),
  ('2번 엘리베이터',     'elevator',  '2F', 'C구역'),
  -- 에스컬레이터: 기존 2대를 1F·2F까지 (B 구역 줄, D 구역 줄)
  ('1번 에스컬레이터',   'escalator', '1F', 'B구역'),
  ('1번 에스컬레이터',   'escalator', '2F', 'B구역'),
  ('2번 에스컬레이터',   'escalator', '1F', 'D구역'),
  ('2번 에스컬레이터',   'escalator', '2F', 'D구역'),
  -- 화장실 (층마다 1곳)
  ('1F 화장실',          'toilet',    '1F', 'C구역'),
  ('2F 화장실',          'toilet',    '2F', 'A구역')
) as v(name, kind, floor, zone_name)
join public.zones z on z.floor = v.floor and z.name = v.zone_name;

-- 확인: 1F 11줄 · 2F 11줄이 나오면 잘 들어간 거예요.
select z.floor, count(*) as places
from public.places p join public.zones z on z.id = p.zone_id
where z.floor in ('1F', '2F')
group by z.floor
order by z.floor;
