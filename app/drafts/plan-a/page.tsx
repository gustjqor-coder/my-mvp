"use client";

// /plan 시안 A — "층별 매장 목록에서 바로 고르기 + 아래 고정 막대" (/drafts/plan-a)
// 몰 안내판처럼 층별로 매장을 다 펼쳐 두고, 줄을 누르면 바로 골라져요. 고른 수와 "주차했어요"는 아래 막대에 늘 있어요.
// /route의 아래 고정 막대(docs/design.md 5장)와 같은 말투예요. 실제 /plan과 저장된 목록은 건드리지 않아요.
import { useEffect, useRef, useState } from "react";
import { Button, Chip, ScreenHeader, Section } from "@/components/ui";
import { Toast, useToast } from "@/components/toast";
import { MAX_STORES, MODE_LABEL, groupStoresByFloor, usePicks, useStoreSearch } from "../plan-sample";

export default function PlanDraftA() {
  const [query, setQuery] = useState("");
  const search = useStoreSearch(query);
  const p = usePicks();
  const { toast, show } = useToast();
  const barRef = useRef<HTMLDivElement>(null);

  // 토스트를 아래 막대 바로 위에 띄우려고 막대 높이를 재요
  useEffect(() => {
    const el = barRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => document.documentElement.style.setProperty("--bar-h", `${el.offsetHeight}px`));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <>
      <main className="mx-auto grid w-full max-w-md content-start gap-10 px-6 pt-10">
        <ScreenHeader title="어디를 들르나요?" sub="매장을 누르면 바로 골라져요. 최대 8곳까지예요." />

        {/* 이동 수단: 먼저 정해 두면 목록을 보는 동안 신경 쓸 게 없어요 */}
        <Section title="층을 옮길 때">
          <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="층을 옮길 때">
            {(["escalator_ok", "elevator_only"] as const).map((m) => (
              <Chip key={m} role="radio" aria-checked={p.mode === m} selected={p.mode === m} onClick={() => p.setMode(m)}>
                {MODE_LABEL[m]}
              </Chip>
            ))}
          </div>
        </Section>

        <input
          type="search"
          aria-label="매장 이름으로 찾기"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="매장 이름으로 찾기"
          className="h-[52px] w-full rounded-button bg-surface px-4 text-[16px] placeholder:text-sub focus:outline-2 focus:outline-ink"
        />

        {search.status === "loading" && <p className="text-[14px] text-sub">찾는 중…</p>}
        {search.status === "error" && <p className="text-[14px] text-error">매장을 불러오지 못했어요. 잠시 뒤 다시 시도하세요.</p>}
        {search.status === "done" && search.stores.length === 0 && <p className="text-[14px] text-sub">검색 결과가 없어요.</p>}

        {/* 층별 매장: 줄 전체가 고르기 버튼 */}
        {search.status === "done" &&
          groupStoresByFloor(search.stores).map((g) => (
            <Section key={g.floor} title={`${g.floor} · ${g.items.length}곳`}>
              <ul className="grid gap-4">
                {g.items.map((s) => {
                  const picked = p.ids.has(s.id);
                  const blocked = !picked && p.isFull;
                  return (
                    <li key={s.id}>
                      <button
                        type="button"
                        aria-pressed={picked}
                        disabled={blocked}
                        onClick={() => p.toggle(s)}
                        className={`flex w-full items-center gap-4 rounded-card px-6 py-4 text-left disabled:opacity-40 ${picked ? "bg-primary" : "bg-surface"}`}
                      >
                        <span className="min-w-0 flex-1">
                          <span className={`block text-[16px] ${picked ? "font-bold" : "font-semibold"}`}>{s.name}</span>
                          <span className={`block text-[14px] ${picked ? "text-ink" : "text-sub"}`}>{s.zone}</span>
                        </span>
                        {picked ? (
                          <span className="inline-flex shrink-0 items-center gap-1 rounded-badge bg-white px-3 py-1 text-[14px] font-semibold">
                            <span aria-hidden>✓</span>고름
                          </span>
                        ) : (
                          <span className="inline-flex shrink-0 items-center gap-1 rounded-badge bg-white px-3 py-1 text-[14px] font-semibold text-sub">
                            <span aria-hidden>+</span>고르기
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </Section>
          ))}

        {/* 아래 고정 막대: 고른 수 + 핵심 버튼 */}
        <div ref={barRef} className="sticky bottom-0 -mx-6 grid gap-4 bg-white px-6 pt-4 pb-6">
          <div className="flex items-end justify-between gap-4">
            <p>
              <span className="text-[14px] text-sub">고른 매장 </span>
              <span className="text-[28px] font-bold leading-none">{p.stores.length}</span>
              <span className="ml-1 text-[14px] text-sub">/ {MAX_STORES}곳</span>
            </p>
            <p className="text-[14px] text-sub">{MODE_LABEL[p.mode]}</p>
          </div>
          {p.isFull && <p className="text-[14px] text-sub">8곳을 다 골랐어요. 더 고르려면 하나를 다시 눌러 빼 주세요.</p>}
          <Button
            disabled={p.stores.length === 0}
            onClick={() => show("success", `${p.stores.length}곳으로 순서를 받으러 가요 (시안이라 넘어가지 않아요)`)}
          >
            주차했어요
          </Button>
        </div>
      </main>
      <Toast toast={toast} bottomClass="bottom-[calc(var(--bar-h)+8px)]" />
    </>
  );
}
