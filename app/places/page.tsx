import { Suspense } from "react";
import { Card, EmptyState, InfoDate, Screen, ScreenHeader, Section } from "@/components/ui";
import { KIND_LABEL, loadMall } from "@/lib/mall";

// S2. 몰 장소 목록 (/places) — 몰 안내판처럼 "층 → 구역 카드" (2026-12-18 시안 B, /drafts/places-b)
// 구역마다 카드 한 장: 구역 글자를 크게, 매장 이름, 엘리베이터·에스컬레이터·화장실·주차는 배지로 모아요(D2).
// 상태: 불러오는 중 / 목록 / 데이터 없음 (+ 불러오기 실패)
export default function PlacesPage() {
  return (
    <Screen>
      <ScreenHeader title="몰 안내판" sub="층마다 구역별로 무엇이 있는지 봐요." />
      <Suspense fallback={<p data-state="loading" className="text-[14px] text-sub">불러오는 중…</p>}>
        <Board />
      </Suspense>
    </Screen>
  );
}

async function Board() {
  // 대시보드에서 고친 내용이 새로고침하면 바로 보이도록, 요청마다 새로 읽어요(loadMall 안의 connection).
  const mall = await loadMall();
  if (!mall) {
    return (
      <p data-state="error" className="text-[14px] text-error">
        불러오지 못했어요. 잠시 뒤 다시 시도하세요.
      </p>
    );
  }
  if (mall.count === 0) {
    return (
      <div data-state="empty">
        <EmptyState message="아직 넣은 장소가 없어요." />
      </div>
    );
  }

  return (
    <div data-state="list" className="grid gap-10">
      {mall.floors.map((f) => (
        <Section key={f.floor} title={f.floor}>
          <div className="grid gap-4">
            {f.zones
              .filter((z) => z.places.length > 0)
              .map((z) => {
                const stores = z.places.filter((p) => p.kind === "store");
                const extras = z.places.filter((p) => p.kind !== "store");
                return (
                  <Card key={z.id}>
                    <p>
                      <span className="text-[28px] font-bold leading-none">{z.name.replace("구역", "")}</span>
                      <span className="ml-1 text-[14px] text-sub">구역 · {f.floor}</span>
                    </p>
                    {stores.length > 0 && <p className="text-[16px] font-semibold">{stores.map((s) => s.name).join(" · ")}</p>}
                    {extras.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {extras.map((p) => (
                          <span key={p.id} className="rounded-badge bg-white px-3 py-1 text-[14px] font-semibold">
                            {p.kind === "toilet" || p.kind === "parking" ? KIND_LABEL[p.kind] : p.name}
                          </span>
                        ))}
                      </div>
                    )}
                  </Card>
                );
              })}
          </div>
        </Section>
      ))}
      <InfoDate date={mall.latest} />
    </div>
  );
}
