import { getSupabase } from "@/lib/supabase";

// S5. 칸 체크 기록: POST /api/events
// 받는 값: 기기 번호, 종류(들렀어요 / 건너뛰기), 몇 번째 칸인지, 칸 종류
// 매장 이름이나 주차 자리는 받지도 남기지도 않아요 (decisions.md D12).

const ALLOWED_KINDS = ["stop_checked", "stop_skipped"] as const;
const STEP_TYPES = ["elevator", "escalator", "store"] as const;

export async function POST(request: Request) {
  let body: { deviceId?: unknown; kind?: unknown; stepIndex?: unknown; stepType?: unknown };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "요청 형식이 올바르지 않아요." }, { status: 400 });
  }

  const deviceId = typeof body.deviceId === "string" ? body.deviceId : "";
  const kind = ALLOWED_KINDS.find((k) => k === body.kind);
  const stepIndex = Number.isInteger(body.stepIndex) ? (body.stepIndex as number) : -1;
  const stepType = STEP_TYPES.find((t) => t === body.stepType) ?? null;

  if (deviceId.length < 8 || deviceId.length > 64 || !kind || stepIndex < 0 || stepIndex > 50) {
    return Response.json({ error: "기록할 수 없는 값이에요." }, { status: 400 });
  }

  const { error } = await getSupabase()
    .from("events")
    .insert({ device_id: deviceId, kind, payload: { step_index: stepIndex, step_type: stepType } });

  if (error) return Response.json({ logged: false }, { status: 500 });
  return Response.json({ logged: true });
}
