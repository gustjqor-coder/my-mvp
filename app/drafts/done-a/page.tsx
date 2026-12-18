"use client";

// /done 시안 A — "오늘 쇼핑 기록 + 질문 한 화면" (/drafts/done-a)
// 끝까지 온 걸 숫자와 매장 목록으로 먼저 보여 주고(HabitKit), 그 아래에서 두 질문에 한 번에 답해요.
// 실제 /done과 기록(events)은 건드리지 않아요. 토큰은 docs/design.md 4장만 써요.
import { useEffect, useState } from "react";
import { Button, Card, Chip, Row, Screen, ScreenHeader, Section, StatusBadge } from "@/components/ui";
import { Toast, useToast } from "@/components/toast";
import { NO_ANSWERS, QUESTIONS, loadTrip, type Answers, type Trip } from "../done-sample";

export default function DoneDraftA() {
  const [trip, setTrip] = useState<Trip | null>(null);
  const [answers, setAnswers] = useState<Answers>(NO_ANSWERS);
  const [answered, setAnswered] = useState(false);
  const { toast, show } = useToast();

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- 브라우저 저장값은 화면이 뜬 뒤에만 읽을 수 있어요.
    setTrip(loadTrip());
  }, []);

  const ready = answers.foundCarQuickly !== null && answers.askedStaff !== null;
  const visited = trip?.stores.filter((s) => s.status === "visited").length ?? 0;

  return (
    <Screen>
      <ScreenHeader
        title="수고했어요!"
        sub={trip ? `${trip.parking} 내 차까지 돌아왔어요.${trip.sample ? " (저장된 기록이 없어 예시를 보여 줘요)" : ""}` : "불러오는 중…"}
      />

      {trip && (
        <>
          {/* 오늘 쇼핑 숫자: 카드 한 장에 두 칸 */}
          <div className="grid grid-cols-2 gap-4 rounded-card bg-surface p-6">
            <div>
              <p className="text-[14px] text-sub">들른 매장</p>
              <p className="mt-1">
                <span className="text-[28px] font-bold leading-none">{visited}</span>
                <span className="ml-1 text-[14px] text-sub">/ {trip.stores.length}곳</span>
              </p>
            </div>
            <div>
              <p className="text-[14px] text-sub">지나온 칸</p>
              <p className="mt-1">
                <span className="text-[28px] font-bold leading-none">{trip.passed}</span>
                <span className="ml-1 text-[14px] text-sub">/ {trip.total}칸</span>
              </p>
            </div>
          </div>

          <Section title="오늘 들른 곳">
            <ul className="grid gap-4">
              {trip.stores.map((s, i) => (
                <Row key={i} title={s.name} sub={s.place} end={<StatusBadge status={s.status} />} />
              ))}
            </ul>
          </Section>
        </>
      )}

      {answered ? (
        <Card>
          <p className="text-[18px] font-bold">고마워요!</p>
          <p className="text-[16px]">답이 잘 전달됐어요. 다음 쇼핑 때도 이쪽이요와 함께해요.</p>
        </Card>
      ) : (
        <Section title="두 가지만 알려 주세요">
          {QUESTIONS.map((q) => (
            <div key={q.key} className="grid gap-2">
              <p className="text-[16px] font-semibold">{q.label}</p>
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
            </div>
          ))}
          <div className="grid gap-2">
            <Button
              disabled={!ready}
              onClick={() => {
                setAnswered(true);
                show("success", "답이 잘 전달됐어요 (시안이라 기록은 남지 않아요)");
              }}
            >
              답 보내기
            </Button>
            {!ready && <p className="text-[14px] text-sub">두 질문에 모두 답하면 누를 수 있어요.</p>}
          </div>
        </Section>
      )}

      <Button kind="secondary" onClick={() => show("success", "새 동선 짜기로 가요 (시안이라 넘어가지 않아요)")}>
        새 동선 짜기
      </Button>
      <Toast toast={toast} />
    </Screen>
  );
}
