// /plan 시안 A·B가 함께 쓰는 매장 검색과 고르기 상태예요.
// 매장 목록은 실제 /api/stores에서 읽기만 해요. 고른 목록은 시안 안에만 있고 저장하지 않아요(실제 /plan 목록은 그대로).
import { useEffect, useState } from "react";
import { MAX_STORES, type Mode, type PickedStore } from "@/lib/plan-storage";

export { MAX_STORES };
export type { Mode, PickedStore };

export type SearchState = { status: "loading" } | { status: "done"; stores: PickedStore[] } | { status: "error" };

export function useStoreSearch(query: string) {
  const [search, setSearch] = useState<SearchState>({ status: "loading" });
  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setSearch({ status: "loading" });
      try {
        const res = await fetch(`/api/stores?q=${encodeURIComponent(query.trim())}`, { signal: controller.signal });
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
  return search;
}

export function usePicks() {
  const [stores, setStores] = useState<PickedStore[]>([]);
  const [mode, setMode] = useState<Mode>("escalator_ok");
  const ids = new Set(stores.map((s) => s.id));
  const isFull = stores.length >= MAX_STORES;
  return {
    stores,
    mode,
    setMode,
    ids,
    isFull,
    toggle(s: PickedStore) {
      if (ids.has(s.id)) setStores((prev) => prev.filter((p) => p.id !== s.id));
      else if (!isFull) setStores((prev) => [...prev, s]);
    },
    remove: (id: number) => setStores((prev) => prev.filter((p) => p.id !== id)),
  };
}

/** 층별로 묶어요 (층 이름 순서는 목록에 처음 나온 순서) */
export function groupStoresByFloor(stores: PickedStore[]) {
  const map = new Map<string, PickedStore[]>();
  for (const s of stores) map.set(s.floor, [...(map.get(s.floor) ?? []), s]);
  return [...map.entries()].map(([floor, items]) => ({ floor, items }));
}

export const MODE_LABEL: Record<Mode, string> = {
  escalator_ok: "에스컬레이터도 괜찮아요",
  elevator_only: "엘리베이터만",
};
