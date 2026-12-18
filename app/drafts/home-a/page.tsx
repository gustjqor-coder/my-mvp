"use client";

// 첫 화면 시안 A — "어떻게 쓰는지 3단계로 보여 주기" (/drafts/home-a)
// 처음 온 사람이 무엇을 하게 되는지 순서 표 모양(→ /route와 같은 말투)으로 미리 보여 주고, 버튼 하나로 시작해요.
// 진행 중인 동선이 있으면 맨 위에 한 줄로 "이어서 보기"를 알려 줘요. 실제 첫 화면은 건드리지 않아요.
import { useEffect, useState } from "react";
import Link from "next/link";
import { ButtonLink, Row, Screen, ScreenHeader, Section } from "@/components/ui";
import { loadProgress, type Progress } from "../home-sample";

const HOW = [
  { title: "들를 매장 고르기", sub: "매장 이름으로 찾아 최대 8곳" },
  { title: "주차한 구역 누르기", sub: "기둥에 적힌 P3 같은 글자 그대로" },
  { title: "순서대로 돌고 차로", sub: "엘리베이터부터 내 차까지 한 칸씩" },
];

export default function HomeDraftA() {
  const [progress, setProgress] = useState<Progress | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- 브라우저 저장값은 화면이 뜬 뒤에만 읽을 수 있어요.
    setProgress(loadProgress());
  }, []);

  return (
    <Screen>
      {progress && (
        <div className="flex items-center justify-between gap-4 rounded-card bg-surface px-6 py-4">
          <span className="min-w-0">
            <span className="block text-[16px] font-semibold">다니던 동선이 있어요</span>
            <span className="block text-[14px] text-sub">
              {progress.passed} / {progress.total}칸 · 지금 {progress.nowTitle}
            </span>
          </span>
          <Link href="/route" className="shrink-0 rounded-badge bg-white px-3 py-2 text-[14px] font-semibold">
            이어서 보기
          </Link>
        </div>
      )}

      <ScreenHeader title="이쪽이요" sub="쇼핑몰 동선 짜기 · 가입 없이 바로 써요" />

      <Section title="이렇게 써요">
        <ol className="grid gap-4">
          {HOW.map((h, i) => (
            <Row key={i} index={i + 1} title={h.title} sub={h.sub} />
          ))}
        </ol>
      </Section>

      <ButtonLink href="/plan">동선 짜기 시작</ButtonLink>
    </Screen>
  );
}
