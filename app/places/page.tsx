import { Suspense } from "react";
import { connection } from "next/server";
import { getSupabase } from "@/lib/supabase";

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
    <main className="mx-auto w-full max-w-md p-4">
      <h1 className="text-xl font-bold">몰 장소 목록</h1>
      <p className="mb-4 text-sm text-gray-500">층 → 구역 순서로 보여 줘요.</p>
      <Suspense fallback={<p data-state="loading">불러오는 중…</p>}>
        <PlacesList />
      </Suspense>
    </main>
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
      <p data-state="error" className="text-red-600">
        불러오지 못했어요: {(zonesRes.error ?? placesRes.error)?.message}
      </p>
    );
  }

  const zones = (zonesRes.data ?? []) as Zone[];
  const places = (placesRes.data ?? []) as Place[];

  if (places.length === 0) {
    return <p data-state="empty">아직 넣은 장소가 없어요.</p>;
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
    <div data-state="list">
      {floors.map((floor) => (
        <section key={floor} className="mb-4">
          <h2 className="mb-1 border-b font-semibold">{floor}</h2>
          <ul className="space-y-1 text-sm">
            {sortedZones
              .filter((z) => z.floor === floor)
              .flatMap((z) =>
                places
                  .filter((p) => p.zone_id === z.id)
                  .sort((a, b) => a.name.localeCompare(b.name, "ko"))
                  .map((p) => (
                    <li key={p.id}>
                      {zoneById.get(p.zone_id)?.floor} {z.name} · {p.name} · {KIND_LABEL[p.kind]}
                    </li>
                  )),
              )}
          </ul>
        </section>
      ))}
      <p className="mt-6 text-xs text-gray-500">
        정보 기준일 {formatDate(latest)} · 현장 안내판이 우선이에요
      </p>
    </div>
  );
}

function formatDate(isoDate?: string) {
  if (!isoDate) return "-";
  const [, m, d] = isoDate.split("-");
  return `${Number(m)}월 ${Number(d)}일`;
}
