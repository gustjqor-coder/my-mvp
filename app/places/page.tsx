import { Suspense } from "react";
import { Card, EmptyState, FloorTitle, InfoDate, LoadError, Loading, Screen, ScreenHeader, Section } from "@/components/ui";
import { RetryButton } from "@/components/retry";
import { FloorPlan } from "@/components/floor-plan";
import { StoreLogo } from "@/components/store-logo";
import { Photo } from "@/components/photo";
import corridor from "@/public/photos/coex-mall-corridor.jpg";
import { KIND_LABEL, loadMall } from "@/lib/mall";

// S2. 몰 장소 목록 (/places) — 몰 안내판처럼 "층 → 구역 카드" (2026-12-18 시안 B, /drafts/places-b)
// 구역마다 카드 한 장: 구역 글자를 크게, 매장 이름, 엘리베이터·에스컬레이터·화장실·주차는 배지로 모아요(D2).
// 상태: 불러오는 중 / 목록 / 데이터 없음 (+ 불러오기 실패)
export default function PlacesPage() {
  return (
    <Screen>
      <ScreenHeader title="몰 안내판" sub="층마다 구역별로 무엇이 있는지 봐요." />
      <Photo src={corridor} alt="코엑스몰 지하 통로와 위쪽 길 안내 표지판" credit="스타필드 코엑스몰 통로 · 사진 Striker9498 (CC0)" ratio="16/9" priority />
      <Suspense fallback={<Loading />}>
        <Board />
      </Suspense>
    </Screen>
  );
}

async function Board() {
  // 대시보드에서 고친 내용이 새로고침하면 바로 보이도록, 요청마다 새로 읽어요(loadMall 안의 connection).
  const mall = await loadMall();
  if (!mall) {
    return <LoadError message="몰 정보를 불러오지 못했어요." action={<RetryButton />} />;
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
        <Section key={f.floor} title={<FloorTitle floor={f.floor} label={`구역 ${f.zones.filter((z) => z.places.length > 0).length}곳`} />}>
          {f.zones.some((z) => z.places.some((p) => p.x !== null)) && (
            <FloorPlan
              points={f.zones.flatMap((z) =>
                z.places.flatMap((p) => (p.x !== null && p.y !== null ? [{ x: p.x, y: p.y, kind: p.kind, name: p.name }] : [])),
              )}
              marked={f.zones.flatMap((z) => z.places.filter((p) => p.kind === "store").map((p) => p.name))}
              label={`${f.floor} 간략 지도`}
              caption={
                f.zones.some((z) => z.places.some((p) => p.kind === "parking"))
                  ? "점이 엘리베이터와 그 앞 주차 구역이에요. 주차장 위치는 가정이에요."
                  : "연한 점이 매장, 회색 점이 엘리베이터·에스컬레이터·화장실이에요. 위쪽이 북쪽이에요."
              }
            />
          )}
          <div className="grid gap-2">
            {f.zones
              .filter((z) => z.places.length > 0)
              .map((z) => {
                const stores = z.places.filter((p) => p.kind === "store");
                const extras = z.places.filter((p) => p.kind !== "store");
                return (
                  <Card key={z.id}>
                    <p>
                      <span className="text-[28px] font-extrabold leading-none">{z.name.replace("구역", "")}</span>
                      <span className="ml-1 text-[14px] text-sub">구역 · {f.floor}</span>
                    </p>
                    {stores.length > 0 && (
                      <ul className="grid gap-2">
                        {stores.map((s) => (
                          <li key={s.id} className="flex items-center gap-2 text-[16px] font-semibold">
                            <StoreLogo name={s.name} size={28} />
                            {s.name}
                          </li>
                        ))}
                      </ul>
                    )}
                    {extras.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {extras.map((p) => (
                          <span key={p.id} className="rounded-badge border border-line px-3 py-1 text-[14px] font-semibold">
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
