import { PlanForm } from "./plan-form";

// S3. 들를 매장과 이동 수단 고르기 (/plan)
export default function PlanPage() {
  return (
    <main className="mx-auto w-full max-w-md p-4">
      <h1 className="text-xl font-bold">들를 매장 고르기</h1>
      <p className="mb-4 text-sm text-gray-500">
        몰에 가기 전에 들를 매장을 골라 두세요. 이 휴대폰에만 저장돼요.
      </p>
      <PlanForm />
    </main>
  );
}
