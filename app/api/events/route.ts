import { getSupabase } from "@/lib/supabase";

// 지표용 익명 기록: POST /api/events
// - S5: stop_checked / stop_skipped (몇 번째 칸, 칸 종류)
// - S7: completed (전체 칸 수, 건너뛴 칸 수) / survey_answered (완주 질문 2개의 답)
// 매장 이름이나 주차 자리는 받지도 남기지도 않아요 (decisions.md D12).

const STEP_TYPES = ["elevator", "escalator", "store"] as const;

type Body = {
  deviceId?: unknown;
  kind?: unknown;
  stepIndex?: unknown;
  stepType?: unknown;
  stepCount?: unknown;
  skippedCount?: unknown;
  foundCarQuickly?: unknown;
  askedStaff?: unknown;
};

const isCount = (v: unknown): v is number => Number.isInteger(v) && (v as number) >= 0 && (v as number) <= 50;

function toPayload(body: Body): { kind: string; payload: Record<string, unknown> } | null {
  switch (body.kind) {
    case "stop_checked":
    case "stop_skipped": {
      if (!isCount(body.stepIndex)) return null;
      const stepType = STEP_TYPES.find((t) => t === body.stepType) ?? null;
      return { kind: body.kind, payload: { step_index: body.stepIndex, step_type: stepType } };
    }
    case "completed": {
      if (!isCount(body.stepCount) || !isCount(body.skippedCount) || body.skippedCount > body.stepCount) return null;
      return { kind: "completed", payload: { step_count: body.stepCount, skipped_count: body.skippedCount } };
    }
    case "survey_answered": {
      if (typeof body.foundCarQuickly !== "boolean" || typeof body.askedStaff !== "boolean") return null;
      return { kind: "survey_answered", payload: { found_car_quickly: body.foundCarQuickly, asked_staff: body.askedStaff } };
    }
    default:
      return null;
  }
}

export async function POST(request: Request) {
  let body: Body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "요청 형식이 올바르지 않아요." }, { status: 400 });
  }

  const deviceId = typeof body.deviceId === "string" ? body.deviceId : "";
  const event = toPayload(body);
  if (deviceId.length < 8 || deviceId.length > 64 || !event) {
    return Response.json({ error: "기록할 수 없는 값이에요." }, { status: 400 });
  }

  const { error } = await getSupabase()
    .from("events")
    .insert({ device_id: deviceId, kind: event.kind, payload: event.payload });

  if (error) return Response.json({ logged: false }, { status: 500 });
  return Response.json({ logged: true });
}
