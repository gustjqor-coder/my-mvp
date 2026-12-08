"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { getDeviceId } from "@/lib/device";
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
  const [error, setError] = useState(false);

  // 새로고침해도 "답함" 상태를 그대로 보여 줘요.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- 브라우저 저장값은 화면이 뜬 뒤에만 읽을 수 있어요.
    setAnswered(loadDone()?.answered === true);
    setLoaded(true);
  }, []);

  async function submit() {
    if (answers.foundCarQuickly === null || answers.askedStaff === null || sending) return;
    setSending(true);
    setError(false);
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
    } catch {
      setError(true);
    } finally {
      setSending(false);
    }
  }

  function startOver() {
    clearProgress();
    router.push("/plan");
  }

  if (!loaded) return <p className="text-sm text-gray-500">불러오는 중…</p>;

  const ready = answers.foundCarQuickly !== null && answers.askedStaff !== null;

  return (
    <div className="space-y-6" data-done-state={answered ? "answered" : "before"}>
      {answered ? (
        <p className="rounded border px-3 py-4 text-center">고마워요! 답이 잘 전달됐어요.</p>
      ) : (
        <section className="space-y-4">
          {QUESTIONS.map((q) => (
            <fieldset key={q.key}>
              <legend className="mb-1 text-sm font-semibold">{q.label}</legend>
              <div className="flex gap-2">
                {[
                  { value: true, label: "예" },
                  { value: false, label: "아니오" },
                ].map((o) => (
                  <label key={o.label} className="inline-flex items-center gap-1 rounded border px-3 py-2 text-sm">
                    <input
                      type="radio"
                      name={q.key}
                      checked={answers[q.key] === o.value}
                      onChange={() => setAnswers((a) => ({ ...a, [q.key]: o.value }))}
                    />
                    {o.label}
                  </label>
                ))}
              </div>
            </fieldset>
          ))}
          <button
            type="button"
            onClick={submit}
            disabled={!ready || sending}
            className="block w-full rounded bg-black px-4 py-3 text-white disabled:opacity-40"
          >
            {sending ? "보내는 중…" : "답 보내기"}
          </button>
          {error && <p className="text-sm text-red-600">답을 보내지 못했어요. 잠시 뒤 다시 눌러 주세요.</p>}
        </section>
      )}

      {/* "다음에도 쓰려면 로그인하세요" 링크는 S1(로그인)을 만든 뒤에 보여 줘요. */}

      <button type="button" onClick={startOver} className="block w-full rounded border px-4 py-3">
        새 동선 짜기
      </button>
    </div>
  );
}
