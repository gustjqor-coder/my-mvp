// S4. 들를 순서 계산 (decisions.md D8)
// - 시작: 주차 구역에서 가장 가까운 엘리베이터 / 끝: 차를 세운 구역 (지킬 것 ③)
// - 같은 층 거리: 두 구역 사이 구역 수 (한 바퀴로 이어져 있으니 양쪽 중 짧은 쪽)
// - 층 이동 거리: 탈것까지 걷는 구역 수 + 층 하나당 FLOOR_COST칸 + 내려서 걷는 구역 수
// - 탈것: 지금 구역에서 가장 가까운 엘리베이터. "에스컬레이터도 괜찮아요"면 에스컬레이터도 후보 (D7)
// - 매장이 최대 8곳이라 가능한 순서를 모두 비교해 합이 가장 작은 순서를 골라요.
// - 한 층은 한 번에 돌아요: 어떤 층을 떠났으면 그 층 매장으로 다시 돌아가지 않아요 (2026-12-18 D8 규칙 6).

export const FLOOR_COST = 3; // [가정] 층 하나당 구역 3칸 (D8)
// 거리가 같은 순서가 여럿이면 층을 덜 옮기는 순서를 골라요 (같은 층 매장끼리 붙도록).
const FLOOR_CHANGE_TIEBREAK = 0.001;

export type Mode = "escalator_ok" | "elevator_only";

export type Zone = { id: number; floor: string; floor_level: number; name: string; order_no: number };

export type Place = {
  id: number;
  name: string;
  kind: "store" | "toilet" | "elevator" | "escalator" | "parking";
  zone_id: number;
};

export type Step =
  | { type: "elevator" | "escalator"; name: string; floor: string; zone: string; toFloor: string | null; note: string }
  | { type: "store"; id: number; name: string; floor: string; zone: string }
  | { type: "car"; name: string; floor: string; zone: string };

export type RouteResult = { steps: Step[]; cost: number };

type Transport = { kind: "elevator" | "escalator"; name: string; stops: Map<number, Zone> }; // floor_level → 서는 구역

export class RouteError extends Error {}

export function planRoute(input: {
  zones: Zone[];
  places: Place[];
  storeIds: number[];
  parkingPlaceId: number;
  mode: Mode;
}): RouteResult {
  const zoneById = new Map(input.zones.map((z) => [z.id, z]));
  const zonesPerFloor = new Map<number, number>();
  for (const z of input.zones) zonesPerFloor.set(z.floor_level, (zonesPerFloor.get(z.floor_level) ?? 0) + 1);
  // 층 사이 칸 수: floor_level 숫자 차이가 아니라 실제 있는 층 순서로 세요 (0층이 없어서 1F와 B1은 바로 위아래예요).
  const levels = [...zonesPerFloor.keys()].sort((a, b) => a - b);
  const floorsBetween = (a: number, b: number) => Math.abs(levels.indexOf(a) - levels.indexOf(b));

  const placeById = new Map(input.places.map((p) => [p.id, p]));
  const parking = placeById.get(input.parkingPlaceId);
  if (!parking || parking.kind !== "parking") throw new RouteError("주차 구역을 찾을 수 없어요.");
  const parkingZone = zoneById.get(parking.zone_id);
  if (!parkingZone) throw new RouteError("주차 구역의 위치 정보가 없어요.");
  const home: Zone = parkingZone;

  const stores = input.storeIds.map((id) => {
    const p = placeById.get(id);
    const z = p && zoneById.get(p.zone_id);
    if (!p || p.kind !== "store" || !z) throw new RouteError("고른 매장 중 찾을 수 없는 곳이 있어요.");
    return { place: p, zone: z };
  });

  // 탈것: 같은 이름·종류의 줄들을 한 대로 묶어요 (층마다 한 줄씩 있어요).
  const transports = new Map<string, Transport>();
  for (const p of input.places) {
    if (p.kind !== "elevator" && p.kind !== "escalator") continue;
    const z = zoneById.get(p.zone_id);
    if (!z) continue;
    const key = `${p.kind}:${p.name}`;
    const t = transports.get(key) ?? { kind: p.kind, name: p.name, stops: new Map<number, Zone>() };
    t.stops.set(z.floor_level, z);
    transports.set(key, t);
  }
  const elevators = [...transports.values()].filter((t) => t.kind === "elevator");

  function walk(a: Zone, b: Zone): number {
    if (a.floor_level !== b.floor_level) return Infinity;
    const n = zonesPerFloor.get(a.floor_level) ?? 1;
    const d = Math.abs(a.order_no - b.order_no);
    return Math.min(d, n - d);
  }

  function canUse(t: Transport, from: number, to: number): boolean {
    if (!t.stops.has(from) || !t.stops.has(to)) return false;
    if (t.kind === "escalator") return input.mode === "escalator_ok" && floorsBetween(from, to) === 1;
    return true;
  }

  type Leg = { cost: number; via: Transport | null };

  function rideCost(t: Transport, from: Zone, to: Zone): number {
    return (
      walk(from, t.stops.get(from.floor_level)!) +
      floorsBetween(from.floor_level, to.floor_level) * FLOOR_COST +
      walk(t.stops.get(to.floor_level)!, to) +
      FLOOR_CHANGE_TIEBREAK
    );
  }

  function leg(from: Zone, to: Zone): Leg {
    if (from.floor_level === to.floor_level) return { cost: walk(from, to), via: null };
    const candidates = [...transports.values()].filter((t) => canUse(t, from.floor_level, to.floor_level));
    if (candidates.length === 0) return { cost: Infinity, via: null };
    // 규칙 4: 지금 구역에서 가장 가까운 탈것. 같으면 전체 거리가 짧은 쪽.
    candidates.sort(
      (a, b) =>
        walk(from, a.stops.get(from.floor_level)!) - walk(from, b.stops.get(from.floor_level)!) ||
        rideCost(a, from, to) - rideCost(b, from, to),
    );
    return { cost: rideCost(candidates[0], from, to), via: candidates[0] };
  }

  // 첫 칸: 주차 구역에서 가장 가까운 엘리베이터 (지킬 것 ③)
  const firstElevator = elevators
    .filter((t) => t.stops.has(parkingZone.floor_level))
    .sort((a, b) => walk(parkingZone, a.stops.get(parkingZone.floor_level)!) - walk(parkingZone, b.stops.get(parkingZone.floor_level)!))[0];
  if (!firstElevator) throw new RouteError("주차층에 엘리베이터 정보가 없어요.");
  const startZone = firstElevator.stops.get(parkingZone.floor_level)!;

  // 첫 매장까지는 그 엘리베이터를 그대로 타요. 그 엘리베이터가 서지 않는 층이면 일반 규칙을 써요.
  function firstLeg(to: Zone): Leg {
    if (to.floor_level === startZone.floor_level) return { cost: walk(startZone, to), via: null };
    if (firstElevator.stops.has(to.floor_level)) return { cost: rideCost(firstElevator, startZone, to), via: null };
    return leg(startZone, to);
  }

  // 모든 순서를 비교해요 (최대 8! = 40,320가지).
  let best = null as number[] | null;
  let bestCost = Infinity;
  const order = stores.map((_, i) => i);
  const used = new Array(stores.length).fill(false);
  const current: number[] = [];
  // 이미 다 돌고 떠난 층 (다시 들어가지 않아요)
  const leftFloors = new Set<number>();

  function search(cost: number) {
    if (cost >= bestCost) return;
    if (current.length === stores.length) {
      const last = stores[current[current.length - 1]].zone;
      const total = cost + leg(last, home).cost;
      if (total < bestCost) {
        bestCost = total;
        best = [...current];
      }
      return;
    }
    const here = current.length === 0 ? null : stores[current[current.length - 1]].zone.floor_level;
    for (const i of order) {
      if (used[i]) continue;
      const floor = stores[i].zone.floor_level;
      if (leftFloors.has(floor)) continue; // 한 층은 한 번에 (규칙 6)
      const step =
        current.length === 0 ? firstLeg(stores[i].zone).cost : leg(stores[current[current.length - 1]].zone, stores[i].zone).cost;
      const leaving = here !== null && here !== floor;
      if (leaving) leftFloors.add(here);
      used[i] = true;
      current.push(i);
      search(cost + step);
      current.pop();
      used[i] = false;
      if (leaving) leftFloors.delete(here);
    }
  }
  search(0);
  if (!best || !Number.isFinite(bestCost)) throw new RouteError("층을 옮길 엘리베이터·에스컬레이터 정보가 부족해요.");

  // 칸 목록 만들기
  const chosen: number[] = best;
  const steps: Step[] = [];
  const firstStore = stores[chosen[0]].zone;
  steps.push({
    type: "elevator",
    name: firstElevator.name,
    floor: startZone.floor,
    zone: startZone.name,
    toFloor: firstStore.floor_level !== startZone.floor_level && firstElevator.stops.has(firstStore.floor_level) ? firstStore.floor : null,
    note: "주차 구역에서 가장 가까운 엘리베이터",
  });

  function pushTransport(from: Zone, to: Zone, via: Transport | null) {
    if (!via) return;
    const stop = via.stops.get(from.floor_level)!;
    steps.push({ type: via.kind, name: via.name, floor: stop.floor, zone: stop.name, toFloor: to.floor, note: "층 이동" });
  }

  let prev = startZone;
  chosen.forEach((i, idx) => {
    const { place, zone } = stores[i];
    if (idx === 0) {
      const l = firstLeg(zone);
      pushTransport(prev, zone, l.via);
    } else {
      pushTransport(prev, zone, leg(prev, zone).via);
    }
    steps.push({ type: "store", id: place.id, name: place.name, floor: zone.floor, zone: zone.name });
    prev = zone;
  });
  pushTransport(prev, parkingZone, leg(prev, parkingZone).via);
  steps.push({ type: "car", name: "내 차", floor: parkingZone.floor, zone: parkingZone.name });

  return { steps, cost: Math.round(bestCost) };
}
