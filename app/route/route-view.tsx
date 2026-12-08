"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { EMPTY_PLAN, loadPlan, type Plan } from "@/lib/plan-storage";
import { getDeviceId } from "@/lib/device";
import type { Step } from "@/lib/route-order";

export type ParkingOption = { id: number; label: string };

type RouteState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "done"; steps: Step[]; updatedOn: string | null }
  | { status: "error"; message: string };

const ROUTE_KEY = "ijjogiyo.route.v1";
const OPENED_AT_KEY = "ijjogiyo.planOpenedAt";

export function RouteView({ parkingOptions }: { parkingOptions: ParkingOption[] }) {
  const [plan, setPlan] = useState<Plan>(EMPTY_PLAN);
  const [loaded, setLoaded] = useState(false);
  const [parkingId, setParkingId] = useState<number | null>(null);
  const [route, setRoute] = useState<RouteState>({ status: "idle" });

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- 브라우저 저장값은 화면이 뜬 뒤에만 읽을 수 있어요.
    setPlan(loadPlan());
    setLoaded(true);
  }, []);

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
      setRoute({ status: "done", steps: body.steps, updatedOn: body.updatedOn });
      try {
        localStorage.setItem(ROUTE_KEY, JSON.stringify({ steps: body.steps, createdAt: Date.now() }));
      } catch {}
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
            {route.steps.map((s, i) => (
              <li key={i} className="flex gap-2 px-3 py-2" data-step-type={s.type}>
                <span className="w-5 shrink-0 text-gray-400">{i + 1}</span>
                <span>{describe(s)}</span>
              </li>
            ))}
          </ol>
          <p className="mt-4 text-xs text-gray-500">
            정보 기준일 {formatDate(route.updatedOn)} · 현장 안내판이 우선이에요
          </p>
        </div>
      )}
    </div>
  );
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
