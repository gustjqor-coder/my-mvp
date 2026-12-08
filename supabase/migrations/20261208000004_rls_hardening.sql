-- 보안 점검 (2026-12-08): RLS는 그대로 켜 두고, 정책과 권한을 더 좁혀요.
-- 근거: decisions.md D3(몰 데이터는 읽기만), D12(서버에는 지표용 익명 기록만), D13(첫 4주 지표)
--
-- 고치는 구멍
-- 1) events: 공개 키로 created_at(기록 시각)을 마음대로 넣을 수 있었어요 → 4주 지표가 틀어질 수 있어요.
--    → 쓸 수 있는 칸을 device_id, kind, payload 3개로만 열어요. 시각은 DB가 now()로 넣어요.
-- 2) events: payload에 아무 내용이나 크기 제한 없이 넣을 수 있었어요 → 이름·연락처 같은 개인정보나 큰 데이터가 들어올 수 있어요.
--    → 종류(kind)마다 정해 둔 항목만, 512바이트 이하로만 받아요.
-- 3) 세 표 모두: 앱에 필요 없는 기본 권한(REFERENCES, TRIGGER 등)이 남아 있었어요 → 모두 걷고 필요한 것만 다시 줘요.

-- 3) 필요 없는 권한 걷기
revoke all on public.zones  from anon, authenticated;
revoke all on public.places from anon, authenticated;
revoke all on public.events from anon, authenticated;

-- 몰 데이터: 읽기만 (D3). 기존 읽기 정책은 그대로 써요.
grant select on public.zones  to anon, authenticated;
grant select on public.places to anon, authenticated;

-- 1) events: 정해 둔 3칸만 쓸 수 있어요. 읽기·고치기·지우기는 계속 못 해요.
grant insert (device_id, kind, payload) on public.events to anon, authenticated;

-- 2) events 쓰기 정책: 익명 기록 + 종류마다 정해 둔 항목만 + 작은 크기만
drop policy if exists "누구나 익명 기록을 남길 수 있다" on public.events;
create policy "누구나 익명 기록을 남길 수 있다"
  on public.events for insert
  to anon, authenticated
  with check (
    user_id is null
    and jsonb_typeof(payload) = 'object'
    and pg_column_size(payload) <= 512
    and array(select jsonb_object_keys(payload)) <@ (
      case kind
        when 'route_created'   then array['store_count', 'mode', 'step_count', 'elapsed_ms']
        when 'stop_checked'    then array['step_index', 'step_type']
        when 'stop_skipped'    then array['step_index', 'step_type']
        when 'completed'       then array['step_count', 'skipped_count']
        when 'survey_answered' then array['found_car_quickly', 'asked_staff']
        else array[]::text[]
      end
    )
  );
