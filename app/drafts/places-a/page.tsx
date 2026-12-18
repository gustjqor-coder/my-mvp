import { Suspense } from "react";
import { Screen, ScreenHeader } from "@/components/ui";
import { loadMall } from "../places-data";
import { PlacesA } from "./places-a";

// /places 시안 A — 종류 칩으로 거르는 층별 목록 (/drafts/places-a)
export default function PlacesDraftAPage() {
  return (
    <Screen>
      <ScreenHeader title="몰 장소 목록" sub="종류를 골라 층별로 봐요." />
      <Suspense fallback={<p className="text-[14px] text-sub">불러오는 중…</p>}>
        <Loader />
      </Suspense>
    </Screen>
  );
}

async function Loader() {
  const mall = await loadMall();
  if (!mall) return <p className="text-[14px] text-error">불러오지 못했어요. 잠시 뒤 다시 시도하세요.</p>;
  return <PlacesA mall={mall} />;
}
