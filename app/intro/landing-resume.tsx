"use client";

// 랜딩에서 다니던 동선이 있는 사람에게만 보이는 한 줄 (처음 온 사람에게는 안 보여요)
import { useEffect, useState } from "react";
import Link from "next/link";
import { loadProgress, type Progress } from "@/lib/home-progress";

export function ResumeLine() {
  const [progress, setProgress] = useState<Progress | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- 브라우저 저장값은 화면이 뜬 뒤에만 읽을 수 있어요.
    setProgress(loadProgress());
  }, []);

  if (!progress) return null;
  return (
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
  );
}
