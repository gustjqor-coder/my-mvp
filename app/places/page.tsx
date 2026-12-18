import { Suspense } from "react";
import { connection } from "next/server";
import { getSupabase } from "@/lib/supabase";
import { EmptyState, InfoDate, Row, Screen, ScreenHeader, Section } from "@/components/ui";

// S2. 몰 데이터 확인용 목록 (/places)
// 상태: 불러오는 중 / 목록 / 데이터 없음 (+ 불러오기 실패)

type Zone = {
  id: number;
  floor: string;
  floor_level: number;
  name: string;
  order_no: number;
  updated_on: string;
};

type Place = {
  id: number;
  name: string;
  kind: "store" | "toilet" | "elevator" | "escalator" | "parking";
  zone_id: number;
  updated_on: string;
};

const KIND_LABEL: Record<Place["kind"], string> = {
  store: "매장",
  toilet: "화장실",
  elevator: "엘리베이터",
  escalator: "에스컬레이터",
  parking: "주차 구역",
};

export default function PlacesPage() {
  return (
    <Screen>
      <ScreenHeader title="몰 장소 목록" sub="층 → 구역 순서로 보여 줘요." />
      <Suspense fallback={<p data-state="loading" className="text-[14px] text-sub">불러오는 중…</p>}>
        <PlacesList />
      </Suspense>
    </Screen>
  );
}

async function PlacesList() {
  // 대시보드에서 고친 내용이 새로고침하면 바로 보이도록, 요청마다 새로 읽어요.
  await connection();

  const supabase = getSupabase();
  const [zonesRes, placesRes] = await Promise.all([
    supabase.from("zones").select("id, floor, floor_level, name, order_no, updated_on"),
    supabase.from("places").select("id, name, kind, zone_id, updated_on"),
  ]);

  if (zonesRes.error || placesRes.error) {
    return (
      <p data-state="error" className="text-[14px] text-error">
        불러오지 못했어요: {(zonesRes.error ?? placesRes.error)?.message}
      </p>
    );
  }

  const zones = (zonesRes.data ?? []) as Zone[];
  const places = (placesRes.data ?? []) as Place[];

  if (places.length === 0) {
    return (
      <div data-state="empty">
        <EmptyState message="아직 넣은 장소가 없어요." />
      </div>
    );
  }

  // 층(위층 먼저) → 구역 순서 → 장소 이름 순으로 정렬해요.
  const zoneById = new Map(zones.map((z) => [z.id, z]));
  const sortedZones = [...zones].sort(
    (a, b) => b.floor_level - a.floor_level || a.order_no - b.order_no,
  );
  const floors = [...new Set(sortedZones.map((z) => z.floor))];

  const latest = [...zones.map((z) => z.updated_on), ...places.map((p) => p.updated_on)]
    .sort()
    .at(-1);

  return (
    <div data-state="list" className="grid gap-10">
      {floors.map((floor) => (
        <Section key={floor} title={floor}>
          <ul className="grid gap-2">
            {sortedZones
              .filter((z) => z.floor === floor)
              .flatMap((z) =>
                places
                  .filter((p) => p.zone_id === z.id)
                  .sort((a, b) => a.name.localeCompare(b.name, "ko"))
                  .map((p) => (
                    <Row
                      key={p.id}
                      title={p.name}
                      sub={`${zoneById.get(p.zone_id)?.floor} ${z.name} · ${KIND_LABEL[p.kind]}`}
                    />
                  )),
              )}
          </ul>
        </Section>
      ))}
      <InfoDate date={latest} />
    </div>
  );
}
