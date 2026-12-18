import { Screen } from "@/components/ui";
import { PlanForm } from "./plan-form";

// S3. 들를 매장과 이동 수단 고르기 (/plan) — 두 단계: 매장 고르기 → 이동 수단 고르기
export default function PlanPage() {
  return (
    <Screen>
      <PlanForm />
    </Screen>
  );
}
