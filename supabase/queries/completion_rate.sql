-- S7. 북극성 지표 "순서대로 완주" = 완주 수 ÷ 순서 받은 수 (decisions.md D13)
-- Supabase 대시보드 → SQL Editor에 붙여 넣고 Run을 누르면 돼요. 표를 바꾸지 않고 읽기만 해요.
-- 기간: 첫 배포 후 4주. 순서 받은 수가 30건 미만이면 숫자로 판단하지 않고 "보류"로 둬요.

select
  count(*) filter (where kind = 'route_created')                         as 순서_받은_수,
  count(*) filter (where kind = 'completed')                             as 완주_수,
  round(
    100.0 * count(*) filter (where kind = 'completed')
    / nullif(count(*) filter (where kind = 'route_created'), 0), 1
  )                                                                      as 완주율_퍼센트,
  count(*) filter (where kind = 'survey_answered')                       as 설문_답한_수,
  round(100.0 * avg(case when (payload->>'found_car_quickly')::boolean then 1 else 0 end)
        filter (where kind = 'survey_answered'), 1)                      as 차로_바로_복귀_퍼센트,
  round(100.0 * avg(case when (payload->>'asked_staff')::boolean then 0 else 1 end)
        filter (where kind = 'survey_answered'), 1)                      as 안_묻고_끝냄_퍼센트
from public.events
where created_at >= now() - interval '28 days';
