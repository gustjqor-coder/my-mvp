import { Suspense } from "react";
import { Screen, ScreenHeader } from "@/components/ui";
import { loadParkingSpots } from "../parking-data";
import { StartA } from "./start-a";

// "순서 받기 전" 시안 A — 주차 구역을 큰 타일로 고르기 (/drafts/start-a)
export default function StartDraftAPage() {
  return (
    <Screen>
      <Suspense fallback={<ScreenHeader title="어디에 주차했나요?" sub="주차 구역을 불러오는 중…" />}>
        <Loader />
      </Suspense>
    </Screen>
  );
}

async function Loader() {
  const spots = await loadParkingSpots();
  if (!spots) return <p className="text-[14px] text-error">주차 구역을 불러오지 못했어요. 잠시 뒤 다시 시도하세요.</p>;
  return <StartA spots={spots} />;
}
