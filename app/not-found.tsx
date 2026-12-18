import { ButtonLink, Card, Screen, ScreenHeader } from "@/components/ui";

// 없는 주소(404). Next.js 기본 화면(검은 바탕) 대신 앱과 같은 밝은 화면으로 보여 줘요.
// 빈·오류 상태 규칙: 카드 한 장에 한 문장 + 다음 행동 하나 (docs/design.md 6장)
export default function NotFound() {
  return (
    <Screen>
      <ScreenHeader title="찾는 화면이 없어요" sub="주소가 바뀌었거나 잘못 입력됐을 수 있어요." />
      <Card data-state="not-found">
        <p className="text-[16px]">처음 화면에서 다시 시작해 주세요.</p>
        <ButtonLink href="/" kind="secondary" onSurface>
          처음 화면으로
        </ButtonLink>
      </Card>
    </Screen>
  );
}
