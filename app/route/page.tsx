import { Suspense } from "react";
import { connection } from "next/server";
import { getSupabase } from "@/lib/supabase";
import { LoadError, Loading, Screen, ScreenHeader } from "@/components/ui";
import { RetryButton } from "@/components/retry";
import { RouteView, type ParkingOption } from "./route-view";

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
    supabase.from("places").select("id, name, zone_id").eq("kind", "parking"),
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
  const options: ParkingOption[] = (placesRes.data ?? [])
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

  // 지금 층 지도용: 층 → 구역 이름 (한 바퀴 순서)
  const floorZones: Record<string, string[]> = {};
  for (const z of [...(zonesRes.data ?? [])].sort((a, b) => (a.order_no as number) - (b.order_no as number))) {
    (floorZones[z.floor as string] ??= []).push(z.name as string);
  }

  return <RouteView parkingOptions={options} floorZones={floorZones} />;
}
