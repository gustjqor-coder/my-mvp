-- 장소 위치(x, y) 칸 추가 (2026-12-19)
-- 간략 지도와 "다음 갈 곳" 화살표에 써요. 지도 좌표: 오른쪽이 x+, 아래쪽이 y+, 위쪽이 북측.
-- 위치를 모르는 장소는 비워 둬요(null). 읽기 권한은 표 전체에 이미 있어서 따로 줄 필요 없어요.

alter table public.places
  add column if not exists x double precision,
  add column if not exists y double precision;
