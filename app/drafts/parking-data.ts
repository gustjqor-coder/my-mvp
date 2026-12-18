// "순서 받기 전" 시안 A·B가 함께 쓰는 주차 구역 데이터예요. DB에서 읽기만 해요.
import { connection } from "next/server";
import { getSupabase } from "@/lib/supabase";

export type ParkingSpot = {
  id: number;
  name: string; // 예: 주차 P3
  floor: string; // 예: B2
  zone: string; // 예: P3구역
  elevator: string | null; // 같은 층에서 구역 수로 가장 가까운 엘리베이터 (D8 거리)
};

export async function loadParkingSpots(): Promise<ParkingSpot[] | null> {
  await connection();
  const supabase = getSupabase();
  const [zonesRes, placesRes] = await Promise.all([
    supabase.from("zones").select("id, floor, floor_level, name, order_no"),
    supabase.from("places").select("id, name, kind, zone_id").in("kind", ["parking", "elevator"]),
  ]);
  if (zonesRes.error || placesRes.error) return null;

  const zones = zonesRes.data ?? [];
  const zoneById = new Map(zones.map((z) => [z.id as number, z]));
  const zoneCount = (floor: string) => zones.filter((z) => z.floor === floor).length;
  const places = placesRes.data ?? [];

  return places
    .filter((p) => p.kind === "parking")
    .map((p) => {
      const z = zoneById.get(p.zone_id as number)!;
      const n = zoneCount(z.floor as string);
      let best: { name: string; d: number } | null = null;
      for (const e of places.filter((x) => x.kind === "elevator")) {
        const ez = zoneById.get(e.zone_id as number);
        if (!ez || ez.floor !== z.floor) continue;
        const diff = Math.abs((ez.order_no as number) - (z.order_no as number));
        const d = Math.min(diff, n - diff);
        if (!best || d < best.d) best = { name: e.name as string, d };
      }
      return {
        id: p.id as number,
        name: p.name as string,
        floor: z.floor as string,
        zone: z.name as string,
        elevator: best?.name ?? null,
        order: z.order_no as number,
      };
    })
    .sort((a, b) => a.floor.localeCompare(b.floor) || a.order - b.order)
    .map(({ id, name, floor, zone, elevator }) => ({ id, name, floor, zone, elevator }));
}
