"use client";

// 아이폰 목업: 테두리 안에 실제 화면을 작게 넣고, 아래 1/3은 잘라 위 2/3만 보여요.
// 그림이라 화면 읽기 프로그램과 키보드는 건너뛰어요(aria-hidden + inert). 설명은 옆 글이 맡아요.
import { useEffect, useRef, useState, type ReactNode } from "react";

const SCREEN_W = 375; // 안에 그리는 화면의 원래 크기 (아이폰 기준)
const SCREEN_H = 812;
const BEZEL = 10; // 테두리 두께 (작게 줄인 뒤 크기)

export function PhoneMockup({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(240);

  // 들어갈 자리의 너비에 맞춰 화면 전체를 같은 비율로 줄여요.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setWidth(e.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const scale = (width - BEZEL * 2) / SCREEN_W;
  const fullH = SCREEN_H * scale + BEZEL * 2;

  return (
    <div ref={ref} className="mx-auto w-full max-w-[280px] select-none" aria-hidden inert data-phone-mockup>
      {/* 아래 1/3을 잘라요: 보이는 높이 = 전체의 2/3 */}
      <div className="overflow-hidden" style={{ height: (fullH * 2) / 3 }}>
        <div className="rounded-t-[44px] bg-ink" style={{ padding: BEZEL, paddingBottom: 0, height: fullH }}>
          <div className="relative w-full overflow-hidden rounded-t-[34px] bg-canvas" style={{ height: SCREEN_H * scale }}>
            <div className="absolute top-0 left-0 origin-top-left" style={{ width: SCREEN_W, height: SCREEN_H, transform: `scale(${scale})` }}>
              {children}
            </div>
            {/* 화면 위 카메라 자리 */}
            <span className="absolute top-2 left-1/2 h-[22px] w-[30%] -translate-x-1/2 rounded-full bg-ink" />
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * 목업 움직임: 단계마다 머무는 시간(ms)을 받아 단계 번호를 돌려요.
 * 화면에 보일 때만 돌고, "동작 줄이기" 설정이면 staticStep 한 장에 멈춰요.
 */
export function useMockupLoop(durations: number[], staticStep: number) {
  const ref = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  const [visible, setVisible] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (reduced || !visible) return;
    const t = setTimeout(() => setStep((s) => (s + 1) % durations.length), durations[step]);
    return () => clearTimeout(t);
  }, [step, visible, reduced, durations]);

  return { ref, step: reduced ? staticStep : step, reduced };
}

/** 누르는 자리 표시: 손가락이 닿은 듯한 동그라미 (0.3초) */
export function Tap({ on }: { on: boolean }) {
  if (!on) return null;
  return (
    <span className="pointer-events-none absolute inset-0 flex items-center justify-center">
      <span className="h-14 w-14 animate-[mockup-tap_300ms_ease-out_forwards] rounded-full border-4 border-ink/40 bg-ink/15" />
    </span>
  );
}
