import { Screen, ScreenHeader } from "@/components/ui";
import { PlanForm } from "./plan-form";

// S3. 들를 매장과 이동 수단 고르기 (/plan)
export default function PlanPage() {
  return (
    <Screen>
      <ScreenHeader title="들를 매장 고르기" sub="몰에 가기 전에 들를 매장을 골라 두세요. 이 휴대폰에만 저장돼요." />
      <PlanForm />
    </Screen>
  );
}
