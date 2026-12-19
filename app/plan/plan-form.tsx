"use client";

import { useEffect, useState } from "react";
import { Button, ButtonLink, Card, Chip, DroppedNote, LoadError, Loading, Row, ScreenHeader, Section, SmallButton, Stat } from "@/components/ui";
import { StoreLogo } from "@/components/store-logo";
import {
  EMPTY_PLAN,
  MAX_STORES,
  loadPlan,
  reconcilePlan,
  savePlan,
  type Mode,
  type PickedStore,
  type Plan,
} from "@/lib/plan-storage";

const MODE_LABEL: Record<Mode, string> = {
  escalator_ok: "에스컬레이터도 괜찮아요",
  elevator_only: "엘리베이터만",
};

// 이동 수단마다 언제 고르는지 한 줄 설명 (D7)
const MODE_HELP: Record<Mode, string> = {
  escalator_ok: "가까운 쪽으로 타요. 에스컬레이터는 한 층씩 옮겨요.",
  elevator_only: "유모차·휠체어·큰 짐이 있을 때 골라요.",
};

type SearchState =
  | { status: "loading" }
  | { status: "done"; stores: PickedStore[] }
  | { status: "error" };

export function PlanForm() {
  const [plan, setPlan] = useState<Plan>(EMPTY_PLAN);
  const [loaded, setLoaded] = useState(false);
  const [query, setQuery] = useState("");
  const [search, setSearch] = useState<SearchState>({ status: "loading" });
  const [stepNo, setStepNo] = useState<1 | 2>(1);
  const [retryNo, setRetryNo] = useState(0); // "다시 시도"를 누르면 같은 검색을 다시 해요
  const [dropped, setDropped] = useState<string[]>([]); // 지금 몰에 없어서 뺀 매장 이름
  const [checked, setChecked] = useState(false); // 저장된 계획을 지금 매장 목록에 한 번 맞췄는지
  const [floorTab, setFloorTab] = useState<string | null>(null); // 층 탭 (검색어가 없을 때만 써요)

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
  }, [query, retryNo]);

  // 전체 매장을 처음 받으면, 저장된 계획을 지금 매장 번호에 맞춰요 (몰 데이터를 다시 넣으면 번호가 바뀌어요).
  useEffect(() => {
    if (checked || !loaded || query.trim() !== "" || search.status !== "done") return;
    const fixed = reconcilePlan(plan, search.stores);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- 서버 목록을 받은 뒤 한 번만 맞춰요.
    setChecked(true);
    setDropped(fixed.dropped);
    if (fixed.changed) update(fixed.plan);
  }, [checked, loaded, query, search, plan]);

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

  // 층 탭: 결과에 나온 층을 위층부터 (1F → B1 → B2)
  const searching = query.trim() !== "";
  const allStores = search.status === "done" ? search.stores : [];
  const floors = [...new Set(allStores.map((s) => s.floor))].sort((a, b) => floorRank(a) - floorRank(b));
  const activeFloor = floorTab && floors.includes(floorTab) ? floorTab : floors[0];
  const shown = searching ? allStores : allStores.filter((s) => s.floor === activeFloor);

  // 2단계: 층을 옮길 때 탈 것 고르기 + 확인 → "주차했어요" (2026-12-18 시안 B)
  // 저장된 목록을 읽기 전에는 "0곳"이 잠깐 보이지 않도록 로딩 한 줄만 보여 줘요.
  if (!loaded) {
    return (
      <div className="grid gap-10">
        <ScreenHeader title="어디를 들르나요?" />
        <Loading />
      </div>
    );
  }

  if (stepNo === 2 && count > 0) {
    return (
      <div className="grid gap-10" data-pick-state={pickState} data-plan-step="2">
        <ScreenHeader title="층을 옮길 때 무엇을 탈까요?" sub="2 / 2단계" />

        <div className="grid gap-4" role="radiogroup" aria-label="층을 옮길 때">
          {(["escalator_ok", "elevator_only"] as const).map((m) => (
            <Chip
              key={m}
              role="radio"
              aria-checked={plan.mode === m}
              selected={plan.mode === m}
              onClick={() => setMode(m)}
              data-mode={m}
              className="!items-start !justify-start !rounded-card !px-6 !py-4 text-left"
            >
              <span className="grid gap-1">
                <span>{MODE_LABEL[m]}</span>
                <span className="text-[14px] font-normal">{MODE_HELP[m]}</span>
              </span>
            </Chip>
          ))}
        </div>

        <Card>
          <p className="text-[14px] text-sub">고른 매장 {count}곳</p>
          <p className="text-[16px]">{plan.stores.map((s) => s.name).join(" · ")}</p>
          <Button kind="secondary" onSurface onClick={() => setStepNo(1)}>
            매장 다시 고르기
          </Button>
        </Card>

        <ButtonLink href="/route">주차했어요</ButtonLink>
      </div>
    );
  }

  // 1단계: 매장 찾아 고르기
  return (
    <div className="grid gap-10" data-pick-state={pickState} data-plan-step="1">
      <ScreenHeader title="어디를 들르나요?" sub="1 / 2단계 · 매장 이름으로 찾아 골라 주세요. 이 휴대폰에만 저장돼요." />

      <Stat caption="고른 매장" value={count} unit={`/ ${MAX_STORES}곳`} />

      <DroppedNote names={dropped} />

      {/* 고른 매장은 위에 칩으로: 누르면 빠져요 */}
      {loaded && count > 0 && (
        <div className="flex flex-wrap gap-2" role="group" aria-label="고른 매장">
          {plan.stores.map((s) => (
            <Chip key={s.id} selected onClick={() => remove(s.id)} aria-label={`${s.name} 빼기`} data-picked-id={s.id}>
              {s.name}
            </Chip>
          ))}
        </div>
      )}

      {/* 매장 검색 */}
      <Section title={<label htmlFor="store-search">매장 찾기</label>}>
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
            <LoadError
              message="매장을 불러오지 못했어요."
              action={
                <Button kind="secondary" onSurface onClick={() => setRetryNo((n) => n + 1)}>
                  다시 시도
                </Button>
              }
            />
          )}
          {search.status === "done" && search.stores.length === 0 && (
            <p className="text-[14px] text-sub">검색 결과가 없어요.</p>
          )}
          {search.status === "done" && search.stores.length > 0 && (
            <div className="grid gap-4">
              {/* 검색어가 없으면 층 탭으로 나눠 보여요. 검색하면 모든 층에서 찾아요. */}
              {searching ? (
                <p className="text-[14px] text-sub">모든 층에서 {search.stores.length}곳을 찾았어요.</p>
              ) : (
                <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="층">
                  {floors.map((f) => (
                    <Chip
                      key={f}
                      role="radio"
                      aria-checked={f === activeFloor}
                      selected={f === activeFloor}
                      onClick={() => setFloorTab(f)}
                      data-floor-tab={f}
                      className="!min-h-[44px] !py-2"
                    >
                      {f}
                      <span className="text-[14px] font-normal text-sub">{search.stores.filter((s) => s.floor === f).length}</span>
                    </Chip>
                  ))}
                </div>
              )}
              <ul className="grid gap-2">
                {shown.map((s) => {
                  const picked = pickedIds.has(s.id);
                  return (
                    <Row
                      key={s.id}
                      lead={<StoreLogo name={s.name} />}
                      title={s.name}
                      sub={`${s.floor} ${s.zone}`}
                      end={
                        <SmallButton
                          onClick={() => (picked ? remove(s.id) : add(s))}
                          disabled={!loaded || (!picked && isFull)}
                        >
                          {picked ? "✓ 고름" : "고르기"}
                        </SmallButton>
                      }
                    />
                  );
                })}
              </ul>
            </div>
          )}
        </div>
      </Section>

      {/* 아래 고정 막대: 목록이 길어도 "다음"이 늘 보여요 */}
      <div data-action-bar className="sticky bottom-0 -mx-6 grid gap-2 bg-canvas px-6 pt-4 pb-6">
        <Button disabled={count === 0} onClick={() => setStepNo(2)}>
          {count > 0 ? `다음 · ${count}곳 골랐어요` : "다음"}
        </Button>
        {count === 0 && <p className="text-[14px] text-sub">매장을 한 곳 이상 고르면 누를 수 있어요.</p>}
        {isFull && (
          <p className="text-[14px] text-sub">최대 {MAX_STORES}곳까지 고를 수 있어요. 위 칩을 눌러 빼면 더 고를 수 있어요.</p>
        )}
      </div>
    </div>
  );
}

/** 층 이름을 위에서 아래 순서로: 2F < 1F < B1 < B2 */
function floorRank(floor: string) {
  const n = Number(floor.replace(/\D/g, "")) || 0;
  return floor.startsWith("B") ? n : -n;
}
