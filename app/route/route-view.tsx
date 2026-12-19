"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Button,
  BandStat,
  ButtonLink,
  Card,
  DroppedNote,
  FloorTitle,
  EmptyState,
  InfoDate,
  Loading,
  Row,
  ScreenHeader,
  Section,
  StatusBadge,
  type StepStatus,
} from "@/components/ui";
import { Toast, useToast } from "@/components/toast";
import { StoreLogo } from "@/components/store-logo";
import { DirectionDial, FloorPlan, bearing, type PlanPoint } from "@/components/floor-plan";
import { useEffect, useRef, useState } from "react";
import { EMPTY_PLAN, loadPlan, reconcilePlan, savePlan, type PickedStore, type Plan } from "@/lib/plan-storage";
import { getDeviceId } from "@/lib/device";
import { OPENED_AT_KEY, ROUTE_KEY, saveDone } from "@/lib/progress-storage";
import type { Step } from "@/lib/route-order";

export type ParkingOption = { id: number; label: string; floor: string; zone: string };

type RouteState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "done"; steps: Step[]; updatedOn: string | null }
  | { status: "error"; message: string; fix: ErrorFix };

// 순서 받기 실패를 어떻게 풀지: 매장을 다시 고르기 / 다른 주차 구역 고르기 / 잠시 뒤 다시 누르기
type ErrorFix = "plan" | "parking" | "retry";

const ERROR_HINT: Record<ErrorFix, string> = {
  plan: "고른 매장 중 몰 정보에서 빠진 곳이 있어요. 매장을 다시 골라 주세요.",
  parking: "이 주차 구역으로는 순서를 짤 수 없어요. 다른 주차 구역을 골라 보거나 현장 안내판을 봐 주세요.",
  retry: "잠시 뒤 \"순서 받기\"를 다시 눌러 주세요.",
};

// S5. 칸마다 진행 상황: 아직(null) / 들름 / 건너뜀
type Mark = "checked" | "skipped" | null;

// 받은 순서와 진행 상황은 이 휴대폰의 브라우저에만 저장해요 (D12).
type SavedRoute = {
  planKey: string;
  parkingId: number;
  steps: Step[];
  updatedOn: string | null;
  marks: Mark[];
  arrived?: boolean; // S7: "차에 도착했어요"를 눌렀는지
};

function planKeyOf(plan: Plan) {
  return `${plan.mode}:${plan.stores.map((s) => s.id).join(",")}`;
}

function loadSavedRoute(plan: Plan): SavedRoute | null {
  try {
    const saved = JSON.parse(localStorage.getItem(ROUTE_KEY) ?? "null") as Partial<SavedRoute> | null;
    // 고른 매장이나 이동 수단이 바뀌었으면 예전 순서는 쓰지 않아요.
    if (!saved || saved.planKey !== planKeyOf(plan) || !Array.isArray(saved.steps)) return null;
    const marks = Array.isArray(saved.marks) ? saved.marks : [];
    return {
      planKey: saved.planKey,
      parkingId: Number(saved.parkingId),
      steps: saved.steps,
      updatedOn: saved.updatedOn ?? null,
      marks: saved.steps.map((_, i) => (marks[i] === "checked" || marks[i] === "skipped" ? marks[i] : null)),
      arrived: saved.arrived === true,
    };
  } catch {
    return null;
  }
}

function saveRoute(route: SavedRoute) {
  try {
    localStorage.setItem(ROUTE_KEY, JSON.stringify(route));
  } catch {}
}

export function RouteView({
  parkingOptions,
  floorPoints = {},
  stores = [],
}: {
  parkingOptions: ParkingOption[];
  /** 지금 몰의 매장 전체. 저장된 계획을 이 번호에 맞춰요. */
  stores?: PickedStore[];
  /** 층 → 위치(x, y)가 있는 장소들. 다음 갈 곳 지도에 써요. */
  floorPoints?: Record<string, PlanPoint[]>;
}) {
  const [plan, setPlan] = useState<Plan>(EMPTY_PLAN);
  const [dropped, setDropped] = useState<string[]>([]); // 지금 몰에 없어서 뺀 매장 이름
  const [loaded, setLoaded] = useState(false);
  const [parkingId, setParkingId] = useState<number | null>(null);
  const [route, setRoute] = useState<RouteState>({ status: "idle" });
  const [marks, setMarks] = useState<Mark[]>([]);
  const [arrived, setArrived] = useState(false);
  const [arriving, setArriving] = useState(false);
  const router = useRouter();
  const { toast, show } = useToast();
  const barRef = useRef<HTMLDivElement>(null);
  const doneCount = marks.filter(Boolean).length;

  // 아래 고정 막대 높이를 재서 토스트를 그 바로 위에 띄워요 (docs/design.md 5장)
  useEffect(() => {
    const el = barRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => document.documentElement.style.setProperty("--bar-h", `${el.offsetHeight}px`));
    ro.observe(el);
    return () => ro.disconnect();
  }, [route.status]);

  // 칸을 누르면 목록에서 "지금" 줄을 화면 가운데로 옮겨요
  useEffect(() => {
    if (doneCount === 0) return;
    document.querySelector('[data-step-status="current"]')?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [doneCount]);

  useEffect(() => {
    // 몰 데이터가 바뀌었으면 고른 매장을 이름으로 다시 찾아 맞춰요. 없어진 매장만 빼요.
    const fixed = reconcilePlan(loadPlan(), stores);
    const p = fixed.plan;
    if (fixed.changed) savePlan(p);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- 브라우저 저장값은 화면이 뜬 뒤에만 읽을 수 있어요.
    setPlan(p);
    setDropped(fixed.dropped);
    // 새로고침해도 받은 순서와 진행 상황을 그대로 보여 줘요 (S5).
    // 몰 데이터가 바뀌어 그 주차 구역이 없어졌으면, 예전 순서는 쓰지 않고 다시 받게 해요.
    const saved = loadSavedRoute(p);
    if (saved && parkingOptions.some((o) => o.id === saved.parkingId)) {
      setParkingId(saved.parkingId);
      setRoute({ status: "done", steps: saved.steps, updatedOn: saved.updatedOn });
      setMarks(saved.marks);
      setArrived(saved.arrived === true);
    }
    setLoaded(true);
    // 화면이 처음 뜰 때 한 번만 읽어요. parkingOptions는 서버가 준 값이라 이 화면에서 바뀌지 않아요.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // S7. 마지막 칸에서 "차에 도착했어요": 완주 기록을 남기고 /done으로 가요.
  async function arrive() {
    if (route.status !== "done" || parkingId === null || arrived || arriving) return;
    setArriving(true);
    const stepCount = route.steps.length - 1; // 내 차 칸은 빼고 세요
    const skippedCount = marks.filter((m) => m === "skipped").length;
    try {
      await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ deviceId: getDeviceId(), kind: "completed", stepCount, skippedCount }),
        keepalive: true,
      });
    } catch {
      // 기록이 실패해도 완주 화면은 보여 줘요.
    }
    saveRoute({ planKey: planKeyOf(plan), parkingId, steps: route.steps, updatedOn: route.updatedOn, marks, arrived: true });
    saveDone({ answered: false });
    setArrived(true);
    router.push("/done");
  }

  function mark(index: number, value: "checked" | "skipped") {
    if (route.status !== "done" || parkingId === null || marks[index]) return;
    const next = route.steps.map((_, i) => (i === index ? value : (marks[i] ?? null)));
    setMarks(next);
    saveRoute({ planKey: planKeyOf(plan), parkingId, steps: route.steps, updatedOn: route.updatedOn, marks: next });
    show("success", `${index + 1}번째 칸을 ${value === "checked" ? "들렀어요" : "건너뛰었어요"}`);
    // 지표용 익명 기록. 실패해도 화면 진행에는 영향을 주지 않아요.
    const step = route.steps[index];
    fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        deviceId: getDeviceId(),
        kind: value === "checked" ? "stop_checked" : "stop_skipped",
        stepIndex: index,
        stepType: step.type,
      }),
      keepalive: true,
    }).catch(() => {});
  }

  async function requestRoute() {
    if (parkingId === null) return;
    setRoute({ status: "loading" });
    let elapsedMs: number | null = null;
    try {
      const opened = Number(localStorage.getItem(OPENED_AT_KEY));
      if (opened > 0) elapsedMs = Date.now() - opened;
    } catch {}
    try {
      const res = await fetch("/api/route", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          storeIds: plan.stores.map((s) => s.id),
          mode: plan.mode,
          parkingPlaceId: parkingId,
          deviceId: getDeviceId(),
          elapsedMs,
        }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        const message: string = body.error ?? "순서를 받지 못했어요.";
        // 400·422: 다시 눌러도 같아요. 매장 문제면 /plan으로, 그 밖에는 다른 주차 구역으로 안내해요.
        const fix: ErrorFix = res.status >= 500 ? "retry" : message.includes("매장") ? "plan" : "parking";
        setRoute({ status: "error", message, fix });
        show("error", message);
        return;
      }
      const fresh: Mark[] = body.steps.map(() => null);
      setRoute({ status: "done", steps: body.steps, updatedOn: body.updatedOn });
      setMarks(fresh);
      setArrived(false);
      saveRoute({ planKey: planKeyOf(plan), parkingId, steps: body.steps, updatedOn: body.updatedOn, marks: fresh });
    } catch {
      // 인터넷이 끊기는 등 서버에 닿지 못했을 때
      const message = "순서를 받지 못했어요.";
      setRoute({ status: "error", message, fix: "retry" });
      show("error", message);
    }
  }

  function resetParking() {
    setRoute({ status: "idle" });
    setMarks([]);
    setArrived(false);
  }

  const modeLabel = plan.mode === "elevator_only" ? "엘리베이터만" : "에스컬레이터도 괜찮아요";

  if (!loaded)
    return (
      <>
        <ScreenHeader title="들를 순서" />
        <Loading />
      </>
    );

  if (plan.stores.length === 0) {
    return (
      <div data-route-state="no-stores" className="grid gap-10">
        <ScreenHeader title="들를 순서" />
        <DroppedNote names={dropped} />
        <EmptyState message="아직 고른 매장이 없어요." action={<ButtonLink href="/plan" kind="secondary" onSurface>매장 고르러 가기</ButtonLink>} />
      </div>
    );
  }

  // 순서를 받기 전: 주차 구역 고르기 → "순서 받기"
  if (route.status !== "done") {
    const state =
      parkingOptions.length === 0
        ? "no-parking-data"
        : route.status === "loading"
          ? "loading"
          : route.status === "error"
            ? "error"
            : parkingId === null
              ? "no-parking"
              : "ready";
    return (
      <div className="grid gap-10" data-route-state={state}>
        <ScreenHeader title="어디에 주차했나요?" sub="기둥이나 바닥에 적힌 구역 글자와 같은 칸을 눌러 주세요." />
        <DroppedNote names={dropped} />

        {/* 주차 구역 데이터가 하나도 없을 때 (몰 정보를 아직 안 넣었거나 잘못 넣음) */}
        {parkingOptions.length === 0 && (
          <EmptyState
            message="이 몰의 주차 구역 정보가 아직 없어요. 현장 안내판을 봐 주세요."
            action={
              <ButtonLink href="/places" kind="secondary" onSurface>
                몰 안내판 보기
              </ButtonLink>
            }
          />
        )}

        {/* 층마다 주차 구역을 큰 타일로 (2026-12-18 시안 A, /drafts/start-a) */}
        {[...new Set(parkingOptions.map((o) => o.floor))].map((floor) => (
          <Section key={floor} title={<FloorTitle floor={floor} label="주차장" />}>
            <div className="grid grid-cols-2 gap-4" role="radiogroup" aria-label={`${floor}층 주차 구역`}>
              {parkingOptions
                .filter((o) => o.floor === floor)
                .map((o) => {
                  const on = parkingId === o.id;
                  return (
                    <button
                      key={o.id}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      aria-label={o.label}
                      onClick={() => {
                        setParkingId(o.id);
                        setRoute({ status: "idle" });
                      }}
                      data-parking-id={o.id}
                      className={`grid gap-1 rounded-card p-6 text-left ${on ? "bg-secondary" : "bg-surface"}`}
                    >
                      {/* 좁은 휴대폰(320px)에서는 배지가 글자째 깨지지 않고 아랫줄로 내려가요 */}
                      <span className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[28px] font-extrabold leading-none">{o.zone.replace("구역", "")}</span>
                        {on && (
                          <span className="whitespace-nowrap rounded-badge border border-ink px-3 py-1 text-[14px] font-semibold">
                            <span aria-hidden>✓ </span>여기
                          </span>
                        )}
                      </span>
                      <span className={`text-[14px] ${on ? "text-ink" : "text-sub"}`}>
                        {o.floor} {o.zone}
                      </span>
                    </button>
                  );
                })}
            </div>
          </Section>
        ))}

        {/* 무엇으로 순서를 짜는지 한 줄로 확인 + 바꾸기 */}
        <div className="flex items-center justify-between gap-4 rounded-card bg-surface px-6 py-4">
          <span className="min-w-0">
            <span className="block text-[16px] font-semibold">고른 매장 {plan.stores.length}곳</span>
            <span className="block text-[14px] text-sub">{modeLabel}</span>
          </span>
          <Link href="/plan" className="shrink-0 rounded-badge border border-line px-3 py-2 text-[14px] font-semibold">
            바꾸기
          </Link>
        </div>

        <div className="grid gap-2">
          {/* 오류 상태: 카드 한 장에 한 문장 + 다음 행동 하나 (docs/design.md 6장). 토스트가 사라져도 남아요. */}
          {route.status === "error" && (
            <Card data-route-error={route.fix}>
              <p className="text-[16px] font-semibold">{route.message}</p>
              <p className="text-[14px] text-sub">{ERROR_HINT[route.fix]}</p>
              {route.fix === "plan" && (
                <ButtonLink href="/plan" kind="secondary" onSurface>
                  매장 다시 고르기
                </ButtonLink>
              )}
            </Card>
          )}
          {/* 주차 구역 데이터가 없으면 누를 수 없는 버튼은 숨겨요 (위 빈 상태 카드가 다음 행동) */}
          {parkingOptions.length > 0 && (
            <>
              <Button
                onClick={requestRoute}
                disabled={parkingId === null || route.status === "loading" || (route.status === "error" && route.fix === "plan")}
              >
                {route.status === "loading" ? "계산 중…" : "순서 받기"}
              </Button>
              {parkingId === null && <p className="text-[14px] text-sub">주차 구역을 먼저 골라 주세요.</p>}
            </>
          )}
        </div>
        <Toast toast={toast} />
      </div>
    );
  }

  // 순서가 나온 뒤: 진행 현황 (docs/design.md 6장)
  const steps = route.steps;
  const current = currentIndex(steps, marks);
  const currentStep = steps[current];
  const nonCar = steps.filter((s) => s.type !== "car").length;
  const passed = steps.filter((s, i) => s.type !== "car" && marks[i]).length;
  const storeIdx = steps.map((s, i) => (s.type === "store" ? i : -1)).filter((i) => i >= 0);
  const storesLeft = storeIdx.filter((i) => !marks[i]).length;
  const parkingLabel = parkingOptions.find((o) => o.id === parkingId)?.label ?? "";

  const isCar = currentStep.type === "car";
  const parkingFloor = steps[steps.length - 1].floor;
  // 지금 서 있는 곳 = 바로 앞 칸을 마친 자리 (첫 칸이면 내 차), 갈 곳 = 지금 칸의 자리
  const target = locate(floorPoints, currentStep, "at");
  const here = current === 0 ? locate(floorPoints, steps[steps.length - 1], "at") : locate(floorPoints, steps[current - 1], "after");
  const groups = groupByFloor(steps);

  return (
    <div className="grid gap-10" data-route-state="done">
      {/* 진행 숫자는 화면 위 띠 안에 두 칸 (스타일 B) */}
      <ScreenHeader title="들를 순서" sub={`${parkingLabel} · ${modeLabel}`}>
        <div className="grid grid-cols-2 gap-2">
          <BandStat caption="지나온 칸" value={passed} unit={`/ ${nonCar}칸`} />
          <BandStat caption="남은 매장" value={storesLeft} unit={`/ ${storeIdx.length}곳`} />
        </div>
      </ScreenHeader>

      {/* 다음 갈 곳: 나의 찾기처럼 큰 화살표 + 간략 지도 (지도 위쪽 = 북쪽, 휴대폰 방향과 상관없어요) */}
      {(floorPoints[currentStep.floor]?.length ?? 0) > 0 && (
        <Section title={`다음 갈 곳 · ${currentStep.floor}`}>
          <NextCard
            step={currentStep}
            from={here}
            to={target}
            points={floorPoints[currentStep.floor]}
            marked={steps
              .filter((s, i) => s.type === "store" && s.floor === currentStep.floor && !marks[i])
              .map((s) => (s.type === "store" ? s.name : ""))}
            parkingGuess={currentStep.floor === parkingFloor}
          />
        </Section>
      )}

      {/* 층별로 묶은 전체 순서 (D8 규칙 6: 한 층은 한 번에) */}
      {groups.map((g, gi) => (
        <Section
          key={gi}
          title={
            <FloorTitle
              floor={g.floor}
              done={g.items.every((i) => marks[i])}
              label={gi === 0 ? "출발" : gi === groups.length - 1 ? "도착" : `매장 ${g.items.filter((i) => steps[i].type === "store").length}곳`}
            />
          }
        >
          <ol className="grid gap-2">
            {g.items.map((i) => {
              const s = steps[i];
              const m = marks[i] ?? null;
              const status: StepStatus = m === "checked" ? "visited" : m === "skipped" ? "skipped" : i === current ? "current" : "todo";
              return (
                <Row
                  key={i}
                  index={i + 1}
                  lead={s.type === "store" ? <StoreLogo name={s.name} size={32} /> : undefined}
                  title={s.type === "car" ? "내 차" : stepTitle(s)}
                  sub={stepPlace(s)}
                  highlight={status === "current"}
                  dim={status === "visited" || status === "skipped"}
                  end={<StatusBadge status={status} />}
                  data-step-type={s.type}
                  data-step-status={status}
                />
              );
            })}
          </ol>
        </Section>
      ))}

      <InfoDate date={route.updatedOn} />

      <Button kind="secondary" onClick={resetParking}>
        주차 구역 다시 고르기
      </Button>

      {/* 아래 고정 막대: 지금 할 일 + 버튼. 스크롤해도 늘 엄지 아래에 있어요 */}
      <div ref={barRef} data-action-bar className="sticky bottom-0 -mx-6 grid gap-4 bg-canvas px-6 pt-4 pb-6">
        <div>
          <p className="text-[14px] text-sub">{isCar ? "마지막 칸" : `지금 · ${current + 1}번째 칸`}</p>
          <p className="text-[18px] font-extrabold">{isCar ? "내 차" : stepTitle(currentStep)}</p>
          <p className="text-[14px] text-sub">{stepPlace(currentStep)}</p>
        </div>
        {isCar ? (
          <Button kind="dark" onClick={arrive} disabled={arrived || arriving}>
            {arrived ? "도착함" : arriving ? "기록 중…" : "차에 도착했어요"}
          </Button>
        ) : (
          <div className="grid grid-cols-3 gap-2">
            <Button kind="secondary" onClick={() => mark(current, "skipped")}>
              건너뛰기
            </Button>
            <Button kind="dark" className="col-span-2" onClick={() => mark(current, "checked")}>
              들렀어요
            </Button>
          </div>
        )}
      </div>

      <Toast toast={toast} bottomClass="bottom-[calc(var(--bar-h)+8px)]" />
    </div>
  );
}


/** 이어진 같은 층 칸끼리 묶어요. 층 이동 칸은 떠나는 층에 들어가요. */
function groupByFloor(steps: Step[]) {
  const groups: { floor: string; items: number[] }[] = [];
  steps.forEach((s, i) => {
    const last = groups[groups.length - 1];
    if (last && last.floor === s.floor) last.items.push(i);
    else groups.push({ floor: s.floor, items: [i] });
  });
  return groups;
}

// 지금 가야 할 칸: 아직 누르지 않은 첫 칸. 다 눌렀으면 마지막 칸(내 차).
function currentIndex(steps: Step[], marks: Mark[]): number {
  const i = steps.findIndex((s, idx) => s.type !== "car" && !marks[idx]);
  return i === -1 ? steps.length - 1 : i;
}

function stepTitle(s: Step): string {
  if (s.type === "elevator" || s.type === "escalator") return s.toFloor ? `${s.name} 타고 ${s.toFloor}로` : s.name;
  return s.name;
}

function stepPlace(s: Step): string {
  return `${s.floor} ${s.zone}`;
}

/** 칸의 자리를 지도 점에서 찾아요. "after"면 탈것을 타고 내린 층의 자리예요. */
function locate(floorPoints: Record<string, PlanPoint[]>, s: Step, when: "at" | "after"): (PlanPoint & { floor: string }) | null {
  const floor = when === "after" && s.type !== "store" && s.type !== "car" && s.toFloor ? s.toFloor : s.floor;
  const pts = floorPoints[floor] ?? [];
  const p =
    s.type === "car"
      ? pts.find((q) => q.kind === "parking" && `${q.name.replace("주차 ", "")}구역` === s.zone)
      : pts.find((q) => q.kind === s.type && q.name === s.name);
  return p ? { ...p, floor } : null;
}

function NextCard({
  step,
  from,
  to,
  points,
  marked,
  parkingGuess,
}: {
  step: Step;
  from: (PlanPoint & { floor: string }) | null;
  to: (PlanPoint & { floor: string }) | null;
  points: PlanPoint[];
  marked: string[];
  parkingGuess: boolean;
}) {
  const sameFloor = from && to && from.floor === to.floor;
  const dir = sameFloor && (from.x !== to.x || from.y !== to.y) ? bearing(from, to) : null;
  const title = step.type === "car" ? "내 차" : stepTitle(step);
  return (
    <div className="grid gap-3" data-next-card>
      <div className="flex items-center gap-4 rounded-card bg-surface p-4">
        {dir ? (
          <DirectionDial deg={dir.deg} />
        ) : (
          <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-line text-[22px]" aria-hidden>
            ●
          </span>
        )}
        <span className="min-w-0">
          <span className="block text-[18px] font-extrabold">{title}</span>
          <span className="block text-[14px] text-sub">
            {dir ? `${dir.word} · 지도 위쪽이 북쪽` : sameFloor ? "바로 여기예요" : "이 층에 내리면 지도에 보여요"}
          </span>
        </span>
      </div>
      <FloorPlan
        points={points}
        from={sameFloor ? from : null}
        to={to}
        marked={marked}
        label={`${to?.floor ?? ""} 지도: ${title}${dir ? `, ${dir.word}` : ""}`}
        caption={
          parkingGuess
            ? "진한 점이 지금 위치, 테두리 원이 갈 곳이에요. 주차장 위치는 가정이에요."
            : "진한 점이 지금 위치, 테두리 원이 갈 곳이에요. 공식 층 지도 위치로 그렸어요."
        }
      />
    </div>
  );
}
