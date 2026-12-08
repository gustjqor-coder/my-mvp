import { DoneView } from "./done-view";

// S7. 완주 화면 (/done)
// 상태: 답하기 전 / 답함

export default function DonePage() {
  return (
    <main className="mx-auto w-full max-w-md p-4">
      <h1 className="text-xl font-bold">수고했어요!</h1>
      <p className="mb-4 text-sm text-gray-500">차까지 잘 돌아왔어요. 짧은 질문 2개에 답해 주세요.</p>
      <DoneView />
    </main>
  );
}
