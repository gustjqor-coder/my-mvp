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
