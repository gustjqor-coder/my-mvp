"use client";

// /done 시안 B — "질문 하나씩 크게" (/drafts/done-b)
// 차 앞에서 짐을 든 채로도 답할 수 있게, 질문 하나만 크게 보여 주고 답을 누르면 바로 다음 질문으로 넘어가요.
// 두 답을 다 하면 확인 카드 + "답 보내기". 실제 /done과 기록(events)은 건드리지 않아요. 토큰은 docs/design.md 4장만 써요.
import { useState } from "react";
import { Button, Card, Screen, ScreenHeader } from "@/components/ui";
import { Toast, useToast } from "@/components/toast";
import { NO_ANSWERS, QUESTIONS, type Answers } from "../done-sample";

export default function DoneDraftB() {
  const [answers, setAnswers] = useState<Answers>(NO_ANSWERS);
  const [qIndex, setQIndex] = useState(0); // 0, 1 = 질문 / 2 = 확인
  const [answered, setAnswered] = useState(false);
  const { toast, show } = useToast();

  function answer(value: boolean) {
    const q = QUESTIONS[qIndex];
    setAnswers((a) => ({ ...a, [q.key]: value }));
    setQIndex((i) => i + 1);
  }

  return (
    <Screen>
      <ScreenHeader title="수고했어요!" sub="차까지 잘 돌아왔어요." />

      {answered ? (
        <Card>
          <p className="text-[18px] font-bold">고마워요!</p>
          <p className="text-[16px]">답이 잘 전달됐어요. 다음 쇼핑 때도 이쪽이요와 함께해요.</p>
        </Card>
      ) : qIndex < QUESTIONS.length ? (
        // 질문 하나: 큰 카드 안에 질문 + 세로로 큰 답 버튼 2개
        <Card>
          <p className="text-[14px] text-sub">
            질문 {qIndex + 1} / {QUESTIONS.length}
          </p>
          <p className="text-[18px] font-bold">{QUESTIONS[qIndex].label}</p>
          <div className="grid gap-2">
            {[
              { value: true, label: "예" },
              { value: false, label: "아니오" },
            ].map((o) => (
              <Button key={o.label} kind="secondary" onSurface onClick={() => answer(o.value)}>
                {o.label}
              </Button>
            ))}
          </div>
          {qIndex > 0 && (
            <button type="button" onClick={() => setQIndex((i) => i - 1)} className="justify-self-start text-[14px] font-semibold text-sub">
              ← 앞 질문으로
            </button>
          )}
        </Card>
      ) : (
        // 확인: 두 답을 한 번 더 보여 주고 보내기
        <>
          <Card>
            <p className="text-[14px] text-sub">이렇게 답했어요</p>
            <ul className="grid gap-2">
              {QUESTIONS.map((q, i) => (
                <li key={q.key} className="flex items-center justify-between gap-4">
                  <span className="text-[16px]">{q.label}</span>
                  <button
                    type="button"
                    onClick={() => setQIndex(i)}
                    aria-label={`${q.label} 다시 답하기`}
                    className="shrink-0 rounded-badge bg-white px-3 py-1 text-[14px] font-semibold"
                  >
                    {answers[q.key] ? "예" : "아니오"} · 바꾸기
                  </button>
                </li>
              ))}
            </ul>
          </Card>
          <Button
            onClick={() => {
              setAnswered(true);
              show("success", "답이 잘 전달됐어요 (시안이라 기록은 남지 않아요)");
            }}
          >
            답 보내기
          </Button>
        </>
      )}

      <Button kind="secondary" onClick={() => show("success", "새 동선 짜기로 가요 (시안이라 넘어가지 않아요)")}>
        새 동선 짜기
      </Button>
      <Toast toast={toast} />
    </Screen>
  );
}
