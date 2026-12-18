"use client";

// 시안 A — "층별 전체 목록 + 아래 고정 버튼 막대" (/drafts/a)
// 순서 전체를 층별로 묶어 한 장에 보여 주고, 지금 할 일 버튼은 엄지가 닿는 화면 아래에 늘 붙어 있어요.
// 실제 화면(/route)과 저장소는 건드리지 않아요. 토큰은 docs/design.md 4장만 써요.
import { useEffect, useRef } from "react";
import { Button, InfoDate, Row, ScreenHeader, Section, StatusBadge } from "@/components/ui";
import { Toast, useToast } from "@/components/toast";
import { SAMPLE_INFO_DATE, SAMPLE_STEPS, SAMPLE_SUB, stepPlace, useSampleProgress } from "../sample-route";

/** 이어진 같은 층 칸끼리 묶어요 (층 이동 칸은 떠나는 층에 들어가요) */
function groupByFloor() {
  const groups: { floor: string; items: { step: (typeof SAMPLE_STEPS)[number]; index: number }[] }[] = [];
  SAMPLE_STEPS.forEach((step, index) => {
    const last = groups[groups.length - 1];
    if (last && last.floor === step.floor) last.items.push({ step, index });
    else groups.push({ floor: step.floor, items: [{ step, index }] });
  });
  return groups;
}

export default function DraftA() {
  const p = useSampleProgress();
  const { toast, show } = useToast();
  const barRef = useRef<HTMLDivElement>(null);
  const groups = groupByFloor();
  const now = SAMPLE_STEPS[p.current];
  const isCar = p.current === p.lastIndex;

  // 토스트를 아래 막대 바로 위에 띄우려고 막대 높이를 재요
  useEffect(() => {
    const el = barRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => document.documentElement.style.setProperty("--bar-h", `${el.offsetHeight}px`));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // 지금 칸이 바뀌면 목록에서 그 줄을 화면 가운데로 옮겨요
  useEffect(() => {
    if (p.marks.length === 0) return;
    document.querySelector('[data-step-status="current"]')?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [p.marks.length]);

  function mark(m: "visited" | "skipped") {
    p.mark(m);
    show("success", `${p.current + 1}번째 칸을 ${m === "visited" ? "들렀어요" : "건너뛰었어요"}`);
  }

  return (
    <>
      <main className="mx-auto grid w-full max-w-md content-start gap-10 px-6 pt-10">
        <ScreenHeader title="들를 순서" sub={SAMPLE_SUB} />

        {/* 진행 숫자: 카드 한 장에 두 칸 */}
        <div className="grid grid-cols-2 gap-4 rounded-card bg-surface p-6">
          <div>
            <p className="text-[14px] text-sub">지나온 칸</p>
            <p className="mt-1">
              <span className="text-[28px] font-bold leading-none">{p.marks.length}</span>
              <span className="ml-1 text-[14px] text-sub">/ {p.lastIndex}칸</span>
            </p>
          </div>
          <div>
            <p className="text-[14px] text-sub">남은 매장</p>
            <p className="mt-1">
              <span className="text-[28px] font-bold leading-none">{p.storeLeft}</span>
              <span className="ml-1 text-[14px] text-sub">/ {p.storeTotal}곳</span>
            </p>
          </div>
        </div>

        {/* 층별로 묶은 전체 순서 */}
        {groups.map((g, gi) => (
          <Section
            key={gi}
            title={`${g.floor} · ${gi === 0 ? "출발" : gi === groups.length - 1 ? "도착" : `매장 ${g.items.filter((it) => it.step.type === "store").length}곳`}`}
          >
            <ol className="grid gap-4">
              {g.items.map(({ step, index }) => {
                const status = p.statusOf(index);
                return (
                  <Row
                    key={index}
                    index={index + 1}
                    title={step.title}
                    sub={stepPlace(step)}
                    highlight={status === "current"}
                    end={<StatusBadge status={status} />}
                    data-step-status={status}
                  />
                );
              })}
            </ol>
          </Section>
        ))}

        <InfoDate date={SAMPLE_INFO_DATE} />

        {/* 아래 고정 막대: 지금 할 일 + 버튼 (스크롤해도 늘 보여요) */}
        <div ref={barRef} className="sticky bottom-0 -mx-6 grid gap-4 bg-white px-6 pt-4 pb-6">
          {p.arrived ? (
            <>
              <p className="text-[18px] font-bold">차에 도착했어요. 수고했어요!</p>
              <Button kind="secondary" onClick={p.reset}>
                처음부터 다시 보기
              </Button>
            </>
          ) : (
            <>
              <div>
                <p className="text-[14px] text-sub">지금 · {p.current + 1}번째 칸</p>
                <p className="text-[18px] font-bold">{now.title}</p>
                <p className="text-[14px] text-sub">{stepPlace(now)}</p>
              </div>
              {isCar ? (
                <Button
                  onClick={() => {
                    p.arrive();
                    show("success", "차에 도착했어요");
                  }}
                >
                  차에 도착했어요
                </Button>
              ) : (
                <div className="grid grid-cols-3 gap-2">
                  <Button kind="secondary" onClick={() => mark("skipped")}>
                    건너뛰기
                  </Button>
                  <Button className="col-span-2" onClick={() => mark("visited")}>
                    들렀어요
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </main>
      <Toast toast={toast} bottomClass="bottom-[calc(var(--bar-h)+8px)]" />
    </>
  );
}
