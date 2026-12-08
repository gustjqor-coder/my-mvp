import { getSupabase } from "@/lib/supabase";
import { MAX_STORES } from "@/lib/plan-storage";
import { planRoute, RouteError, type Mode, type Place, type Zone } from "@/lib/route-order";

// S4. 들를 순서 받기: POST /api/route
// 받는 값: 고른 매장, 이동 수단, 주차 구역, 기기 번호, /plan을 연 뒤 걸린 시간
// 하는 일: D8 규칙으로 순서를 계산하고, 지표용 익명 기록(route_created) 1줄을 남겨요.

type Body = {
  storeIds?: unknown;
  mode?: unknown;
  parkingPlaceId?: unknown;
  deviceId?: unknown;
  elapsedMs?: unknown;
};

export async function POST(request: Request) {
  let body: Body;
  try {
    body = (await request.json()) as Body;
  } catch {
    return Response.json({ error: "요청 형식이 올바르지 않아요." }, { status: 400 });
  }

  const storeIds = Array.isArray(body.storeIds)
    ? [...new Set(body.storeIds.filter((v): v is number => Number.isInteger(v)))]
    : [];
  const mode: Mode = body.mode === "elevator_only" ? "elevator_only" : "escalator_ok";
  const parkingPlaceId = Number.isInteger(body.parkingPlaceId) ? (body.parkingPlaceId as number) : NaN;
  const deviceId = typeof body.deviceId === "string" ? body.deviceId.slice(0, 64) : "";
  const elapsedMs =
    typeof body.elapsedMs === "number" && Number.isFinite(body.elapsedMs) && body.elapsedMs >= 0
      ? Math.min(Math.round(body.elapsedMs), 24 * 60 * 60 * 1000)
      : null;

  if (storeIds.length === 0 || storeIds.length > MAX_STORES) {
    return Response.json({ error: `매장을 1~${MAX_STORES}곳 골라 주세요.` }, { status: 400 });
  }
  if (Number.isNaN(parkingPlaceId)) {
    return Response.json({ error: "주차 구역을 골라 주세요." }, { status: 400 });
  }

  const supabase = getSupabase();
  const [zonesRes, placesRes] = await Promise.all([
    supabase.from("zones").select("id, floor, floor_level, name, order_no, updated_on"),
    supabase.from("places").select("id, name, kind, zone_id, updated_on"),
  ]);
  if (zonesRes.error || placesRes.error) {
    return Response.json({ error: "몰 정보를 불러오지 못했어요." }, { status: 500 });
  }

  const zones = (zonesRes.data ?? []) as (Zone & { updated_on: string })[];
  const places = (placesRes.data ?? []) as (Place & { updated_on: string })[];

  let result;
  try {
    result = planRoute({ zones, places, storeIds, parkingPlaceId, mode });
  } catch (e) {
    if (e instanceof RouteError) return Response.json({ error: e.message }, { status: 422 });
    throw e;
  }

  // 지표용 익명 기록. 정확한 주차 자리와 매장 이름은 남기지 않아요 (D12).
  let logged = false;
  if (deviceId.length >= 8) {
    const { error } = await supabase.from("events").insert({
      device_id: deviceId,
      kind: "route_created",
      payload: { store_count: storeIds.length, mode, step_count: result.steps.length, elapsed_ms: elapsedMs },
    });
    logged = !error;
  }

  const updatedOn = [...zones.map((z) => z.updated_on), ...places.map((p) => p.updated_on)].sort().at(-1) ?? null;

  return Response.json({ steps: result.steps, updatedOn, logged });
}
