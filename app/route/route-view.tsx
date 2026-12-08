"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { EMPTY_PLAN, loadPlan, type Plan } from "@/lib/plan-storage";
import { getDeviceId } from "@/lib/device";
import { OPENED_AT_KEY, ROUTE_KEY, saveDone } from "@/lib/progress-storage";
import type { Step } from "@/lib/route-order";

export type ParkingOption = { id: number; label: string };

type RouteState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "done"; steps: Step[]; updatedOn: string | null }
  | { status: "error"; message: string };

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

export function RouteView({ parkingOptions }: { parkingOptions: ParkingOption[] }) {
  const [plan, setPlan] = useState<Plan>(EMPTY_PLAN);
  const [loaded, setLoaded] = useState(false);
  const [parkingId, setParkingId] = useState<number | null>(null);
  const [route, setRoute] = useState<RouteState>({ status: "idle" });
  const [marks, setMarks] = useState<Mark[]>([]);
  const [arrived, setArrived] = useState(false);
  const [arriving, setArriving] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const p = loadPlan();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- 브라우저 저장값은 화면이 뜬 뒤에만 읽을 수 있어요.
    setPlan(p);
    // 새로고침해도 받은 순서와 진행 상황을 그대로 보여 줘요 (S5).
    const saved = loadSavedRoute(p);
    if (saved) {
      setParkingId(saved.parkingId);
      setRoute({ status: "done", steps: saved.steps, updatedOn: saved.updatedOn });
      setMarks(saved.marks);
      setArrived(saved.arrived === true);
    }
    setLoaded(true);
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
      const body = await res.json();
      if (!res.ok) throw new Error(body.error ?? "순서를 받지 못했어요.");
      const fresh: Mark[] = body.steps.map(() => null);
      setRoute({ status: "done", steps: body.steps, updatedOn: body.updatedOn });
      setMarks(fresh);
      setArrived(false);
      saveRoute({ planKey: planKeyOf(plan), parkingId, steps: body.steps, updatedOn: body.updatedOn, marks: fresh });
    } catch (e) {
      setRoute({ status: "error", message: e instanceof Error ? e.message : "순서를 받지 못했어요." });
    }
  }

  if (!loaded) return <p className="text-sm text-gray-500">불러오는 중…</p>;

  if (plan.stores.length === 0) {
    return (
      <div data-route-state="no-stores" className="space-y-2">
        <p>아직 고른 매장이 없어요.</p>
        <Link href="/plan" className="inline-block rounded border px-3 py-2">
          매장 고르러 가기
        </Link>
      </div>
    );
  }

  const state =
    route.status === "loading" ? "loading" : route.status === "done" ? "done" : route.status === "error" ? "error" : parkingId === null ? "no-parking" : "ready";

  return (
    <div className="space-y-4" data-route-state={state}>
      <p className="text-sm text-gray-600">
        고른 매장 {plan.stores.length}곳 · {plan.mode === "elevator_only" ? "엘리베이터만" : "에스컬레이터도 괜찮아요"}
      </p>

      <div>
        <label htmlFor="parking" className="mb-1 block text-sm font-semibold">
          차를 세운 구역
        </label>
        <select
          id="parking"
          value={parkingId ?? ""}
          onChange={(e) => {
            setParkingId(e.target.value ? Number(e.target.value) : null);
            setRoute({ status: "idle" });
            setMarks([]);
            setArrived(false);
          }}
          className="w-full rounded border px-3 py-2"
        >
          <option value="">주차 구역을 고르세요</option>
          {parkingOptions.map((o) => (
            <option key={o.id} value={o.id}>
              {o.label}
            </option>
          ))}
        </select>
        {parkingId === null && <p className="mt-1 text-sm text-gray-500">주차 구역을 먼저 골라 주세요.</p>}
      </div>

      <button
        type="button"
        onClick={requestRoute}
        disabled={parkingId === null || route.status === "loading"}
        className="block w-full rounded bg-black px-4 py-3 text-white disabled:opacity-40"
      >
        {route.status === "loading" ? "계산 중…" : "순서 받기"}
      </button>

      {route.status === "error" && <p className="text-sm text-red-600">{route.message}</p>}

      {route.status === "done" && (
        <div>
          <ol className="divide-y rounded border text-sm">
            {route.steps.map((s, i) => {
              const m = marks[i] ?? null;
              const current = currentIndex(route.steps, marks);
              const status = m === "checked" ? "visited" : m === "skipped" ? "skipped" : i === current ? "current" : "todo";
              return (
                <li
                  key={i}
                  className={`flex items-center gap-2 px-3 py-2 ${status === "current" ? "border-l-4 border-l-yellow-400 font-bold" : ""} ${
                    status === "visited" || status === "skipped" ? "text-gray-400" : ""
                  }`}
                  data-step-type={s.type}
                  data-step-status={status}
                >
                  <span className="w-5 shrink-0 text-gray-400">{i + 1}</span>
                  <span className={`flex-1 ${status === "skipped" ? "line-through" : ""}`}>{describe(s)}</span>
                  <span className="shrink-0 text-xs font-normal text-gray-500">{STATUS_LABEL[status]}</span>
                  {s.type === "car" ? (
                    // 앞의 칸을 모두 "들름"이나 "건너뜀"으로 바꾼 뒤에 누를 수 있어요.
                    <button
                      type="button"
                      onClick={arrive}
                      disabled={status !== "current" || arrived || arriving}
                      className="shrink-0 rounded border px-2 py-1 font-normal disabled:opacity-40"
                    >
                      {arrived ? "도착함" : arriving ? "기록 중…" : "차에 도착했어요"}
                    </button>
                  ) : (
                    m === null && (
                      <span className="flex shrink-0 gap-1 font-normal">
                        <button type="button" onClick={() => mark(i, "checked")} className="rounded border px-2 py-1">
                          들렀어요
                        </button>
                        <button type="button" onClick={() => mark(i, "skipped")} className="rounded border px-2 py-1">
                          건너뛰기
                        </button>
                      </span>
                    )
                  )}
                </li>
              );
            })}
          </ol>
          <p className="mt-4 text-xs text-gray-500">
            정보 기준일 {formatDate(route.updatedOn)} · 현장 안내판이 우선이에요
          </p>
        </div>
      )}
    </div>
  );
}

const STATUS_LABEL = { todo: "갈 곳", current: "지금", visited: "들름", skipped: "건너뜀" } as const;

// 지금 가야 할 칸: 아직 누르지 않은 첫 칸. 다 눌렀으면 마지막 칸(내 차).
function currentIndex(steps: Step[], marks: Mark[]): number {
  const i = steps.findIndex((s, idx) => s.type !== "car" && !marks[idx]);
  return i === -1 ? steps.length - 1 : i;
}

function describe(s: Step): string {
  if (s.type === "store") return `${s.name} (${s.floor} ${s.zone})`;
  if (s.type === "car") return `${s.name}로 돌아가기 (${s.floor} ${s.zone})`;
  const ride = s.toFloor ? ` 타고 ${s.toFloor}로` : "";
  return `${s.name} (${s.floor} ${s.zone})${ride}`;
}

function formatDate(isoDate?: string | null) {
  if (!isoDate) return "-";
  const [, m, d] = isoDate.split("-");
  return `${Number(m)}월 ${Number(d)}일`;
}
