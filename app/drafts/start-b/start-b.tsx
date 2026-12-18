"use client";

// 시안 B — 주차 구역 목록 + 첫 칸·마지막 칸 미리보기
// 줄마다 "가까운 엘리베이터"를 같이 보여 주고, 고르면 받을 순서의 처음과 끝을 먼저 보여 줘요(지킬 것 ③: 차로 돌아오기).
// 고른 매장은 실제 /plan 저장값을 읽기만 하고, "순서 받기"는 토스트만 띄워요(기록·저장 없음).
import { useEffect, useState } from "react";
import { Button, Card, ScreenHeader, Section } from "@/components/ui";
import { Toast, useToast } from "@/components/toast";
import { EMPTY_PLAN, loadPlan, type Plan } from "@/lib/plan-storage";
import type { ParkingSpot } from "../parking-data";

export function StartB({ spots }: { spots: ParkingSpot[] }) {
  const [plan, setPlan] = useState<Plan>(EMPTY_PLAN);
  const [picked, setPicked] = useState<number | null>(null);
  const { toast, show } = useToast();

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- 브라우저 저장값은 화면이 뜬 뒤에만 읽을 수 있어요.
    setPlan(loadPlan());
  }, []);

  const spot = spots.find((s) => s.id === picked) ?? null;
  const floorCount = new Set(plan.stores.map((s) => s.floor)).size;
  const modeLabel = plan.mode === "elevator_only" ? "엘리베이터만" : "에스컬레이터도 괜찮아요";

  return (
    <div className="grid gap-10">
      <ScreenHeader title="어디에 주차했나요?" sub={`고른 매장 ${plan.stores.length}곳 · ${modeLabel}`} />

      <Section title="주차 구역">
        <ul className="grid gap-4" role="radiogroup" aria-label="주차 구역">
          {spots.map((s) => {
            const on = picked === s.id;
            return (
              <li key={s.id}>
                <button
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => setPicked(s.id)}
                  className={`flex w-full items-center gap-4 rounded-card px-6 py-4 text-left ${on ? "bg-primary" : "bg-surface"}`}
                >
                  <span className="min-w-0 flex-1">
                    <span className={`block text-[16px] ${on ? "font-bold" : "font-semibold"}`}>
                      {s.floor} {s.zone}
                    </span>
                    <span className={`block text-[14px] ${on ? "text-ink" : "text-sub"}`}>
                      가까운 엘리베이터 · {s.elevator ?? "없음"}
                    </span>
                  </span>
                  {on && (
                    <span className="shrink-0 rounded-badge bg-white px-3 py-1 text-[14px] font-semibold">
                      <span aria-hidden>✓ </span>여기
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </Section>

      {/* 받을 순서의 처음과 끝을 미리 */}
      <Card>
        <p className="text-[14px] text-sub">받을 순서 미리보기</p>
        {spot ? (
          <ol className="grid gap-2 text-[16px]">
            <li>
              <span className="text-[14px] text-sub">첫 칸 · </span>
              {spot.elevator ?? "엘리베이터"} ({spot.floor} {spot.zone})
            </li>
            <li>
              <span className="text-[14px] text-sub">그다음 · </span>
              매장 {plan.stores.length}곳{floorCount > 1 ? `, ${floorCount}개 층을 한 층씩` : ""}
            </li>
            <li>
              <span className="text-[14px] text-sub">마지막 칸 · </span>내 차 ({spot.floor} {spot.zone})
            </li>
          </ol>
        ) : (
          <p className="text-[16px]">주차 구역을 고르면 첫 칸과 마지막 칸을 먼저 보여 줘요.</p>
        )}
      </Card>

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
