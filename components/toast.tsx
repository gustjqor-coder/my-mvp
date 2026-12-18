"use client";

// 결과 알림: 화면 아래 토스트, 3초 뒤 사라져요 (docs/design.md Q9)
import { useCallback, useEffect, useRef, useState } from "react";

type ToastState = { tone: "success" | "error"; message: string; id: number } | null;

export function useToast() {
  const [toast, setToast] = useState<ToastState>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const show = useCallback((tone: "success" | "error", message: string) => {
    if (timer.current) clearTimeout(timer.current);
    setToast({ tone, message, id: Date.now() });
    timer.current = setTimeout(() => setToast(null), 3000);
  }, []);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  return { toast, show };
}

export function Toast({ toast }: { toast: ToastState }) {
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-6 z-50 mx-auto w-full max-w-md px-6">
      {toast && (
        <div
          key={toast.id}
          role="status"
          data-toast={toast.tone}
          className="flex items-center gap-2 rounded-button bg-ink px-4 py-3 text-[14px] font-semibold text-white"
        >
          <span
            aria-hidden
            className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[12px] text-white ${
              toast.tone === "success" ? "bg-success" : "bg-error"
            }`}
          >
            {toast.tone === "success" ? "✓" : "!"}
          </span>
          {toast.message}
        </div>
      )}
    </div>
  );
}
