"use client";

// 첫 화면 시안 B — "상황에 따라 바뀌는 첫 화면" (/drafts/home-b)
// 진행 중인 동선이 있으면 그게 화면의 주인공(이어서 다니기)이 되고, 없으면 약속 두 가지를 숫자로 크게 보여 줘요(지킬 것 ①, D5).
// 실제 첫 화면은 건드리지 않아요. 토큰은 docs/design.md 4장만 써요.
import { useEffect, useState } from "react";
import { ButtonLink, Card, Screen, ScreenHeader, Stat } from "@/components/ui";
import { loadProgress, type Progress } from "../home-sample";

export default function HomeDraftB() {
  const [progress, setProgress] = useState<Progress | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- 브라우저 저장값은 화면이 뜬 뒤에만 읽을 수 있어요.
    setProgress(loadProgress());
    setLoaded(true);
  }, []);

  if (!loaded) return <Screen><ScreenHeader title="이쪽이요" sub="불러오는 중…" /></Screen>;

  // 다니던 동선이 있을 때: 이어서 다니기가 핵심 버튼
  if (progress) {
    return (
      <Screen>
        <ScreenHeader title="다시 왔어요" sub="다니던 동선을 이어서 볼 수 있어요." />
        <Card>
          <p className="text-[14px] text-sub">지나온 칸</p>
          <p>
            <span className="text-[28px] font-bold leading-none">{progress.passed}</span>
            <span className="ml-1 text-[14px] text-sub">/ {progress.total}칸</span>
          </p>
          <div>
            <p className="text-[14px] text-sub">지금 가야 할 곳</p>
            <p className="text-[18px] font-bold">{progress.nowTitle}</p>
            <p className="text-[14px] text-sub">{progress.nowPlace}</p>
          </div>
        </Card>
        <div className="grid gap-4">
          <ButtonLink href="/route">이어서 다니기</ButtonLink>
          <ButtonLink href="/plan" kind="secondary">
            새 동선 짜기
          </ButtonLink>
        </div>
      </Screen>
    );
  }

  // 처음 온 사람: 약속 두 가지를 숫자로
  return (
    <Screen>
      <ScreenHeader title="이쪽이요" sub="들를 매장만 고르면, 엘리베이터부터 내 차까지 순서를 알려 드려요." />
      <div className="grid grid-cols-2 gap-4">
        <Stat caption="고를 수 있는 매장" value={8} unit="곳까지" />
        <Stat caption="순서 받기까지" value={1} unit="분 안에" />
      </div>
      <p className="text-[14px] text-sub">가입도 앱 설치도 없어요. 고른 매장은 이 휴대폰에만 남아요.</p>
      <ButtonLink href="/plan">동선 짜기 시작</ButtonLink>
    </Screen>
  );
}
