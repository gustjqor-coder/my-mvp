"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { getDeviceId } from "@/lib/device";
import { Button, ButtonLink, Card, Loading, ScreenHeader } from "@/components/ui";
import { Toast, useToast } from "@/components/toast";
import { clearProgress, loadDone, saveDone } from "@/lib/progress-storage";

type Answer = boolean | null;

const QUESTIONS = [
  { key: "foundCarQuickly", label: "차를 바로 찾았나요?" },
  { key: "askedStaff", label: "직원에게 길을 물었나요?" },
] as const;

export function DoneView() {
  const router = useRouter();
  const [loaded, setLoaded] = useState(false);
  const [answered, setAnswered] = useState(false);
  const [arrived, setArrived] = useState(false); // "차에 도착했어요"를 누르면 완주 기록(done.v1)이 생겨요
  const [answers, setAnswers] = useState<{ foundCarQuickly: Answer; askedStaff: Answer }>({
    foundCarQuickly: null,
    askedStaff: null,
  });
  const [sending, setSending] = useState(false);
  const [qIndex, setQIndex] = useState(0); // 0, 1 = 질문 하나씩 / 2 = 확인 (2026-12-18 시안 B)
  const { toast, show } = useToast();

  // 새로고침해도 "답함" 상태를 그대로 보여 줘요.
  useEffect(() => {
    const done = loadDone();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- 브라우저 저장값은 화면이 뜬 뒤에만 읽을 수 있어요.
    setArrived(done !== null);
    setAnswered(done?.answered === true);
    setLoaded(true);
  }, []);

  async function submit() {
    if (answers.foundCarQuickly === null || answers.askedStaff === null || sending) return;
    setSending(true);
    try {
      const res = await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          deviceId: getDeviceId(),
          kind: "survey_answered",
          foundCarQuickly: answers.foundCarQuickly,
          askedStaff: answers.askedStaff,
        }),
      });
      if (!res.ok) throw new Error();
      saveDone({ answered: true });
      setAnswered(true);
      show("success", "답이 잘 전달됐어요");
    } catch {
      show("error", "답을 보내지 못했어요. 잠시 뒤 다시 눌러 주세요");
    } finally {
      setSending(false);
    }
  }

  function startOver() {
    clearProgress();
    router.push("/plan");
  }

  function answer(value: boolean) {
    const q = QUESTIONS[qIndex];
    setAnswers((a) => ({ ...a, [q.key]: value }));
    setQIndex((i) => i + 1);
  }

  const header = <ScreenHeader title="수고했어요!" sub="차까지 잘 돌아왔어요. 짧은 질문 2개에 답해 주세요." />;

  if (!loaded)
    return (
      <>
        {header}
        <Loading />
      </>
    );

  // 차에 도착하기 전에 주소로 바로 들어오면 질문 대신 동선으로 돌려보내요 (완주 없이 답이 쌓이지 않게).
  if (!arrived)
    return (
      <>
        <ScreenHeader title="아직 차에 도착하기 전이에요" sub="동선 마지막 칸에서 ‘차에 도착했어요’를 누르면 이 화면이 열려요." />
        <Card data-done-state="not-arrived">
          <p className="text-[16px]">들를 순서로 돌아가 이어서 돌아 주세요.</p>
          <ButtonLink href="/route" kind="secondary" onSurface>
            들를 순서 보기
          </ButtonLink>
        </Card>
      </>
    );

  const ready = answers.foundCarQuickly !== null && answers.askedStaff !== null;

  return (
    <>
    {header}
    <div className="grid gap-10" data-done-state={answered ? "answered" : "before"}>
      {answered ? (
        <Card>
          <p className="text-[18px] font-extrabold">고마워요!</p>
          <p className="text-[16px]">답이 잘 전달됐어요. 다음 쇼핑 때도 이쪽이요와 함께해요.</p>
        </Card>
      ) : qIndex < QUESTIONS.length ? (
        // 질문 하나만 크게: 답을 누르면 바로 다음 질문으로
        <Card>
          <p className="text-[14px] text-sub" data-question-index={qIndex}>
            질문 {qIndex + 1} / {QUESTIONS.length}
          </p>
          <p className="text-[18px] font-extrabold">{QUESTIONS[qIndex].label}</p>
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
        // 확인: 두 답을 다시 보여 주고 보내기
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
                    className="shrink-0 rounded-badge border border-line px-3 py-1 text-[14px] font-semibold"
                  >
                    {answers[q.key] ? "예" : "아니오"} · 바꾸기
                  </button>
                </li>
              ))}
            </ul>
          </Card>
          <Button onClick={submit} disabled={!ready || sending}>
            {sending ? "보내는 중…" : "답 보내기"}
          </Button>
        </>
      )}

      {/* "다음에도 쓰려면 로그인하세요" 링크는 S1(로그인)을 만든 뒤에 보여 줘요. */}

      <Button kind="secondary" onClick={startOver}>
        새 동선 짜기
      </Button>

      <Toast toast={toast} />
    </div>
    </>
  );
}
