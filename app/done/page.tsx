import { Screen } from "@/components/ui";
import { DoneView } from "./done-view";

// S7. 완주 화면 (/done)
// 상태: 답하기 전 / 답함 / 아직 도착 전("차에 도착했어요"를 누르지 않고 주소로 바로 들어옴)

export default function DonePage() {
  return (
    <Screen>
      <DoneView />
    </Screen>
  );
}
