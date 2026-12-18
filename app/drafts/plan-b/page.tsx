"use client";

// /plan 시안 B — "두 단계로 나눠 묻기" (/drafts/plan-b)
// 1단계: 검색해서 매장 고르기 → 2단계: 층을 옮길 때 탈 것 고르기 + 확인 → "주차했어요".
// 한 화면에 할 일 하나(Luma). 실제 /plan과 저장된 목록은 건드리지 않아요.
import { useState } from "react";
import { Button, Card, Chip, Row, ScreenHeader, Section, SmallButton, Stat } from "@/components/ui";
import { Toast, useToast } from "@/components/toast";
import { MAX_STORES, MODE_LABEL, usePicks, useStoreSearch, type Mode } from "../plan-sample";

const MODE_HELP: Record<Mode, string> = {
  escalator_ok: "가까운 쪽으로 타요. 에스컬레이터는 한 층씩 옮겨요.",
  elevator_only: "유모차·휠체어·큰 짐이 있을 때 골라요.",
};

export default function PlanDraftB() {
  const [stepNo, setStepNo] = useState<1 | 2>(1);
  const [query, setQuery] = useState("");
  const search = useStoreSearch(query);
  const p = usePicks();
  const { toast, show } = useToast();

  if (stepNo === 2) {
    return (
      <main className="mx-auto grid w-full max-w-md content-start gap-10 px-6 pt-10 pb-28">
        <ScreenHeader title="층을 옮길 때 무엇을 탈까요?" sub="2 / 2단계" />

        <div className="grid gap-4" role="radiogroup" aria-label="층을 옮길 때">
          {(["escalator_ok", "elevator_only"] as const).map((m) => (
            <Chip
              key={m}
              role="radio"
              aria-checked={p.mode === m}
              selected={p.mode === m}
              onClick={() => p.setMode(m)}
              className="!justify-start !px-6 !py-4 text-left"
            >
              <span className="grid gap-1">
                <span>{MODE_LABEL[m]}</span>
                <span className="text-[14px] font-normal">{MODE_HELP[m]}</span>
              </span>
            </Chip>
          ))}
        </div>

        <Card>
          <p className="text-[14px] text-sub">고른 매장 {p.stores.length}곳</p>
          <p className="text-[16px]">{p.stores.map((s) => s.name).join(" · ")}</p>
          <Button kind="secondary" onSurface onClick={() => setStepNo(1)}>
            매장 다시 고르기
          </Button>
        </Card>

        <Button onClick={() => show("success", `${p.stores.length}곳으로 순서를 받으러 가요 (시안이라 넘어가지 않아요)`)}>주차했어요</Button>
        <Toast toast={toast} />
      </main>
    );
  }

  return (
    <main className="mx-auto grid w-full max-w-md content-start gap-10 px-6 pt-10 pb-28">
      <ScreenHeader title="어디를 들르나요?" sub="1 / 2단계 · 매장 이름으로 찾아 골라 주세요." />

      <Stat caption="고른 매장" value={p.stores.length} unit={`/ ${MAX_STORES}곳`} />

      {/* 고른 매장은 위에 칩으로: 무엇을 골랐는지 늘 먼저 보여요 */}
      {p.stores.length > 0 && (
        <div className="flex flex-wrap gap-2" aria-label="고른 매장">
          {p.stores.map((s) => (
            <Chip key={s.id} selected onClick={() => p.remove(s.id)} aria-label={`${s.name} 빼기`}>
              {s.name}
            </Chip>
          ))}
        </div>
      )}

      <Section title={<label htmlFor="plan-b-search">매장 찾기</label>}>
        <input
          id="plan-b-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="매장 이름 일부를 입력하세요"
          className="h-[52px] w-full rounded-button bg-surface px-4 text-[16px] placeholder:text-sub focus:outline-2 focus:outline-ink"
        />
        {search.status === "loading" && <p className="text-[14px] text-sub">찾는 중…</p>}
        {search.status === "error" && <p className="text-[14px] text-error">매장을 불러오지 못했어요. 잠시 뒤 다시 시도하세요.</p>}
        {search.status === "done" && search.stores.length === 0 && <p className="text-[14px] text-sub">검색 결과가 없어요.</p>}
        {search.status === "done" && search.stores.length > 0 && (
          <ul className="grid gap-2">
            {search.stores.map((s) => {
              const picked = p.ids.has(s.id);
              return (
                <Row
                  key={s.id}
                  title={s.name}
                  sub={`${s.floor} ${s.zone}`}
                  end={
                    <SmallButton onClick={() => p.toggle(s)} disabled={!picked && p.isFull}>
                      {picked ? "✓ 고름" : "고르기"}
                    </SmallButton>
                  }
                />
              );
            })}
          </ul>
        )}
      </Section>

      <div className="grid gap-2">
        <Button disabled={p.stores.length === 0} onClick={() => setStepNo(2)}>
          다음
        </Button>
        {p.stores.length === 0 && <p className="text-[14px] text-sub">매장을 한 곳 이상 고르면 누를 수 있어요.</p>}
        {p.isFull && <p className="text-[14px] text-sub">8곳을 다 골랐어요. 위 칩을 눌러 빼면 더 고를 수 있어요.</p>}
      </div>
      <Toast toast={toast} />
    </main>
  );
}
