"use client";

// 첫 화면 — "이렇게 써요" 3단계 + 시작 버튼 (2026-12-18 시안 A, /drafts/home-a)
// 다니던 동선이 있으면 맨 위에 한 줄로 "이어서 보기"를 알려 줘요.
import { useEffect, useState } from "react";
import Link from "next/link";
import { ButtonLink, Row, ScreenHeader, Section } from "@/components/ui";
import { loadProgress, type Progress } from "@/lib/home-progress";

const HOW = [
  { title: "들를 매장 고르기", sub: "매장 이름으로 찾아 최대 8곳" },
  { title: "주차한 구역 누르기", sub: "기둥에 적힌 P3 같은 글자 그대로" },
  { title: "순서대로 돌고 차로", sub: "엘리베이터부터 내 차까지 한 칸씩" },
];

export function HomeView() {
  const [progress, setProgress] = useState<Progress | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- 브라우저 저장값은 화면이 뜬 뒤에만 읽을 수 있어요.
    setProgress(loadProgress());
  }, []);

  return (
    <>
      {progress && (
        <div data-resume className="flex items-center justify-between gap-4 rounded-card bg-surface px-6 py-4">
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
    </>
  );
}
