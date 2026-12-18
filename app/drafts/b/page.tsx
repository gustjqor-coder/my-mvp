"use client";

// 시안 B — "한 칸씩 크게 보기" (/drafts/b)
// 지금 칸 하나만 크게 보여 주고, 층·구역을 숫자처럼 크게 써요. 다음 칸 하나만 미리 보여 주고 전체 순서는 접어 둬요.
// 실제 화면(/route)과 저장소는 건드리지 않아요. 토큰은 docs/design.md 4장만 써요.
import { useState } from "react";
import { Button, Card, InfoDate, Row, ScreenHeader, Section, StatusBadge } from "@/components/ui";
import { Toast, useToast } from "@/components/toast";
import { SAMPLE_INFO_DATE, SAMPLE_STEPS, SAMPLE_SUB, stepPlace, useSampleProgress } from "../sample-route";

export default function DraftB() {
  const p = useSampleProgress();
  const { toast, show } = useToast();
  const [openAll, setOpenAll] = useState(false);
  const now = SAMPLE_STEPS[p.current];
  const next = SAMPLE_STEPS[p.current + 1];
  const isCar = p.current === p.lastIndex;

  function mark(m: "visited" | "skipped") {
    p.mark(m);
    show("success", `${p.current + 1}번째 칸을 ${m === "visited" ? "들렀어요" : "건너뛰었어요"}`);
  }

  return (
    <main className="mx-auto grid w-full max-w-md content-start gap-10 px-6 pt-10 pb-28">
      <ScreenHeader title="들를 순서" sub={SAMPLE_SUB} />

      {p.arrived ? (
        <Card>
          <p className="text-[18px] font-bold">차에 도착했어요. 수고했어요!</p>
          <p className="text-[14px] text-sub">
            매장 {p.storeTotal}곳 중 {p.marks.filter((m, i) => m === "visited" && SAMPLE_STEPS[i].type === "store").length}곳을 들렀어요.
          </p>
          <Button kind="secondary" onSurface onClick={p.reset}>
            처음부터 다시 보기
          </Button>
        </Card>
      ) : (
        <Section title={`${p.current + 1}번째 칸 · 전체 ${SAMPLE_STEPS.length}칸`}>
          {/* 지금 칸: 층·구역을 숫자처럼 크게 */}
          <Card>
            <p className="text-[14px] text-sub">{isCar ? "마지막 칸" : "지금 가야 할 곳"}</p>
            <p>
              <span className="text-[28px] font-bold leading-none">{now.floor}</span>
              <span className="ml-2 text-[14px] text-sub">{now.zone}</span>
            </p>
            <p className="text-[18px] font-bold">{now.title}</p>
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
              <div className="grid gap-2">
                <Button onClick={() => mark("visited")}>들렀어요</Button>
                <Button kind="secondary" onSurface onClick={() => mark("skipped")}>
                  건너뛰기
                </Button>
              </div>
            )}
          </Card>

          {/* 다음 칸 하나만 미리 */}
          {next && (
            <ol>
              <Row index={p.current + 2} title={next.title} sub={`다음 · ${stepPlace(next)}`} end={<StatusBadge status="todo" />} />
            </ol>
          )}
        </Section>
      )}

      {/* 전체 순서는 접어 둬요 */}
      <Section>
        <Button kind="secondary" aria-expanded={openAll} onClick={() => setOpenAll((v) => !v)}>
          {openAll ? "전체 순서 접기" : `전체 순서 보기 (${SAMPLE_STEPS.length}칸)`}
        </Button>
        {openAll && (
          <ol className="grid gap-4">
            {SAMPLE_STEPS.map((step, i) => {
              const status = p.statusOf(i);
              return (
                <Row
                  key={i}
                  index={i + 1}
                  title={step.title}
                  sub={stepPlace(step)}
                  highlight={status === "current"}
                  end={<StatusBadge status={status} />}
                  data-step-status={status}
                />
              );
            })}
          </ol>
        )}
      </Section>

      <InfoDate date={SAMPLE_INFO_DATE} />
      <Toast toast={toast} />
    </main>
  );
}
