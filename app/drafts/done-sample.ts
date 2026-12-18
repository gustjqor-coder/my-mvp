// /done 시안 A·B가 함께 쓰는 것: 질문 2개와 이번 쇼핑 기록 읽기.
// 브라우저에 저장된 진행 상황(ijjogiyo.route.v1)을 읽기만 해요. 없으면 예시 기록을 보여 줘요.
// "답 보내기"는 시안이라 기록(events)을 남기지 않아요.
import { ROUTE_KEY } from "@/lib/progress-storage";
import type { StepStatus } from "@/components/ui";

export const QUESTIONS = [
  { key: "foundCarQuickly", label: "차를 바로 찾았나요?" },
  { key: "askedStaff", label: "직원에게 길을 물었나요?" },
] as const;

export type QuestionKey = (typeof QUESTIONS)[number]["key"];
export type Answers = Record<QuestionKey, boolean | null>;
export const NO_ANSWERS: Answers = { foundCarQuickly: null, askedStaff: null };

export type TripStore = { name: string; place: string; status: StepStatus };
export type Trip = { stores: TripStore[]; passed: number; total: number; parking: string; sample: boolean };

const SAMPLE_TRIP: Trip = {
  stores: [
    { name: "샘플 안경", place: "B1 D구역", status: "visited" },
    { name: "예시 빵집", place: "1F A구역", status: "visited" },
    { name: "예시 카페", place: "1F C구역", status: "skipped" },
    { name: "예시 키즈카페", place: "2F C구역", status: "visited" },
  ],
  passed: 7,
  total: 7,
  parking: "B2 P3구역",
  sample: true,
};

type Saved = {
  steps: { type: string; name: string; floor: string; zone: string }[];
  marks: ("checked" | "skipped" | null)[];
};

export function loadTrip(): Trip {
  try {
    const saved = JSON.parse(localStorage.getItem(ROUTE_KEY) ?? "null") as Saved | null;
    if (!saved || !Array.isArray(saved.steps) || saved.steps.length === 0) return SAMPLE_TRIP;
    const marks = Array.isArray(saved.marks) ? saved.marks : [];
    const stores = saved.steps
      .map((s, i) => ({ s, m: marks[i] ?? null }))
      .filter(({ s }) => s.type === "store")
      .map(({ s, m }) => ({
        name: s.name,
        place: `${s.floor} ${s.zone}`,
        status: (m === "checked" ? "visited" : m === "skipped" ? "skipped" : "todo") as StepStatus,
      }));
    const car = saved.steps[saved.steps.length - 1];
    const nonCar = saved.steps.filter((s) => s.type !== "car").length;
    return {
      stores,
      passed: saved.steps.filter((s, i) => s.type !== "car" && marks[i]).length,
      total: nonCar,
      parking: `${car.floor} ${car.zone}`,
      sample: false,
    };
  } catch {
    return SAMPLE_TRIP;
  }
}
