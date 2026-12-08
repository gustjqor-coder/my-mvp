"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  EMPTY_PLAN,
  MAX_STORES,
  loadPlan,
  savePlan,
  type Mode,
  type PickedStore,
  type Plan,
} from "@/lib/plan-storage";

type SearchState =
  | { status: "loading" }
  | { status: "done"; stores: PickedStore[] }
  | { status: "error" };

export function PlanForm() {
  const [plan, setPlan] = useState<Plan>(EMPTY_PLAN);
  const [loaded, setLoaded] = useState(false);
  const [query, setQuery] = useState("");
  const [search, setSearch] = useState<SearchState>({ status: "loading" });

  // 처음 열 때 이 휴대폰에 저장된 목록을 불러와요.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- 브라우저 저장값은 화면이 뜬 뒤에만 읽을 수 있어요.
    setPlan(loadPlan());
    setLoaded(true);
    try { localStorage.setItem("ijjogiyo.planOpenedAt", String(Date.now())); } catch {} // S4: /plan을 연 시각 (걸린 시간 지표)
  }, []);

  // 검색어가 바뀌면 잠깐 기다렸다가 서버에 물어봐요.
  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setSearch({ status: "loading" });
      try {
        const res = await fetch(`/api/stores?q=${encodeURIComponent(query.trim())}`, {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error();
        const body = (await res.json()) as { stores: PickedStore[] };
        setSearch({ status: "done", stores: body.stores });
      } catch {
        if (!controller.signal.aborted) setSearch({ status: "error" });
      }
    }, 250);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  function update(next: Plan) {
    setPlan(next);
    savePlan(next);
  }

  const count = plan.stores.length;
  const isFull = count >= MAX_STORES;
  const pickedIds = new Set(plan.stores.map((s) => s.id));

  function add(store: PickedStore) {
    if (isFull || pickedIds.has(store.id)) return;
    update({ ...plan, stores: [...plan.stores, store] });
  }

  function remove(id: number) {
    update({ ...plan, stores: plan.stores.filter((s) => s.id !== id) });
  }

  function setMode(mode: Mode) {
    update({ ...plan, mode });
  }

  const pickState = count === 0 ? "none" : isFull ? "full" : "some";

  return (
    <div className="space-y-6" data-pick-state={pickState}>
      {/* 매장 검색 */}
      <section>
        <label className="mb-1 block text-sm font-semibold" htmlFor="store-search">
          매장 검색
        </label>
        <input
          id="store-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="매장 이름 일부를 입력하세요"
          className="w-full rounded border px-3 py-2"
        />
        <div className="mt-2" data-search-state={search.status === "done" && search.stores.length === 0 ? "empty" : search.status}>
          {search.status === "loading" && <p className="text-sm text-gray-500">찾는 중…</p>}
          {search.status === "error" && (
            <p className="text-sm text-red-600">매장을 불러오지 못했어요. 잠시 뒤 다시 시도하세요.</p>
          )}
          {search.status === "done" && search.stores.length === 0 && (
            <p className="text-sm text-gray-500">검색 결과가 없어요.</p>
          )}
          {search.status === "done" && search.stores.length > 0 && (
            <ul className="divide-y rounded border text-sm">
              {search.stores.map((s) => {
                const picked = pickedIds.has(s.id);
                return (
                  <li key={s.id} className="flex items-center justify-between px-3 py-2">
                    <span>
                      {s.name}
                      <span className="ml-1 text-gray-500">
                        {s.floor} {s.zone}
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={() => add(s)}
                      disabled={!loaded || picked || isFull}
                      className="rounded border px-2 py-1 disabled:opacity-40"
                    >
                      {picked ? "고름" : "고르기"}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>

      {/* 고른 매장 */}
      <section>
        <h2 className="mb-1 text-sm font-semibold">
          고른 매장 ({count}/{MAX_STORES})
        </h2>
        {!loaded ? (
          <p className="text-sm text-gray-500">불러오는 중…</p>
        ) : count === 0 ? (
          <p className="text-sm text-gray-500">아직 고른 매장이 없어요.</p>
        ) : (
          <ul className="divide-y rounded border text-sm">
            {plan.stores.map((s) => (
              <li key={s.id} className="flex items-center justify-between px-3 py-2">
                <span>
                  {s.name}
                  <span className="ml-1 text-gray-500">
                    {s.floor} {s.zone}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => remove(s.id)}
                  className="rounded border px-2 py-1"
                >
                  빼기
                </button>
              </li>
            ))}
          </ul>
        )}
        {isFull && (
          <p className="mt-1 text-sm text-orange-600">
            최대 {MAX_STORES}곳까지 고를 수 있어요. 더 고르려면 하나를 빼 주세요.
          </p>
        )}
      </section>

      {/* 이동 수단 */}
      <fieldset>
        <legend className="mb-1 text-sm font-semibold">층을 옮길 때</legend>
        <label className="mr-4 inline-flex items-center gap-1 text-sm">
          <input
            type="radio"
            name="mode"
            value="escalator_ok"
            checked={plan.mode === "escalator_ok"}
            onChange={() => setMode("escalator_ok")}
            disabled={!loaded}
          />
          에스컬레이터도 괜찮아요
        </label>
        <label className="inline-flex items-center gap-1 text-sm">
          <input
            type="radio"
            name="mode"
            value="elevator_only"
            checked={plan.mode === "elevator_only"}
            onChange={() => setMode("elevator_only")}
            disabled={!loaded}
          />
          엘리베이터만
        </label>
      </fieldset>

      {/* 다음 단계 (S4) */}
      {count > 0 ? (
        <Link href="/route" className="block rounded bg-black px-4 py-3 text-center text-white">
          주차했어요
        </Link>
      ) : (
        <button
          type="button"
          disabled
          className="block w-full rounded bg-black px-4 py-3 text-white opacity-40"
        >
          주차했어요
        </button>
      )}
    </div>
  );
}
