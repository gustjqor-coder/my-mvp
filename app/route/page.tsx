import { Suspense } from "react";
import { connection } from "next/server";
import { getSupabase } from "@/lib/supabase";
import { LoadError, Loading, Screen, ScreenHeader } from "@/components/ui";
import { RetryButton } from "@/components/retry";
import { RouteView, type ParkingOption } from "./route-view";
import type { PlanPoint } from "@/components/floor-plan";
import type { PickedStore } from "@/lib/plan-storage";

// S4. 들를 순서 받기 (/route)
// 상태: 주차 구역 안 고름 / 계산 중 / 순서 나옴 / 고른 매장 없음

export default function RoutePage() {
  return (
    <Screen>
      <Suspense
        fallback={
          <>
            <ScreenHeader title="들를 순서" />
            <Loading />
          </>
        }
      >
        <ParkingLoader />
      </Suspense>
    </Screen>
  );
}

async function ParkingLoader() {
  await connection();
  const supabase = getSupabase();
  const [zonesRes, placesRes] = await Promise.all([
    supabase.from("zones").select("id, floor, floor_level, name, order_no"),
    supabase.from("places").select("id, name, kind, zone_id, x, y"),
  ]);
  if (zonesRes.error || placesRes.error) {
    return (
      <>
        <ScreenHeader title="들를 순서" />
        <LoadError message="주차 구역을 불러오지 못했어요." action={<RetryButton />} />
      </>
    );
  }

  const zoneById = new Map((zonesRes.data ?? []).map((z) => [z.id as number, z]));
  const allPlaces = placesRes.data ?? [];
  const options: ParkingOption[] = allPlaces
    .filter((p) => p.kind === "parking")
    .map((p) => {
      const z = zoneById.get(p.zone_id as number);
      return {
        id: p.id as number,
        label: z ? `${z.floor} ${z.name} · ${p.name}` : (p.name as string),
        floor: z ? (z.floor as string) : "",
        zone: z ? (z.name as string) : (p.name as string),
        sort: z ? [-(z.floor_level as number), z.order_no as number] : [0, 0],
      };
    })
    .sort((a, b) => a.sort[0] - b.sort[0] || a.sort[1] - b.sort[1])
    .map(({ id, label, floor, zone }) => ({ id, label, floor, zone }));

  // 간략 지도용: 층 → 위치가 있는 장소들
  const floorPoints: Record<string, PlanPoint[]> = {};
  for (const p of allPlaces) {
    const z = zoneById.get(p.zone_id as number);
    if (!z || p.x === null || p.y === null) continue;
    (floorPoints[z.floor as string] ??= []).push({
      x: p.x as number,
      y: p.y as number,
      kind: p.kind as string,
      name: p.name as string,
    });
  }

  // 저장된 계획을 지금 매장 번호에 맞추는 데 써요 (몰 데이터를 다시 넣으면 번호가 바뀌어요)
  const stores: PickedStore[] = allPlaces.flatMap((p) => {
    const z = zoneById.get(p.zone_id as number);
    return p.kind === "store" && z
      ? [{ id: p.id as number, name: p.name as string, floor: z.floor as string, zone: z.name as string }]
      : [];
  });

  return <RouteView parkingOptions={options} floorPoints={floorPoints} stores={stores} />;
}
