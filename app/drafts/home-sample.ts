// 첫 화면 시안 A·B가 함께 쓰는 것: 이 휴대폰에 진행 중인 동선이 있는지 읽기만 해요.
import { ROUTE_KEY } from "@/lib/progress-storage";

export type Progress = { passed: number; total: number; nowTitle: string; nowPlace: string };

type Saved = {
  steps: { type: string; name: string; floor: string; zone: string; toFloor?: string | null }[];
  marks: (string | null)[];
  arrived?: boolean;
};

/** 받은 순서가 있고 아직 차에 도착하지 않았으면 진행 상황을 돌려줘요 */
export function loadProgress(): Progress | null {
  try {
    const saved = JSON.parse(localStorage.getItem(ROUTE_KEY) ?? "null") as Saved | null;
    if (!saved || !Array.isArray(saved.steps) || saved.steps.length === 0 || saved.arrived) return null;
    const marks = Array.isArray(saved.marks) ? saved.marks : [];
    const idx = saved.steps.findIndex((s, i) => s.type !== "car" && !marks[i]);
    const now = saved.steps[idx === -1 ? saved.steps.length - 1 : idx];
    const title =
      now.type === "car" ? "내 차" : (now.type === "elevator" || now.type === "escalator") && now.toFloor ? `${now.name} 타고 ${now.toFloor}로` : now.name;
    return {
      passed: saved.steps.filter((s, i) => s.type !== "car" && marks[i]).length,
      total: saved.steps.filter((s) => s.type !== "car").length,
      nowTitle: title,
      nowPlace: `${now.floor} ${now.zone}`,
    };
  } catch {
    return null;
  }
}
