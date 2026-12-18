// 시안 A·B가 함께 쓰는 예시 순서와 진행 상태예요. 실제 화면(/route)과 저장소(localStorage)는 건드리지 않아요.
// 순서는 예시 데이터로 받은 실제 결과예요: B2 P3 주차 · 엘리베이터만 · 샘플 안경, 예시 빵집·카페·키즈카페·운동화
import { useState } from "react";
import type { StepStatus } from "@/components/ui";

export type SampleStep = {
  type: "elevator" | "escalator" | "store" | "car";
  title: string;
  floor: string;
  zone: string;
};

export const SAMPLE_STEPS: SampleStep[] = [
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

export const SAMPLE_SUB = "B2 P3구역 · 주차 P3 · 엘리베이터만";
export const SAMPLE_INFO_DATE = "2026-12-18";

type Mark = "visited" | "skipped";

/** 시안 안에서만 쓰는 진행 상태 (새로고침하면 처음부터) */
export function useSampleProgress() {
  const [marks, setMarks] = useState<Mark[]>([]);
  const [arrived, setArrived] = useState(false);

  const current = marks.length; // 차 칸(마지막)은 표시하지 않고 "도착"으로 끝나요
  const lastIndex = SAMPLE_STEPS.length - 1;
  const storeTotal = SAMPLE_STEPS.filter((s) => s.type === "store").length;
  const storeLeft = SAMPLE_STEPS.filter((s, i) => s.type === "store" && i >= current).length;

  function statusOf(i: number): StepStatus {
    if (i < marks.length) return marks[i];
    if (i === current && !arrived) return "current";
    if (i === lastIndex && arrived) return "visited";
    return "todo";
  }

  return {
    marks,
    current,
    lastIndex,
    arrived,
    storeTotal,
    storeLeft,
    statusOf,
    mark: (m: Mark) => setMarks((prev) => (prev.length < lastIndex ? [...prev, m] : prev)),
    arrive: () => setArrived(true),
    reset: () => {
      setMarks([]);
      setArrived(false);
    },
  };
}

export function stepPlace(s: SampleStep) {
  return `${s.floor} ${s.zone}`;
}
