import type { NextRequest } from "next/server";
import { getSupabase } from "@/lib/supabase";

// S3. 매장 검색: /api/stores?q=검색어
// places 중 kind = store 인 매장만 돌려줘요. 검색어가 없으면 전체 매장을 보여 줘요.

type Row = {
  id: number;
  name: string;
  zone: { floor: string; floor_level: number; name: string; order_no: number } | null;
};

export async function GET(request: NextRequest) {
  const q = (request.nextUrl.searchParams.get("q") ?? "").trim().slice(0, 40);

  let query = getSupabase()
    .from("places")
    .select("id, name, zone:zones(floor, floor_level, name, order_no)")
    .eq("kind", "store")
    .limit(60);

  if (q) {
    // 검색어 안의 %, _, \ 는 특수문자로 쓰이지 않게 막아요.
    const escaped = q.replace(/[\\%_]/g, (c) => `\\${c}`);
    query = query.ilike("name", `%${escaped}%`);
  }

  const { data, error } = await query;
  if (error) {
    return Response.json({ error: "매장을 불러오지 못했어요." }, { status: 500 });
  }

  const stores = ((data ?? []) as unknown as Row[])
    .filter((r) => r.zone)
    .sort(
      (a, b) =>
        b.zone!.floor_level - a.zone!.floor_level ||
        a.zone!.order_no - b.zone!.order_no ||
        a.name.localeCompare(b.name, "ko"),
    )
    .map((r) => ({ id: r.id, name: r.name, floor: r.zone!.floor, zone: r.zone!.name }));

  return Response.json({ stores });
}
