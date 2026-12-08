-- S2. 확인용 샘플 데이터 (실제 코엑스몰 데이터가 아니에요)
-- 2개 층 × 구역 4개 / 매장 10곳 / 엘리베이터 2대 / 에스컬레이터 2대 / 화장실 2곳 / 주차 구역 3곳
-- B1 = 쇼핑층, B2 = 주차층. 엘리베이터와 에스컬레이터는 두 층 모두에 서기 때문에 층마다 한 줄씩 있어요.
-- 여러 번 실행해도 같은 결과가 나오도록, 샘플을 먼저 지우고 다시 넣어요.

delete from public.places where zone_id in (
  select id from public.zones where floor in ('B1', 'B2')
);
delete from public.zones where floor in ('B1', 'B2');

insert into public.zones (floor, floor_level, name, order_no) values
  ('B1', -1, 'A구역', 1),
  ('B1', -1, 'B구역', 2),
  ('B1', -1, 'C구역', 3),
  ('B1', -1, 'D구역', 4),
  ('B2', -2, 'P1구역', 1),
  ('B2', -2, 'P2구역', 2),
  ('B2', -2, 'P3구역', 3),
  ('B2', -2, 'P4구역', 4);

insert into public.places (name, kind, zone_id)
select v.name, v.kind, z.id
from (values
  -- 매장 10곳 (B1)
  ('샘플 서점',          'store',     'B1', 'A구역'),
  ('샘플 문구',          'store',     'B1', 'A구역'),
  ('샘플 신발',          'store',     'B1', 'B구역'),
  ('샘플 의류',          'store',     'B1', 'B구역'),
  ('샘플 생활용품',      'store',     'B1', 'B구역'),
  ('샘플 카페',          'store',     'B1', 'C구역'),
  ('샘플 약국',          'store',     'B1', 'C구역'),
  ('샘플 안경',          'store',     'B1', 'D구역'),
  ('샘플 화장품',        'store',     'B1', 'D구역'),
  ('샘플 장난감',        'store',     'B1', 'D구역'),
  -- 엘리베이터 2대 (두 층 모두)
  ('1번 엘리베이터',     'elevator',  'B1', 'A구역'),
  ('1번 엘리베이터',     'elevator',  'B2', 'P1구역'),
  ('2번 엘리베이터',     'elevator',  'B1', 'C구역'),
  ('2번 엘리베이터',     'elevator',  'B2', 'P3구역'),
  -- 에스컬레이터 2대 (두 층 모두)
  ('1번 에스컬레이터',   'escalator', 'B1', 'B구역'),
  ('1번 에스컬레이터',   'escalator', 'B2', 'P2구역'),
  ('2번 에스컬레이터',   'escalator', 'B1', 'D구역'),
  ('2번 에스컬레이터',   'escalator', 'B2', 'P4구역'),
  -- 화장실 (층마다 1곳)
  ('B1 화장실',          'toilet',    'B1', 'B구역'),
  ('B2 화장실',          'toilet',    'B2', 'P2구역'),
  -- 주차 구역 3곳 (B2)
  ('주차 P1',            'parking',   'B2', 'P1구역'),
  ('주차 P3',            'parking',   'B2', 'P3구역'),
  ('주차 P4',            'parking',   'B2', 'P4구역')
) as v(name, kind, floor, zone_name)
join public.zones z on z.floor = v.floor and z.name = v.zone_name;
