import type { Metadata } from "next";
import type { ReactNode } from "react";
import { ButtonLink } from "@/components/ui";
import { ParkingMockup, PlanMockup, WalkMockup } from "./landing-mockups";
import { ResumeLine } from "./landing-resume";

// 랜딩 (/): 처음 들어오는 사람에게 무엇을 하는 서비스인지 보여 주고 /plan으로 보내요. (2026-12-19)
// 기능 순서는 docs/slices.md 핵심 흐름(S3 → S4 → S5·S7) 그대로예요.

const TITLE = "이쪽이요 · 코엑스몰 동선 짜기";
const DESCRIPTION = "들를 매장만 고르면, 주차한 곳의 엘리베이터부터 내 차까지 들를 순서를 정해 드려요. 가입 없이 바로 써요.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/intro" },
  openGraph: { url: "/intro", title: TITLE, description: DESCRIPTION, type: "website", locale: "ko_KR", siteName: "이쪽이요" },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
};

const FEATURES: { who: string; title: string; lines: [string, string]; mockup: ReactNode }[] = [
  {
    who: "몰에 가기 전 · 방문객",
    title: "들를 매장만 골라 두세요",
    lines: ["매장 이름으로 찾아 8곳까지 골라요.", "엘리베이터만 탈지도 미리 정해요."],
    mockup: <PlanMockup />,
  },
  {
    who: "주차한 뒤 · 방문객",
    title: "주차 구역을 누르면 순서가 나와요",
    lines: ["기둥에 적힌 P3 같은 글자를 눌러요.", "엘리베이터부터 내 차까지 정해 드려요."],
    mockup: <ParkingMockup />,
  },
  {
    who: "몰 안에서 · 방문객",
    title: "순서대로 들르고 차로 돌아가요",
    lines: ["들른 곳을 누르면 다음 갈 곳이 보여요.", "마지막 칸은 내 차라 헤매지 않아요."],
    mockup: <WalkMockup />,
  },
];

export default function Landing() {
  return (
    <main className="w-full pb-20">
      {/* 첫 화면: 서비스 이름 → 누구를 위한 건지 → 무슨 서비스인지 → 시작하기 */}
      <header className="bg-ink text-white">
        <div className="mx-auto grid max-w-5xl gap-4 px-6 pt-14 pb-12 sm:pt-20 sm:pb-16">
          <h1 className="flex items-center gap-3 text-[30px] font-extrabold leading-[1.15] tracking-[-0.03em]">
            <AppMark />
            이쪽이요
          </h1>
          <p className="text-[18px] font-extrabold text-secondary">코엑스몰에서 여러 매장을 들르는 분께</p>
          <p className="max-w-xl break-keep text-[16px] leading-[1.5] text-white/70">
            들를 매장만 고르면, 주차한 곳의 엘리베이터부터 내 차까지 들를 순서를 정해 드려요.
          </p>
          <div className="mt-4 grid gap-2 sm:w-[320px]">
            <ButtonLink href="/plan">시작하기</ButtonLink>
            <p className="break-keep text-[14px] text-white/70">가입 없이 바로 써요. 고른 매장은 이 휴대폰에만 저장돼요.</p>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-5xl gap-10 px-6 pt-10">
        <ResumeLine />

        {/* 핵심 기능 3개: PC는 글 왼쪽 · 목업 오른쪽, 휴대폰은 위아래 */}
        {FEATURES.map((f, i) => (
          <section
            key={f.title}
            aria-labelledby={`feature-${i + 1}`}
            className="grid items-center gap-8 overflow-hidden rounded-card bg-surface px-6 pt-8 md:grid-cols-2 md:gap-10 md:px-12 md:pt-12"
            data-feature={i + 1}
          >
            <div className="grid content-center gap-4 md:pb-12">
              <p className="flex items-center gap-3">
                <span className="text-[28px] font-extrabold leading-none tabular-nums">{i + 1}</span>
                <span className="rounded-badge border border-line px-3 py-1 text-[12px] font-bold">{f.who}</span>
              </p>
              <h2 id={`feature-${i + 1}`} className="break-keep text-[18px] font-extrabold">
                {f.title}
              </h2>
              <p className="text-[16px] leading-[1.6] text-sub">
                {/* 문장마다 한 줄. 좁은 화면에서는 문장 안에서만 줄이 바뀌어요 */}
                <span className="block break-keep">{f.lines[0]}</span>
                <span className="block break-keep">{f.lines[1]}</span>
              </p>
            </div>
            {/* 목업은 카드 아래 끝에 붙여서, 잘린 아랫부분이 카드 밖으로 이어지는 것처럼 보여요 */}
            <div className="min-w-0 self-end">{f.mockup}</div>
          </section>
        ))}

        {/* 맨 아래: 시작하기 한 번 더 */}
        <section aria-labelledby="start-again" className="grid gap-4 rounded-card bg-surface p-6 md:grid-cols-[1fr_320px] md:items-center md:p-12">
          <div className="grid gap-2">
            <h2 id="start-again" className="text-[18px] font-extrabold">
              오늘 들를 매장부터 골라 볼까요?
            </h2>
            <p className="break-keep text-[16px] text-sub">1분이면 순서를 받아요. 로그인은 필요 없어요.</p>
          </div>
          <ButtonLink href="/plan">시작하기</ButtonLink>
        </section>

        <p className="text-[12px] text-sub">정보는 스타필드 코엑스몰 기준이에요. 현장 안내판이 우선이에요.</p>
      </div>
    </main>
  );
}

/** 앱 표지: `secondary` 칸 안 위치 표시 (장식이라 읽지 않아요) */
function AppMark() {
  return (
    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-floor bg-secondary" aria-hidden>
      <svg viewBox="0 0 24 24" className="h-6 w-6">
        <path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7Z" className="fill-ink" />
        <circle cx="12" cy="9" r="2.6" className="fill-secondary" />
      </svg>
    </span>
  );
}
