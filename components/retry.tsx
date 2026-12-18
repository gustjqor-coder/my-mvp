"use client";

// 서버에서 불러오기에 실패한 화면의 "다시 시도" 버튼: 서버 데이터를 새로 읽어요 (router.refresh)
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui";

export function RetryButton() {
  const router = useRouter();
  return (
    <Button kind="secondary" onSurface onClick={() => router.refresh()}>
      다시 시도
    </Button>
  );
}
