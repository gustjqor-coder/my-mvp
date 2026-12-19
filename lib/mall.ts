// /places가 쓰는 몰 데이터예요. DB에서 읽기만 해요 (위층 먼저 → 구역 순서 → 이름).
import { connection } from "next/server";
import { getSupabase } from "@/lib/supabase";

export type Kind = "store" | "toilet" | "elevator" | "escalator" | "parking";

export const KIND_LABEL: Record<Kind, string> = {
  store: "매장",
  toilet: "화장실",
  elevator: "엘리베이터",
  escalator: "에스컬레이터",
  parking: "주차 구역",
};

export type PlaceItem = { id: number; name: string; kind: Kind; x: number | null; y: number | null };
export type ZoneGroup = { id: number; name: string; places: PlaceItem[] };
export type FloorGroup = { floor: string; zones: ZoneGroup[] };
export type MallData = { floors: FloorGroup[]; latest: string | null; count: number };

export async function loadMall(): Promise<MallData | null> {
  await connection();
  const supabase = getSupabase();
  const [zonesRes, placesRes] = await Promise.all([
    supabase.from("zones").select("id, floor, floor_level, name, order_no, updated_on"),
    supabase.from("places").select("id, name, kind, zone_id, x, y, updated_on"),
  ]);
  if (zonesRes.error || placesRes.error) return null;
  const zones = [...(zonesRes.data ?? [])].sort(
    (a, b) => (b.floor_level as number) - (a.floor_level as number) || (a.order_no as number) - (b.order_no as number),
  );
  const places = placesRes.data ?? [];
  const floors: FloorGroup[] = [];
  for (const z of zones) {
    let f = floors.find((x) => x.floor === z.floor);
    if (!f) floors.push((f = { floor: z.floor as string, zones: [] }));
    f.zones.push({
      id: z.id as number,
      name: z.name as string,
      places: places
        .filter((p) => p.zone_id === z.id)
        .map((p) => ({
          id: p.id as number,
          name: p.name as string,
          kind: p.kind as Kind,
          x: (p.x as number | null) ?? null,
          y: (p.y as number | null) ?? null,
        }))
        .sort((a, b) => a.name.localeCompare(b.name, "ko")),
    });
  }
  const latest =
    [...zones.map((z) => z.updated_on as string), ...places.map((p) => p.updated_on as string)].sort().at(-1) ?? null;
  return { floors, latest, count: places.length };
}
