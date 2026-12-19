"use client";

// 첫 화면 — "이렇게 써요" 3단계 + 시작 버튼 (2026-12-18 시안 A, /drafts/home-a · 2026-12-19 스타일 B)
// 다니던 동선이 있으면 띠 바로 아래 한 줄로 "이어서 보기"를 알려 줘요.
import { useEffect, useState } from "react";
import Link from "next/link";
import { ButtonLink, Row, ScreenHeader, Section } from "@/components/ui";
import { loadProgress, type Progress } from "@/lib/home-progress";
import Image from "next/image";
import library from "@/public/photos/starfield-library.jpg";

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
      <ScreenHeader
        eyebrow="이쪽이요"
        title={"들를 곳만 고르면\n순서는 저희가"}
        sub="주차한 곳의 엘리베이터부터 내 차까지 한 칸씩 안내해요. 가입 없이 바로 써요."
      />

      {/* 안내하는 몰 표지: 사진 위에 몰 이름을 제목처럼 (2026-12-19) */}
      <figure className="grid gap-2" data-mall-hero>
        <div className="relative overflow-hidden rounded-card bg-ink" style={{ aspectRatio: "4/3" }}>
          <Image
            src={library}
            alt="스타필드 코엑스몰 별마당도서관의 높은 책장과 통로"
            fill
            sizes="(max-width: 480px) 100vw, 432px"
            className="object-cover"
            priority
          />
          {/* 아래쪽을 어둡게 해서 흰 글자가 잘 읽히게 */}
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-transparent" aria-hidden />
          <div className="absolute inset-x-0 bottom-0 grid gap-2 p-5 text-white">
            <span className="w-fit rounded-badge bg-secondary px-3 py-1 text-[12px] font-bold text-ink">지금 안내하는 몰</span>
            <h2 className="text-[26px] font-extrabold leading-[1.15] tracking-[-0.03em]">스타필드 코엑스몰</h2>
            <p className="text-[14px] text-white/85">서울 강남구 삼성동 · 1F · B1 · B2 매장과 주차장</p>
          </div>
        </div>
        <figcaption className="text-[12px] text-sub">사진: 별마당도서관 · chsyang (퍼블릭 도메인)</figcaption>
      </figure>

      {progress && (
        <div data-resume className="flex items-center justify-between gap-4 rounded-card bg-surface p-4">
          <span className="min-w-0">
            <span className="block text-[16px] font-semibold">다니던 동선이 있어요</span>
            <span className="block text-[14px] text-sub">
              {progress.passed} / {progress.total}칸 · 지금 {progress.nowTitle}
            </span>
          </span>
          <Link href="/route" className="shrink-0 rounded-badge border border-line px-3 py-2 text-[14px] font-semibold">
            이어서 보기
          </Link>
        </div>
      )}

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
