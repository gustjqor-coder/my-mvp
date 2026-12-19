"use client";

// 랜딩 기능 목업 3개: 실제 화면(/plan, /route, /done)을 같은 부품으로 작게 그리고,
// 누르기 → 화면 바뀜 → 결과 순서로 4~6초마다 반복해요. 한 동작은 0.3초 안팎.
import type { ReactNode } from "react";
import { Chip, FloorTitle, Row, StatusBadge } from "@/components/ui";
import { StoreLogo } from "@/components/store-logo";
import { PhoneMockup, Tap, useMockupLoop } from "@/components/phone-mockup";

const FADE = "transition-opacity duration-300 motion-reduce:transition-none";
/** 아래 1/3은 잘려 안 보여요. 아래 고정 막대는 잘리는 선 바로 위에 붙여요 */
const BAR_BOTTOM = { bottom: 812 / 3 };

/** 목업 안 화면 위 띠 (실제 ScreenHeader와 같은 모양. 제목은 h1이 아니라 글자로만) */
function Band({ title, sub }: { title: string; sub?: string }) {
  return (
    <div className="grid gap-3 bg-ink px-6 pt-14 pb-8 text-white">
      <p className="whitespace-pre-line text-[30px] font-extrabold leading-[1.15] tracking-[-0.03em]">{title}</p>
      {sub && <p className="text-[14px] leading-[1.5] text-white/70">{sub}</p>}
    </div>
  );
}

/** 두 화면을 겹쳐 두고 0.3초 동안 바꿔 보여요 */
function Swap({ show, first, second }: { show: "first" | "second"; first: ReactNode; second: ReactNode }) {
  return (
    <div className="relative h-full">
      <div className={`absolute inset-0 ${FADE} ${show === "first" ? "opacity-100" : "opacity-0"}`}>{first}</div>
      <div className={`absolute inset-0 ${FADE} ${show === "second" ? "opacity-100" : "opacity-0"}`}>{second}</div>
    </div>
  );
}

/** 작은 고르기 버튼 (실제 SmallButton 모양) */
function Pick({ picked, tap }: { picked: boolean; tap: boolean }) {
  return (
    <span className="relative shrink-0 rounded-button border border-line px-4 py-2 text-[14px] font-semibold">
      {picked ? "✓ 고름" : "고르기"}
      <Tap on={tap} />
    </span>
  );
}

/** 주 버튼 / 잉크 버튼 모양 (목업 안이라 누를 수 없는 span) */
function FakeButton({ kind, children, tap, disabled }: { kind: "primary" | "dark" | "secondary"; children: ReactNode; tap?: boolean; disabled?: boolean }) {
  const look = kind === "primary" ? "bg-primary text-ink font-bold" : kind === "dark" ? "bg-ink text-white font-bold" : "bg-surface text-ink font-semibold";
  return (
    <span className={`relative flex h-[56px] items-center justify-center gap-2 rounded-button px-6 text-[16px] ${look} ${disabled ? "opacity-40" : ""} transition-opacity duration-300`}>
      {children}
      <Tap on={!!tap} />
    </span>
  );
}

// ─────────────────────────────────────────────
// 1. 들를 매장 고르기 (/plan, S3)
// 0 처음 → 1 자라 누르기 → 2 자라 고름 → 3 올리브영 누르기 → 4 두 곳 고름 → 5 다음 누르기 → 6 이동 수단 화면
const PLAN_STEPS = [900, 300, 800, 300, 900, 300, 1500]; // 5.0초

const PLAN_STORES = [
  { name: "자라", sub: "B1 G구역" },
  { name: "올리브영", sub: "B1 K구역" },
  { name: "유니클로", sub: "B1 L구역" },
  { name: "나이키", sub: "B1 G구역" },
];

export function PlanMockup() {
  const { ref, step } = useMockupLoop(PLAN_STEPS, 4);
  const picked = step >= 4 ? ["자라", "올리브영"] : step >= 2 ? ["자라"] : [];
  return (
    <div ref={ref}>
      <PhoneMockup>
        <Swap
          show={step === 6 ? "second" : "first"}
          first={
            <div className="grid gap-6">
              <Band title="어디를 들르나요?" sub="1 / 2단계 · 매장 이름으로 찾아 골라 주세요." />
              <div className="grid gap-4 px-6">
                <div className="flex min-h-[56px] flex-wrap gap-2">
                  {picked.map((n) => (
                    <Chip key={n} selected>
                      {n}
                    </Chip>
                  ))}
                </div>
                <ul className="grid gap-2">
                  {PLAN_STORES.map((s, i) => (
                    <Row
                      key={s.name}
                      lead={<StoreLogo name={s.name} />}
                      title={s.name}
                      sub={s.sub}
                      end={<Pick picked={picked.includes(s.name)} tap={(i === 0 && step === 1) || (i === 1 && step === 3)} />}
                    />
                  ))}
                </ul>
              </div>
              <div className="absolute inset-x-0 bg-canvas px-6 py-4" style={BAR_BOTTOM}>
                <FakeButton kind="primary" disabled={picked.length === 0} tap={step === 5}>
                  {picked.length > 0 ? `다음 · ${picked.length}곳 골랐어요` : "다음"}
                </FakeButton>
              </div>
            </div>
          }
          second={
            <div className="grid gap-6">
              <Band title={"층을 옮길 때\n무엇을 탈까요?"} sub="2 / 2단계" />
              <div className="grid gap-4 px-6">
                {[
                  { t: "에스컬레이터도 괜찮아요", d: "가까운 쪽으로 타요. 에스컬레이터는 한 층씩 옮겨요.", on: true },
                  { t: "엘리베이터만", d: "유모차·휠체어·큰 짐이 있을 때 골라요.", on: false },
                ].map((m) => (
                  <Chip key={m.t} selected={m.on} className="!items-start !justify-start !rounded-card !px-6 !py-4 text-left">
                    <span className="grid gap-1">
                      <span>{m.t}</span>
                      <span className="text-[14px] font-normal">{m.d}</span>
                    </span>
                  </Chip>
                ))}
                <div className="rounded-card bg-surface p-6">
                  <p className="text-[14px] text-sub">고른 매장 2곳</p>
                  <p className="text-[16px]">자라 · 올리브영</p>
                </div>
              </div>
            </div>
          }
        />
      </PhoneMockup>
    </div>
  );
}

// ─────────────────────────────────────────────
// 2. 주차 구역 누르고 순서 받기 (/route, S4)
// 0 처음 → 1 P3 누르기 → 2 P3 고름 → 3 순서 받기 누르기 → 4 들를 순서 화면
const ROUTE_STEPS = [900, 300, 900, 300, 2200]; // 4.6초

export function ParkingMockup() {
  const { ref, step } = useMockupLoop(ROUTE_STEPS, 4);
  const chosen = step >= 2;
  return (
    <div ref={ref}>
      <PhoneMockup>
        <Swap
          show={step === 4 ? "second" : "first"}
          first={
            <div className="grid gap-6">
              <Band title="어디에 주차했나요?" />
              <div className="grid gap-4 px-6">
                <FloorTitle floor="B3" label="주차장" />
                <div className="grid grid-cols-2 gap-2">
                  {["P1", "P2", "P3", "P4"].map((p) => {
                    const on = chosen && p === "P3";
                    return (
                      <span key={p} className={`relative grid gap-1 rounded-card p-6 transition-colors duration-300 ${on ? "bg-secondary" : "bg-surface"}`}>
                        <span className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-[28px] font-extrabold leading-none">{p}</span>
                          {on && <span className="rounded-badge border border-ink px-3 py-1 text-[14px] font-semibold">✓ 여기</span>}
                        </span>
                        <span className={`text-[14px] ${on ? "text-ink" : "text-sub"}`}>B3 {p}구역</span>
                        <Tap on={p === "P3" && step === 1} />
                      </span>
                    );
                  })}
                </div>
                <FakeButton kind="primary" disabled={!chosen} tap={step === 3}>
                  순서 받기
                </FakeButton>
              </div>
            </div>
          }
          second={
            <div className="grid gap-6">
              <Band title="들를 순서" />
              <ol className="grid gap-2 px-6">
                <Row index={1} title="2번 엘리베이터 타고 B1로" sub="B3 P3구역" highlight end={<StatusBadge status="current" />} />
                <Row index={2} lead={<StoreLogo name="자라" size={32} />} title="자라" sub="B1 G구역" end={<StatusBadge status="todo" />} />
                <Row index={3} lead={<StoreLogo name="올리브영" size={32} />} title="올리브영" sub="B1 K구역" end={<StatusBadge status="todo" />} />
                <Row index={4} title="2번 엘리베이터 타고 B3로" sub="B1 H구역" end={<StatusBadge status="todo" />} />
                <Row index={5} title="내 차" sub="B3 P3구역" end={<StatusBadge status="todo" />} />
              </ol>
            </div>
          }
        />
      </PhoneMockup>
    </div>
  );
}

// ─────────────────────────────────────────────
// 3. 순서대로 들르고 차로 (/route 진행 → /done, S5·S7)
// (엘리베이터 칸은 지나온 뒤) 0 지금 자라 → 1 들렀어요 누르기 → 2 지금 올리브영 → 3 들렀어요 누르기 → 4 지금 내 차 → 5 차에 도착 누르기 → 6 수고했어요
const WALK_STEPS = [900, 300, 800, 300, 900, 300, 1500]; // 5.0초

const WALK = [
  { title: "자라", sub: "B1 G구역", logo: true },
  { title: "올리브영", sub: "B1 K구역", logo: true },
  { title: "내 차", sub: "B3 P3구역" },
];

export function WalkMockup() {
  const { ref, step } = useMockupLoop(WALK_STEPS, 2);
  const current = step >= 4 ? 2 : step >= 2 ? 1 : 0;
  const last = current === WALK.length - 1;
  return (
    <div ref={ref}>
      <PhoneMockup>
        <Swap
          show={step === 6 ? "second" : "first"}
          first={
            <div className="grid gap-6">
              <Band title="들를 순서" />
              <ol className="grid gap-2 px-6">
                {WALK.map((w, i) => (
                  <Row
                    key={w.title}
                    index={i + 2}
                    lead={w.logo ? <StoreLogo name={w.title} size={32} /> : undefined}
                    title={w.title}
                    sub={w.sub}
                    highlight={i === current}
                    dim={i < current}
                    end={<StatusBadge status={i < current ? "visited" : i === current ? "current" : "todo"} />}
                  />
                ))}
              </ol>
              <div className="absolute inset-x-0 grid gap-4 bg-canvas px-6 py-4" style={BAR_BOTTOM}>
                <span>
                  <span className="block text-[14px] text-sub">지금 · {current + 2}번째 칸</span>
                  <span className="block text-[18px] font-extrabold">{WALK[current].title}</span>
                </span>
                {last ? (
                  <FakeButton kind="primary" tap={step === 5}>
                    차에 도착했어요
                  </FakeButton>
                ) : (
                  <span className="grid grid-cols-[1fr_2fr] gap-2">
                    <FakeButton kind="secondary">건너뛰기</FakeButton>
                    <FakeButton kind="dark" tap={step === 1 || step === 3}>
                      들렀어요
                    </FakeButton>
                  </span>
                )}
              </div>
            </div>
          }
          second={
            <div className="grid gap-6">
              <Band title="수고했어요" sub="차까지 잘 돌아왔어요." />
              <div className="mx-6 grid gap-4 rounded-card bg-surface p-6">
                <p className="text-[14px] text-sub">질문 1 / 2</p>
                <p className="text-[18px] font-extrabold">차를 바로 찾았나요?</p>
                <span className="grid grid-cols-2 gap-2">
                  <span className="flex h-[56px] items-center justify-center rounded-button border border-line text-[16px] font-semibold">예</span>
                  <span className="flex h-[56px] items-center justify-center rounded-button border border-line text-[16px] font-semibold">아니오</span>
                </span>
              </div>
            </div>
          }
        />
      </PhoneMockup>
    </div>
  );
}
