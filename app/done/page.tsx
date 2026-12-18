import { Screen, ScreenHeader } from "@/components/ui";
import { DoneView } from "./done-view";

// S7. 완주 화면 (/done)
// 상태: 답하기 전 / 답함

export default function DonePage() {
  return (
    <Screen>
      <ScreenHeader title="수고했어요!" sub="차까지 잘 돌아왔어요. 짧은 질문 2개에 답해 주세요." />
      <DoneView />
    </Screen>
  );
}
