// 디자인 실험실 (/drafts/lab) — docs/design.md를 정하는 동안 쓰는 시안 페이지예요. 실제 화면에는 연결하지 않아요.
// 고른 값 (Q1~Q9)
// 여백 넉넉하게 · 묶기 카드 바탕(면) · 모서리 둥글게 · 제목 크기 중간(24/18/16/14) · 숫자만 크게
// 주색은 핵심 버튼 + 선택된 것 · 보조 버튼 옅은 바탕 · 칸 표시 아이콘 + 글자 배지 · 결과 알림 아래 토스트

const T = {
  primary: "#02DDFF", // 주색: 바탕으로만. 위 글자는 text
  bg: "#FFFFFF",
  text: "#001114",
  sub: "#5B6670", // 보조 글자
  surface: "#F3F4F6", // 카드·보조 버튼 바탕
  badge: "#E5E7EB", // 들름 배지 바탕
  success: "#16A34A", // 시스템 색
  error: "#DC2626", // 시스템 색
  radiusCard: 16,
  radiusButton: 12,
  radiusBadge: 8,
  padCard: 24,
  gapItem: 16,
  gapSection: 40,
  buttonHeight: 52,
};

export default function LabPage() {
  return (
    <>
      <link
        rel="stylesheet"
        href="https://cdn.jsdelivr.net/gh/sun-typeface/SUIT@2/fonts/variable/woff2/SUIT-Variable.css"
        precedence="default"
      />
      <main
        className="min-h-screen w-full"
        style={{ background: T.bg, color: T.text, fontFamily: "'SUIT Variable', sans-serif" }}
      >
        <div className="mx-auto w-full max-w-md px-6 py-10" style={{ display: "grid", gap: T.gapSection }}>
          <header>
            <p className="text-[14px]" style={{ color: T.sub }}>
              디자인 실험실 · 3차 (Q1~Q9)
            </p>
            <h1 className="text-[24px] font-bold">이쪽이요 시안</h1>
          </header>

          <Section label="화면 — 진행 현황 (/route, 몰 안에서 다니는 중)">
            <ProgressScreen />
          </Section>

          <hr style={{ borderColor: T.surface }} />

          <Section label="버튼 — 핵심(주색) · 보조(옅은 바탕) · 비활성">
            <Button kind="primary">순서 받기</Button>
            <Button kind="secondary">건너뛰기</Button>
            <Button kind="primary" disabled>
              순서 받기 (주차 구역을 먼저 골라 주세요)
            </Button>
          </Section>

          <Section label="선택 (주색 = 선택된 것)">
            <div className="grid grid-cols-2" style={{ gap: 8 }}>
              <Chip>에스컬레이터도 괜찮아요</Chip>
              <Chip selected>엘리베이터만</Chip>
            </div>
          </Section>

          <Section label="숫자 (숫자만 크게)">
            <div className="grid grid-cols-2" style={{ gap: T.gapItem }}>
              <Stat value="3" unit="/ 8곳" caption="고른 매장" />
              <Stat value="2" unit="/ 5칸" caption="지나온 칸" />
            </div>
          </Section>

          <Section label="카드">
            <div style={{ background: T.surface, borderRadius: T.radiusCard, padding: T.padCard, display: "grid", gap: 8 }}>
              <p className="text-[14px]" style={{ color: T.sub }}>
                지금 가야 할 곳
              </p>
              <p className="text-[18px] font-bold">샘플 안경</p>
              <p className="text-[16px]">B1 D구역</p>
            </div>
          </Section>

          <Section label="표 한 줄 — 지금 · 들름 · 건너뜀 · 갈 곳">
            <Row index={3} name="샘플 안경" place="B1 D구역" status="current" />
            <Row index={2} name="샘플 신발" place="B1 B구역" status="visited" />
            <Row index={4} name="샘플 문구" place="B1 A구역" status="skipped" />
            <Row index={5} name="2번 엘리베이터" place="B1 C구역 → B2" status="todo" />
          </Section>

          <Section label="배지 (아이콘 + 글자)">
            <div className="flex flex-wrap" style={{ gap: 8 }}>
              <StatusBadge status="current" />
              <StatusBadge status="visited" />
              <StatusBadge status="skipped" />
              <StatusBadge status="todo" />
            </div>
          </Section>

          <Section label="결과 알림 (아래 토스트 · 3초 뒤 사라짐) — 실제로는 화면 아래에 떠요">
            <Toast tone="success">답이 잘 전달됐어요</Toast>
            <Toast tone="error">순서를 받지 못했어요. 잠시 뒤 다시 눌러 주세요</Toast>
          </Section>

          <p className="text-[12px]" style={{ color: T.sub }}>
            정보 기준일 12월 8일 · 현장 안내판이 우선이에요
          </p>
        </div>
      </main>
    </>
  );
}

type Status = "current" | "visited" | "skipped" | "todo";

// 진행 현황 화면: 위에서부터 숫자 카드 → 지금 가야 할 곳(핵심 버튼 1개) → 전체 순서 표 → 기준일 → 토스트
function ProgressScreen() {
  return (
    <div
      className="relative overflow-hidden"
      style={{ background: T.bg, borderRadius: 28, outline: `8px solid ${T.surface}`, padding: "32px 24px 96px" }}
    >
      <div style={{ display: "grid", gap: T.gapSection }}>
        <div style={{ display: "grid", gap: 8 }}>
          <p className="text-[14px]" style={{ color: T.sub }}>
            B2 P3구역에 주차 · 엘리베이터만
          </p>
          <h3 className="text-[24px] font-bold">들를 순서</h3>
        </div>

        <div className="grid grid-cols-2" style={{ gap: T.gapItem }}>
          <Stat value="2" unit="/ 5칸" caption="지나온 칸" />
          <Stat value="1" unit="/ 3곳" caption="남은 매장" />
        </div>

        <div style={{ background: T.surface, borderRadius: T.radiusCard, padding: T.padCard, display: "grid", gap: T.gapItem }}>
          <div style={{ display: "grid", gap: 4 }}>
            <p className="text-[14px]" style={{ color: T.sub }}>
              지금 가야 할 곳 · 3번째
            </p>
            <p className="text-[18px] font-bold">샘플 안경</p>
            <p className="text-[16px]">B1 D구역</p>
          </div>
          <Button kind="primary">들렀어요</Button>
          <Button kind="secondary" onSurface>
            건너뛰기
          </Button>
        </div>

        <div style={{ display: "grid", gap: 8 }}>
          <h4 className="text-[14px] font-semibold" style={{ color: T.sub }}>
            전체 순서
          </h4>
          <Row index={1} name="2번 엘리베이터" place="B2 P3구역 → B1" status="visited" />
          <Row index={2} name="샘플 신발" place="B1 B구역" status="skipped" />
          <Row index={3} name="샘플 안경" place="B1 D구역" status="current" />
          <Row index={4} name="2번 엘리베이터" place="B1 C구역 → B2" status="todo" />
          <Row index={5} name="내 차" place="B2 P3구역" status="todo" />
        </div>

        <p className="text-[12px]" style={{ color: T.sub }}>
          정보 기준일 12월 8일 · 현장 안내판이 우선이에요
        </p>
      </div>

      <div className="absolute" style={{ left: 24, right: 24, bottom: 24 }}>
        <Toast tone="success">2번째 칸을 건너뛰었어요</Toast>
      </div>
    </div>
  );
}

function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <section style={{ display: "grid", gap: T.gapItem }}>
      <h2 className="text-[14px] font-semibold" style={{ color: T.sub }}>
        {label}
      </h2>
      {children}
    </section>
  );
}

// onSurface: 회색 카드(surface) 안에 놓인 보조 버튼은 흰 바탕으로 바꿔서 카드와 구분돼요.
function Button({
  kind,
  disabled,
  onSurface,
  children,
}: {
  kind: "primary" | "secondary";
  disabled?: boolean;
  onSurface?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      className="w-full px-4 text-[16px] font-semibold disabled:opacity-40"
      style={{
        height: T.buttonHeight,
        background: kind === "primary" ? T.primary : onSurface ? T.bg : T.surface,
        color: T.text,
        borderRadius: T.radiusButton,
      }}
    >
      {children}
    </button>
  );
}

function Chip({ selected, children }: { selected?: boolean; children: React.ReactNode }) {
  return (
    <span
      className="flex items-center justify-center py-3 text-[16px] font-semibold"
      style={{ background: selected ? T.primary : T.surface, borderRadius: T.radiusButton }}
    >
      {selected && <span className="mr-1">✓</span>}
      {children}
    </span>
  );
}

function Stat({ value, unit, caption }: { value: string; unit: string; caption: string }) {
  return (
    <div style={{ background: T.surface, borderRadius: T.radiusCard, padding: T.padCard }}>
      <p className="text-[14px]" style={{ color: T.sub }}>
        {caption}
      </p>
      <p>
        <span className="text-[28px] font-bold leading-none">{value}</span>
        <span className="ml-1 text-[14px]" style={{ color: T.sub }}>
          {unit}
        </span>
      </p>
    </div>
  );
}

function Row({ index, name, place, status }: { index: number; name: string; place: string; status: Status }) {
  const current = status === "current";
  return (
    <div
      className="flex items-center"
      style={{
        background: current ? T.primary : T.surface,
        borderRadius: T.radiusCard,
        padding: `${T.gapItem}px ${T.padCard}px`,
        gap: T.gapItem,
      }}
    >
      <span className="w-6 text-[14px]" style={{ color: current ? T.text : T.sub }}>
        {index}
      </span>
      <span className="flex-1">
        <span className={`block text-[16px] ${current ? "font-bold" : "font-semibold"}`}>{name}</span>
        <span className="block text-[14px]" style={{ color: current ? T.text : T.sub }}>
          {place}
        </span>
      </span>
      <StatusBadge status={status} />
    </div>
  );
}

const BADGE: Record<Status, { icon: string; label: string; bg: string; color: string }> = {
  current: { icon: "→", label: "지금", bg: T.bg, color: T.text },
  visited: { icon: "✓", label: "들름", bg: T.badge, color: T.text },
  skipped: { icon: "–", label: "건너뜀", bg: T.bg, color: T.sub },
  todo: { icon: "·", label: "갈 곳", bg: T.bg, color: T.sub },
};

function StatusBadge({ status }: { status: Status }) {
  const b = BADGE[status];
  return (
    <span
      className="inline-flex items-center px-3 py-1 text-[14px] font-semibold"
      style={{ background: b.bg, color: b.color, borderRadius: T.radiusBadge, gap: 4 }}
    >
      <span aria-hidden>{b.icon}</span>
      {b.label}
    </span>
  );
}

function Toast({ tone, children }: { tone: "success" | "error"; children: React.ReactNode }) {
  return (
    <div
      role="status"
      className="flex items-center px-4 py-3 text-[14px] font-semibold"
      style={{ background: T.text, color: T.bg, borderRadius: T.radiusButton, gap: 8 }}
    >
      <span
        aria-hidden
        className="inline-flex h-5 w-5 items-center justify-center rounded-full text-[12px]"
        style={{ background: tone === "success" ? T.success : T.error, color: T.bg }}
      >
        {tone === "success" ? "✓" : "!"}
      </span>
      {children}
    </div>
  );
}
