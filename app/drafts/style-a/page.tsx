// 스타일 시안 A — "정돈된 흰 화면"
// 회색 면을 걷어 내고 흰 바탕 + 얇은 선으로 정리해요. 주색(#02DDFF)은 넓은 면 대신
// 진행 막대·현재 점 같은 작은 표시에만 쓰고, 가장 중요한 버튼은 짙은 잉크색으로 눌러 줘요.
//
// 제안 토큰 (고르면 docs/design.md 4장을 이 값으로 바꿔요)
//   색: ink #001114 · sub #5B6670 · line #E6E8EB · canvas #FFFFFF · primary #02DDFF(작은 표시만)
//   글자: 제목 28/800(자간 -2%) · 본문 16 · 보조 14 · 라벨 12/600(자간 +4%)
//   모서리: 카드 20 · 버튼 14 · 알약 999   버튼 높이 56
import { GROUPS, HOW, PASSED, STORES_LEFT, STORES_TOTAL, SUB, TOTAL, type Look } from "../style-sample";

const LABEL = "text-[12px] font-semibold tracking-[0.04em] text-sub";

function Phone({ name, children }: { name: string; children: React.ReactNode }) {
  return (
    <section className="grid content-start gap-3">
      <p className={LABEL}>{name}</p>
      <div className="mx-auto w-full max-w-[390px] overflow-hidden rounded-[28px] border border-[#E6E8EB] bg-white">
        <div className="grid content-start gap-10 px-6 pt-10 pb-10">{children}</div>
      </div>
    </section>
  );
}

function Title({ title, sub }: { title: string; sub?: string }) {
  return (
    <header className="grid gap-2">
      <h1 className="text-[28px] font-extrabold leading-[1.2] tracking-[-0.02em]">{title}</h1>
      {sub && <p className="text-[14px] leading-[1.5] text-sub">{sub}</p>}
    </header>
  );
}

function PrimaryButton({ children }: { children: React.ReactNode }) {
  return (
    <span className="flex h-[56px] w-full items-center justify-center gap-2 rounded-[14px] bg-ink text-[16px] font-semibold text-white">
      {children}
      <span aria-hidden>→</span>
    </span>
  );
}

function Home() {
  return (
    <>
      <div className="flex items-center justify-between gap-4 rounded-[20px] border border-[#E6E8EB] px-5 py-4">
        <span className="min-w-0">
          <span className="flex items-center gap-2 text-[14px] font-semibold">
            <span className="h-2 w-2 rounded-full bg-primary" aria-hidden />
            다니던 동선이 있어요
          </span>
          <span className="mt-1 block text-[14px] text-sub">
            {PASSED} / {TOTAL}칸 · 지금 1번 엘리베이터
          </span>
        </span>
        <span className="shrink-0 text-[14px] font-semibold underline underline-offset-4">이어서 보기</span>
      </div>

      <Title title="이쪽이요" sub="들를 매장만 고르면, 주차한 곳의 엘리베이터부터 내 차까지 순서를 알려 줘요." />

      <section className="grid gap-4">
        <p className={LABEL}>이렇게 써요</p>
        <ol className="grid">
          {HOW.map((h, i) => (
            <li key={i} className="flex gap-4 border-t border-[#E6E8EB] py-4 last:border-b">
              <span className="w-6 shrink-0 text-[14px] font-semibold tabular-nums text-sub">0{i + 1}</span>
              <span>
                <span className="block text-[16px] font-semibold">{h.title}</span>
                <span className="mt-1 block text-[14px] text-sub">{h.sub}</span>
              </span>
            </li>
          ))}
        </ol>
      </section>

      <PrimaryButton>동선 짜기 시작</PrimaryButton>
    </>
  );
}

function Dot({ look }: { look: Look }) {
  if (look === "current") return <span className="mt-1 h-4 w-4 shrink-0 rounded-full border-4 border-primary bg-ink" aria-hidden />;
  if (look === "visited")
    return (
      <span className="mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-ink text-[10px] text-white" aria-hidden>
        ✓
      </span>
    );
  return <span className="mt-1 h-4 w-4 shrink-0 rounded-full border-2 border-[#C9CED3] bg-white" aria-hidden />;
}

const LOOK_LABEL: Record<Look, string> = { visited: "들름", skipped: "건너뜀", current: "지금", todo: "" };

function Route() {
  const pct = Math.round((PASSED / TOTAL) * 100);
  return (
    <>
      <Title title="들를 순서" sub={SUB} />

      <section className="grid gap-3">
        <div className="flex items-baseline justify-between">
          <p className="text-[14px] text-sub">
            <span className="text-[28px] font-extrabold tabular-nums tracking-[-0.02em] text-ink">{PASSED}</span> / {TOTAL}칸 지남
          </p>
          <p className="text-[14px] text-sub">
            남은 매장 <span className="font-semibold text-ink">{STORES_LEFT}</span> / {STORES_TOTAL}
          </p>
        </div>
        <div className="h-1 overflow-hidden rounded-full bg-[#E6E8EB]" aria-hidden>
          <div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
        </div>
      </section>

      {GROUPS.map((g) => (
        <section key={g.start} className="grid gap-2">
          <p className={LABEL}>
            {g.floor}
            {g.start === 0 ? " · 출발" : ""}
          </p>
          <ol className="grid">
            {g.steps.map((s, j) => {
              const cur = s.look === "current";
              return (
                <li
                  key={j}
                  className={`flex gap-4 rounded-[16px] py-3 ${cur ? "border border-ink bg-white px-4" : "px-4"} ${
                    s.look === "skipped" ? "opacity-50" : ""
                  }`}
                >
                  <Dot look={s.look} />
                  <span className="min-w-0 flex-1">
                    <span className={`block text-[16px] ${cur ? "font-bold" : "font-medium"} ${s.look === "skipped" ? "line-through" : ""}`}>
                      {s.title}
                    </span>
                    <span className="block text-[14px] text-sub">
                      {s.floor} {s.zone}
                    </span>
                  </span>
                  {LOOK_LABEL[s.look] && (
                    <span className={`self-center text-[12px] font-semibold ${cur ? "rounded-full bg-primary px-2 py-1 text-ink" : "text-sub"}`}>
                      {LOOK_LABEL[s.look]}
                    </span>
                  )}
                </li>
              );
            })}
          </ol>
        </section>
      ))}

      <div className="grid grid-cols-3 gap-2 border-t border-[#E6E8EB] pt-4">
        <span className="flex h-[56px] items-center justify-center rounded-[14px] border border-[#E6E8EB] text-[16px] font-semibold">
          건너뛰기
        </span>
        <span className="col-span-2 flex h-[56px] items-center justify-center rounded-[14px] bg-ink text-[16px] font-semibold text-white">
          들렀어요
        </span>
      </div>
    </>
  );
}

export default function StyleA() {
  return (
    <main className="mx-auto grid max-w-[880px] gap-10 px-6 py-10">
      <header className="grid gap-2">
        <p className={LABEL}>스타일 시안 A</p>
        <h1 className="text-[28px] font-extrabold tracking-[-0.02em]">정돈된 흰 화면</h1>
        <p className="text-[14px] text-sub">회색 면 대신 흰 바탕과 얇은 선 · 주색은 작은 표시에만 · 중요한 버튼은 잉크색</p>
      </header>
      <div className="grid gap-10 md:grid-cols-2">
        <Phone name="첫 화면">
          <Home />
        </Phone>
        <Phone name="/route 진행 중">
          <Route />
        </Phone>
      </div>
    </main>
  );
}
