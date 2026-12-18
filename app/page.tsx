import { ButtonLink, Card, Screen, ScreenHeader } from "@/components/ui";

export default function Home() {
  return (
    <Screen>
      <ScreenHeader title="이쪽이요" sub="쇼핑몰 동선 짜기" />
      <Card>
        <p className="text-[18px] font-bold">들를 매장만 고르세요</p>
        <p className="text-[16px]">주차한 구역의 엘리베이터부터 내 차까지, 들를 순서를 알려 드려요.</p>
      </Card>
      <ButtonLink href="/plan">동선 짜기 시작</ButtonLink>
    </Screen>
  );
}
