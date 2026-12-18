"use client";

// 예상 못 한 오류가 났을 때 (Next.js error.js). 기본 화면 대신 앱 디자인으로 보여 줘요.
// 오류 상태 규칙: 카드 한 장에 한 문장 + 다음 행동 하나 (docs/design.md 6장)
import { useEffect } from "react";
import { Button, Card, ScreenHeader } from "@/components/ui";

export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="mx-auto grid w-full max-w-md content-start gap-10 px-6 pt-10 pb-28">
      <ScreenHeader title="문제가 생겼어요" sub="잠깐 화면을 불러오지 못했어요. 고른 매장과 진행 상황은 이 휴대폰에 그대로 있어요." />
      <Card data-state="error">
        <p className="text-[16px]">다시 불러와 볼게요.</p>
        <Button kind="secondary" onSurface onClick={() => retry()}>
          다시 시도
        </Button>
      </Card>
    </main>
  );
}
