// S3. 고른 매장과 이동 수단을 이 휴대폰의 브라우저(localStorage)에만 저장해요 (decisions.md D12).

export const MAX_STORES = 8; // D5

export type Mode = "escalator_ok" | "elevator_only"; // D7

export type PickedStore = { id: number; name: string; floor: string; zone: string };

export type Plan = { stores: PickedStore[]; mode: Mode };

const KEY = "ijjogiyo.plan.v1";

export const EMPTY_PLAN: Plan = { stores: [], mode: "escalator_ok" };

export function loadPlan(): Plan {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return EMPTY_PLAN;
    const parsed = JSON.parse(raw) as Partial<Plan>;
    return {
      stores: Array.isArray(parsed.stores) ? parsed.stores.slice(0, MAX_STORES) : [],
      mode: parsed.mode === "elevator_only" ? "elevator_only" : "escalator_ok",
    };
  } catch {
    return EMPTY_PLAN;
  }
}

export function savePlan(plan: Plan) {
  try {
    localStorage.setItem(KEY, JSON.stringify(plan));
  } catch {
    // 저장 공간이 막힌 브라우저에서는 저장 없이 그대로 써요.
  }
}

/**
 * 저장된 계획을 지금 몰 정보에 맞춰요. 몰 데이터를 다시 넣으면 매장 번호(id)가 바뀌기 때문이에요.
 * 같은 번호가 있으면 층·구역만 새로 고치고, 없으면 같은 이름으로 다시 찾아요.
 * 이름으로도 없는 매장만 빼고, 뺀 이름을 알려 줘요.
 */
export function reconcilePlan(plan: Plan, current: PickedStore[]): { plan: Plan; dropped: string[]; changed: boolean } {
  if (current.length === 0) return { plan, dropped: [], changed: false }; // 몰 정보를 못 받았으면 건드리지 않아요
  const byId = new Map(current.map((s) => [s.id, s]));
  const byName = new Map(current.map((s) => [s.name, s]));
  const dropped: string[] = [];
  const seen = new Set<number>();
  const stores: PickedStore[] = [];
  for (const s of plan.stores) {
    const now = byId.get(s.id)?.name === s.name ? byId.get(s.id) : byName.get(s.name);
    if (!now) dropped.push(s.name);
    else if (!seen.has(now.id)) {
      seen.add(now.id);
      stores.push(now);
    }
  }
  const changed = JSON.stringify(stores) !== JSON.stringify(plan.stores);
  return { plan: changed ? { ...plan, stores } : plan, dropped, changed };
}
