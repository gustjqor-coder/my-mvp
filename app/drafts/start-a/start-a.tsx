"use client";

// 시안 A — 주차 구역을 큰 타일로 고르기
// 주차장 기둥·바닥에 적힌 "P3" 같은 글자를 그대로 크게 보여 줘서, 둘러보고 같은 글자를 누르면 돼요.
// 고른 매장은 실제 /plan 저장값을 읽기만 하고, "순서 받기"는 토스트만 띄워요(기록·저장 없음).
import { useEffect, useState } from "react";
import { Button, ButtonLink, ScreenHeader, Section } from "@/components/ui";
import { Toast, useToast } from "@/components/toast";
import { EMPTY_PLAN, loadPlan, type Plan } from "@/lib/plan-storage";
import type { ParkingSpot } from "../parking-data";

export function StartA({ spots }: { spots: ParkingSpot[] }) {
  const [plan, setPlan] = useState<Plan>(EMPTY_PLAN);
  const [picked, setPicked] = useState<number | null>(null);
  const { toast, show } = useToast();

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- 브라우저 저장값은 화면이 뜬 뒤에만 읽을 수 있어요.
    setPlan(loadPlan());
  }, []);

  const floors = [...new Set(spots.map((s) => s.floor))];
  const modeLabel = plan.mode === "elevator_only" ? "엘리베이터만" : "에스컬레이터도 괜찮아요";

  return (
    <div className="grid gap-10">
      <ScreenHeader title="어디에 주차했나요?" sub="기둥이나 바닥에 적힌 구역 글자와 같은 칸을 눌러 주세요." />

      {floors.map((floor) => (
        <Section key={floor} title={`${floor}층 주차장`}>
          <div className="grid grid-cols-2 gap-4" role="radiogroup" aria-label={`${floor}층 주차 구역`}>
            {spots
              .filter((s) => s.floor === floor)
              .map((s) => {
                const on = picked === s.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => setPicked(s.id)}
                    className={`grid gap-1 rounded-card p-6 text-left ${on ? "bg-primary" : "bg-surface"}`}
                  >
                    <span className="flex items-center justify-between">
                      <span className="text-[28px] font-bold leading-none">{s.zone.replace("구역", "")}</span>
                      {on && (
                        <span className="rounded-badge bg-white px-3 py-1 text-[14px] font-semibold">
                          <span aria-hidden>✓ </span>여기
                        </span>
                      )}
                    </span>
                    <span className={`text-[14px] ${on ? "text-ink" : "text-sub"}`}>
                      {s.floor} {s.zone}
                    </span>
                  </button>
                );
              })}
          </div>
        </Section>
      ))}

      {/* 무엇으로 순서를 짜는지 한 줄로 확인 */}
      <div className="flex items-center justify-between gap-4 rounded-card bg-surface px-6 py-4">
        <span className="min-w-0">
          <span className="block text-[16px] font-semibold">고른 매장 {plan.stores.length}곳</span>
          <span className="block text-[14px] text-sub">{modeLabel}</span>
        </span>
        <ButtonLink href="/plan" kind="secondary" onSurface className="!h-auto !w-auto !rounded-badge !px-3 !py-2 !text-[14px]">
          바꾸기
        </ButtonLink>
      </div>

      <div className="grid gap-2">
        <Button
          disabled={picked === null || plan.stores.length === 0}
          onClick={() => show("success", "순서를 받아요 (시안이라 넘어가지 않아요)")}
        >
          순서 받기
        </Button>
        {picked === null && <p className="text-[14px] text-sub">주차 구역을 먼저 골라 주세요.</p>}
      </div>
      <Toast toast={toast} />
    </div>
  );
}
