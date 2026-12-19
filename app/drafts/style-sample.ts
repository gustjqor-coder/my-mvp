// 스타일 시안 A·B가 함께 쓰는 예시 내용 (실제 화면·저장소는 건드리지 않아요)
// 예시 순서는 sample-route.ts와 같아요 (그 파일은 useState를 써서 서버 화면에서 못 불러와 복사해 뒀어요)
type SampleStep = { type: "elevator" | "escalator" | "store" | "car"; title: string; floor: string; zone: string };
const SAMPLE_STEPS: SampleStep[] = [
  { type: "elevator", title: "2번 엘리베이터 타고 B1로", floor: "B2", zone: "P3구역" },
  { type: "store", title: "샘플 안경", floor: "B1", zone: "D구역" },
  { type: "elevator", title: "1번 엘리베이터 타고 1F로", floor: "B1", zone: "A구역" },
  { type: "store", title: "예시 빵집", floor: "1F", zone: "A구역" },
  { type: "store", title: "예시 카페", floor: "1F", zone: "C구역" },
  { type: "elevator", title: "2번 엘리베이터 타고 2F로", floor: "1F", zone: "C구역" },
  { type: "store", title: "예시 키즈카페", floor: "2F", zone: "C구역" },
  { type: "store", title: "예시 운동화", floor: "2F", zone: "B구역" },
  { type: "elevator", title: "2번 엘리베이터 타고 B2로", floor: "2F", zone: "C구역" },
  { type: "car", title: "내 차", floor: "B2", zone: "P3구역" },
];
const SAMPLE_SUB = "B2 P3구역 · 주차 P3 · 엘리베이터만";

export const HOW = [
  { title: "들를 매장 고르기", sub: "매장 이름으로 찾아 최대 8곳" },
  { title: "주차한 구역 누르기", sub: "기둥에 적힌 P3 같은 글자 그대로" },
  { title: "순서대로 돌고 차로", sub: "엘리베이터부터 내 차까지 한 칸씩" },
];

export type Look = "visited" | "skipped" | "current" | "todo";

/** 예시 진행: 첫 칸 들름, 둘째 칸 건너뜀, 셋째 칸이 지금 */
export const STEPS = SAMPLE_STEPS.slice(0, -1).map((s, i) => ({
  ...s,
  look: (i === 0 ? "visited" : i === 1 ? "skipped" : i === 2 ? "current" : "todo") as Look,
}));

/** 층별로 묶기: B2 · 출발 → B1 → 1F → 2F */
export const GROUPS = (() => {
  const out: { floor: string; steps: (typeof STEPS)[number][] ; start: number }[] = [];
  STEPS.forEach((s, i) => {
    const last = out[out.length - 1];
    if (last && last.floor === s.floor) last.steps.push(s);
    else out.push({ floor: s.floor, steps: [s], start: i });
  });
  return out;
})();

export const SUB = SAMPLE_SUB;
export const PASSED = 2;
export const TOTAL = STEPS.length;
export const STORES_LEFT = STEPS.filter((s) => s.type === "store" && s.look !== "visited" && s.look !== "skipped").length;
export const STORES_TOTAL = STEPS.filter((s) => s.type === "store").length;
