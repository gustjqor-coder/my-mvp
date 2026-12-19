import type { Metadata } from "next";
import { Screen } from "@/components/ui";
import { HomeView } from "./home-view";

// 실제 서비스 첫 화면이에요. 처음 온 사람용 소개(랜딩)는 /intro에 따로 있어요.
const TITLE = "이쪽이요 · 코엑스몰 동선 짜기";
const DESCRIPTION = "들를 매장만 고르면, 주차한 곳의 엘리베이터부터 내 차까지 들를 순서를 정해 드려요. 가입 없이 바로 써요.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  openGraph: { title: TITLE, description: DESCRIPTION, type: "website", locale: "ko_KR", siteName: "이쪽이요" },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
};

export default function Home() {
  return (
    <Screen>
      <HomeView />
    </Screen>
  );
}
