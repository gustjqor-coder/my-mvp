"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { getDeviceId } from "@/lib/device";
import { Button, Card, Chip, Section } from "@/components/ui";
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
  const [answers, setAnswers] = useState<{ foundCarQuickly: Answer; askedStaff: Answer }>({
    foundCarQuickly: null,
    askedStaff: null,
  });
  const [sending, setSending] = useState(false);
  const { toast, show } = useToast();

  // 새로고침해도 "답함" 상태를 그대로 보여 줘요.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- 브라우저 저장값은 화면이 뜬 뒤에만 읽을 수 있어요.
    setAnswered(loadDone()?.answered === true);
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

  if (!loaded) return <p className="text-[14px] text-sub">불러오는 중…</p>;

  const ready = answers.foundCarQuickly !== null && answers.askedStaff !== null;

  return (
    <div className="grid gap-10" data-done-state={answered ? "answered" : "before"}>
      {answered ? (
        <Card>
          <p className="text-[18px] font-bold">고마워요!</p>
          <p className="text-[16px]">답이 잘 전달됐어요. 다음 쇼핑 때도 이쪽이요와 함께해요.</p>
        </Card>
      ) : (
        <>
          {QUESTIONS.map((q) => (
            <Section key={q.key} title={<span className="text-[16px] font-semibold text-ink">{q.label}</span>}>
              <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label={q.label}>
                {[
                  { value: true, label: "예" },
                  { value: false, label: "아니오" },
                ].map((o) => (
                  <Chip
                    key={o.label}
                    role="radio"
                    aria-checked={answers[q.key] === o.value}
                    selected={answers[q.key] === o.value}
                    onClick={() => setAnswers((a) => ({ ...a, [q.key]: o.value }))}
                  >
                    {o.label}
                  </Chip>
                ))}
              </div>
            </Section>
          ))}
          <div className="grid gap-2">
            <Button onClick={submit} disabled={!ready || sending}>
              {sending ? "보내는 중…" : "답 보내기"}
            </Button>
            {!ready && <p className="text-[14px] text-sub">두 질문에 모두 답하면 누를 수 있어요.</p>}
          </div>
        </>
      )}

      {/* "다음에도 쓰려면 로그인하세요" 링크는 S1(로그인)을 만든 뒤에 보여 줘요. */}

      <Button kind="secondary" onClick={startOver}>
        새 동선 짜기
      </Button>

      <Toast toast={toast} />
    </div>
  );
}
