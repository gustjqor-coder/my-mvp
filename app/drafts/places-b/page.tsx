import { Suspense } from "react";
import { Card, EmptyState, InfoDate, Screen, ScreenHeader, Section } from "@/components/ui";
import { KIND_LABEL, loadMall } from "../places-data";

// /places 시안 B — 몰 안내판처럼 "층 → 구역 카드" (/drafts/places-b)
// 구역마다 카드 한 장: 매장 이름을 위에, 엘리베이터·에스컬레이터·화장실·주차는 카드 아래 "편의시설" 한 줄로 모아요.
// 현장 안내판(층·구역)과 같은 말로 읽히게 하는 게 목표예요(D2). 실제 /places는 건드리지 않아요.
export default function PlacesDraftBPage() {
  return (
    <Screen>
      <ScreenHeader title="몰 안내판" sub="층마다 구역별로 무엇이 있는지 봐요." />
      <Suspense fallback={<p className="text-[14px] text-sub">불러오는 중…</p>}>
        <Board />
      </Suspense>
    </Screen>
  );
}

async function Board() {
  const mall = await loadMall();
  if (!mall) return <p className="text-[14px] text-error">불러오지 못했어요. 잠시 뒤 다시 시도하세요.</p>;
  if (mall.count === 0) return <EmptyState message="아직 넣은 장소가 없어요." />;

  return (
    <div className="grid gap-10">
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
