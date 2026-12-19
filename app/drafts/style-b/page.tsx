// 스타일 시안 B — "몰 안내 사인"
// 실제 쇼핑몰 안내판·엘리베이터 표지처럼 층(B2·1F)을 짙은 네모 표지로 크게 보여 줘요.
// 화면 맨 위에 잉크색 띠 하나로 서비스 얼굴을 만들고, 주색은 "지금"과 주 버튼에만 또렷하게 써요.
//
// 제안 토큰 (고르면 docs/design.md 4장을 이 값으로 바꿔요)
//   색: ink #001114 · sub #5B6670 · canvas #F4F5F6(바탕) · card #FFFFFF · primary #02DDFF
//   글자: 제목 30/800(자간 -3%) · 본문 16 · 보조 14 · 층 표지 14/800
//   모서리: 카드 20 · 층 표지 10 · 버튼 999(알약)   버튼 높이 56
import { GROUPS, HOW, PASSED, STORES_LEFT, STORES_TOTAL, SUB, TOTAL, type Look } from "../style-sample";

function Phone({ name, children }: { name: string; children: React.ReactNode }) {
  return (
    <section className="grid content-start gap-3">
      <p className="text-[12px] font-semibold text-sub">{name}</p>
      <div className="mx-auto w-full max-w-[390px] overflow-hidden rounded-[28px] bg-[#F4F5F6]">{children}</div>
    </section>
  );
}

function Floor({ floor, dim }: { floor: string; dim?: boolean }) {
  return (
    <span
      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] text-[14px] font-extrabold tracking-[-0.02em] ${
        dim ? "bg-white text-sub" : "bg-ink text-white"
      }`}
    >
      {floor}
    </span>
  );
}

function Band({ eyebrow, title, sub }: { eyebrow: string; title: string; sub: string }) {
  return (
    <header className="grid gap-3 bg-ink px-6 pt-10 pb-8 text-white">
      <p className="text-[12px] font-bold tracking-[0.08em] text-primary">{eyebrow}</p>
      <h1 className="whitespace-pre-line text-[30px] font-extrabold leading-[1.15] tracking-[-0.03em]">{title}</h1>
      <p className="text-[14px] leading-[1.5] text-white/70">{sub}</p>
    </header>
  );
}

function Pill({ children }: { children: React.ReactNode }) {
  return (
    <span className="flex h-[56px] w-full items-center justify-between rounded-full bg-primary pr-2 pl-6 text-[16px] font-bold text-ink">
      {children}
      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-ink text-white" aria-hidden>
        →
      </span>
    </span>
  );
}

function Home() {
  return (
    <>
      <Band eyebrow="이쪽이요 →" title={"들를 곳만 고르면\n순서는 저희가"} sub="주차한 곳의 엘리베이터부터 내 차까지 한 칸씩 안내해요." />
      <div className="grid gap-8 px-6 pt-6 pb-10">
        <div className="flex items-center gap-4 rounded-[20px] bg-white p-4">
          <Floor floor="B1" />
          <span className="min-w-0 flex-1">
            <span className="block text-[14px] text-sub">다니던 동선 · {PASSED}/{TOTAL}칸</span>
            <span className="block text-[16px] font-bold">1번 엘리베이터 타고 1F로</span>
          </span>
          <span className="shrink-0 rounded-full bg-[#F4F5F6] px-3 py-2 text-[14px] font-semibold">이어서</span>
        </div>

        <section className="grid gap-3">
          <p className="text-[14px] font-bold">이렇게 써요</p>
          <ol className="grid gap-2">
            {HOW.map((h, i) => (
              <li key={i} className="flex items-center gap-4 rounded-[20px] bg-white p-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F4F5F6] text-[16px] font-extrabold">
                  {i + 1}
                </span>
                <span>
                  <span className="block text-[16px] font-bold">{h.title}</span>
                  <span className="block text-[14px] text-sub">{h.sub}</span>
                </span>
              </li>
            ))}
          </ol>
        </section>

        <Pill>동선 짜기 시작</Pill>
      </div>
    </>
  );
}

const MARK: Record<Look, string> = { visited: "✓ 들름", skipped: "건너뜀", current: "지금", todo: "" };

function Route() {
  return (
    <>
      <div className="grid gap-5 bg-ink px-6 pt-10 pb-6 text-white">
        <div className="grid gap-2">
          <h1 className="text-[30px] font-extrabold tracking-[-0.03em]">들를 순서</h1>
          <p className="text-[14px] text-white/70">{SUB}</p>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <p className="rounded-[16px] bg-white/10 px-4 py-3">
            <span className="block text-[12px] text-white/70">지나온 칸</span>
            <span className="text-[28px] font-extrabold tabular-nums">{PASSED}</span>
            <span className="ml-1 text-[14px] text-white/70">/ {TOTAL}</span>
          </p>
          <p className="rounded-[16px] bg-white/10 px-4 py-3">
            <span className="block text-[12px] text-white/70">남은 매장</span>
            <span className="text-[28px] font-extrabold tabular-nums">{STORES_LEFT}</span>
            <span className="ml-1 text-[14px] text-white/70">/ {STORES_TOTAL}</span>
          </p>
        </div>
      </div>

      <div className="grid gap-6 px-6 pt-6 pb-10">
        {GROUPS.map((g) => {
          const done = g.steps.every((s) => s.look === "visited" || s.look === "skipped");
          return (
            <section key={g.start} className="grid gap-2">
              <div className="flex items-center gap-3">
                <Floor floor={g.floor} dim={done} />
                <p className="text-[14px] font-bold">{g.start === 0 ? "출발" : `${g.steps.filter((s) => s.type === "store").length}곳 들러요`}</p>
              </div>
              <ol className="grid gap-2">
                {g.steps.map((s, j) => {
                  const cur = s.look === "current";
                  return (
                    <li
                      key={j}
                      className={`flex items-center gap-3 rounded-[20px] p-4 ${cur ? "bg-primary" : "bg-white"} ${
                        s.look === "visited" || s.look === "skipped" ? "opacity-60" : ""
                      }`}
                    >
                      <span className="min-w-0 flex-1">
                        <span className={`block text-[16px] ${cur ? "font-extrabold" : "font-semibold"}`}>{s.title}</span>
                        <span className={`block text-[14px] ${cur ? "text-ink" : "text-sub"}`}>{s.zone}</span>
                      </span>
                      {MARK[s.look] && (
                        <span className={`shrink-0 rounded-full px-3 py-1 text-[12px] font-bold ${cur ? "bg-ink text-white" : "bg-[#F4F5F6] text-sub"}`}>
                          {MARK[s.look]}
                        </span>
                      )}
                    </li>
                  );
                })}
              </ol>
            </section>
          );
        })}

        <div className="grid grid-cols-3 gap-2">
          <span className="flex h-[56px] items-center justify-center rounded-full bg-white text-[16px] font-semibold">건너뛰기</span>
          <span className="col-span-2 flex h-[56px] items-center justify-center rounded-full bg-ink text-[16px] font-bold text-white">
            들렀어요
          </span>
        </div>
      </div>
    </>
  );
}

export default function StyleB() {
  return (
    <main className="mx-auto grid max-w-[880px] gap-10 px-6 py-10">
      <header className="grid gap-2">
        <p className="text-[12px] font-semibold text-sub">스타일 시안 B</p>
        <h1 className="text-[28px] font-extrabold tracking-[-0.02em]">몰 안내 사인</h1>
        <p className="text-[14px] text-sub">층을 짙은 네모 표지로 · 화면 위 잉크색 띠 · 알약 모양 버튼 · 주색은 &quot;지금&quot;과 주 버튼에만</p>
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
