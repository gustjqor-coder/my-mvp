import { Suspense } from "react";
import { connection } from "next/server";
import { getSupabase } from "@/lib/supabase";
import { RouteView, type ParkingOption } from "./route-view";

// S4. 들를 순서 받기 (/route)
// 상태: 주차 구역 안 고름 / 계산 중 / 순서 나옴 / 고른 매장 없음

export default function RoutePage() {
  return (
    <main className="mx-auto w-full max-w-md p-4">
      <h1 className="text-xl font-bold">들를 순서 받기</h1>
      <p className="mb-4 text-sm text-gray-500">차를 세운 구역을 고르면 엘리베이터부터 차까지 순서를 알려 줘요.</p>
      <Suspense fallback={<p data-route-state="loading-parking">주차 구역을 불러오는 중…</p>}>
        <ParkingLoader />
      </Suspense>
    </main>
  );
}

async function ParkingLoader() {
  await connection();
  const supabase = getSupabase();
  const [zonesRes, placesRes] = await Promise.all([
    supabase.from("zones").select("id, floor, floor_level, name, order_no"),
    supabase.from("places").select("id, name, zone_id").eq("kind", "parking"),
  ]);
  if (zonesRes.error || placesRes.error) {
    return <p className="text-red-600">주차 구역을 불러오지 못했어요. 잠시 뒤 다시 시도하세요.</p>;
  }

  const zoneById = new Map((zonesRes.data ?? []).map((z) => [z.id as number, z]));
  const options: ParkingOption[] = (placesRes.data ?? [])
    .map((p) => {
      const z = zoneById.get(p.zone_id as number);
      return {
        id: p.id as number,
        label: z ? `${z.floor} ${z.name} · ${p.name}` : (p.name as string),
        sort: z ? [-(z.floor_level as number), z.order_no as number] : [0, 0],
      };
    })
    .sort((a, b) => a.sort[0] - b.sort[0] || a.sort[1] - b.sort[1])
    .map(({ id, label }) => ({ id, label }));

  return <RouteView parkingOptions={options} />;
}
