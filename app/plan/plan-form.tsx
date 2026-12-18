"use client";

import { useEffect, useState } from "react";
import { Button, ButtonLink, Chip, Row, Section, SmallButton, Stat } from "@/components/ui";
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
    <div className="grid gap-10" data-pick-state={pickState}>
      <Stat caption="고른 매장" value={count} unit={`/ ${MAX_STORES}곳`} />

      {/* 매장 검색 */}
      <Section title={<label htmlFor="store-search">매장 검색</label>}>
        <input
          id="store-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="매장 이름 일부를 입력하세요"
          className="h-[52px] w-full rounded-button bg-surface px-4 text-[16px] placeholder:text-sub focus:outline-2 focus:outline-ink"
        />
        <div data-search-state={search.status === "done" && search.stores.length === 0 ? "empty" : search.status}>
          {search.status === "loading" && <p className="text-[14px] text-sub">찾는 중…</p>}
          {search.status === "error" && (
            <p className="text-[14px] text-error">매장을 불러오지 못했어요. 잠시 뒤 다시 시도하세요.</p>
          )}
          {search.status === "done" && search.stores.length === 0 && (
            <p className="text-[14px] text-sub">검색 결과가 없어요.</p>
          )}
          {search.status === "done" && search.stores.length > 0 && (
            <ul className="grid gap-2">
              {search.stores.map((s) => {
                const picked = pickedIds.has(s.id);
                return (
                  <Row
                    key={s.id}
                    title={s.name}
                    sub={`${s.floor} ${s.zone}`}
                    end={
                      <SmallButton onClick={() => add(s)} disabled={!loaded || picked || isFull}>
                        {picked ? "✓ 고름" : "고르기"}
                      </SmallButton>
                    }
                  />
                );
              })}
            </ul>
          )}
        </div>
      </Section>

      {/* 고른 매장 */}
      <Section title={`고른 매장 (${count}/${MAX_STORES})`}>
        {!loaded ? (
          <p className="text-[14px] text-sub">불러오는 중…</p>
        ) : count === 0 ? (
          <p className="text-[14px] text-sub">아직 고른 매장이 없어요.</p>
        ) : (
          <ul className="grid gap-2">
            {plan.stores.map((s, i) => (
              <Row
                key={s.id}
                index={i + 1}
                title={s.name}
                sub={`${s.floor} ${s.zone}`}
                end={<SmallButton onClick={() => remove(s.id)}>빼기</SmallButton>}
              />
            ))}
          </ul>
        )}
        {isFull && (
          <p className="text-[14px] text-sub">최대 {MAX_STORES}곳까지 고를 수 있어요. 더 고르려면 하나를 빼 주세요.</p>
        )}
      </Section>

      {/* 이동 수단 */}
      <Section title="층을 옮길 때">
        <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="층을 옮길 때">
          <Chip
            role="radio"
            aria-checked={plan.mode === "escalator_ok"}
            selected={plan.mode === "escalator_ok"}
            onClick={() => setMode("escalator_ok")}
            disabled={!loaded}
            data-mode="escalator_ok"
          >
            에스컬레이터도 괜찮아요
          </Chip>
          <Chip
            role="radio"
            aria-checked={plan.mode === "elevator_only"}
            selected={plan.mode === "elevator_only"}
            onClick={() => setMode("elevator_only")}
            disabled={!loaded}
            data-mode="elevator_only"
          >
            엘리베이터만
          </Chip>
        </div>
      </Section>

      {/* 다음 단계 (S4) */}
      <div className="grid gap-2">
        {count > 0 ? (
          <ButtonLink href="/route">주차했어요</ButtonLink>
        ) : (
          <>
            <Button disabled>주차했어요</Button>
            <p className="text-[14px] text-sub">매장을 한 곳 이상 고르면 누를 수 있어요.</p>
          </>
        )}
      </div>
    </div>
  );
}
