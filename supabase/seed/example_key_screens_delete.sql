-- 키스크린 확인용 예시 데이터를 한 번에 지워요 (example_key_screens.sql로 넣은 것만)
-- 1F·2F에 있는 장소와 구역만 지워요. 기존 B1·B2 샘플과 events 기록은 그대로 남아요.
-- 장소(places)가 구역(zones)을 가리키고 있어서, 장소를 먼저 지우고 구역을 지워요.

delete from public.places where zone_id in (
  select id from public.zones where floor in ('1F', '2F')
);
delete from public.zones where floor in ('1F', '2F');

-- 확인: 0이 나오면 다 지워진 거예요.
select count(*) as left_zones from public.zones where floor in ('1F', '2F');
