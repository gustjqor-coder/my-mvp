// 공통 화면 부품 — docs/design.md 5장 (컴포넌트)
import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

/** 화면 틀: 좌우 24px, 최대 너비 448px, 구역 사이 40px */
export function Screen({ children }: { children: ReactNode }) {
  return <main className="mx-auto grid w-full max-w-md content-start gap-10 px-6 pt-10 pb-28">{children}</main>;
}

/**
 * 화면 위 잉크색 띠 (스타일 B): 화면 제목(30/800, 화면당 1개)과 보조 설명(14).
 * 화면의 맨 첫 부품으로 놓아요. 좌우·위 여백을 덮어 화면 끝까지 닿아요.
 * eyebrow: 제목 위 작은 주색 글자 · children: 띠 안에 넣을 숫자 칸 등
 */
export function ScreenHeader({
  title,
  sub,
  eyebrow,
  children,
}: {
  title: string;
  sub?: ReactNode;
  eyebrow?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header className="-mx-6 -mt-10 grid gap-3 bg-ink px-6 pt-10 pb-8 text-white sm:rounded-b-card">
      {eyebrow && <p className="text-[12px] font-bold tracking-[0.08em] text-secondary">{eyebrow}</p>}
      <h1 className="whitespace-pre-line text-[30px] font-extrabold leading-[1.15] tracking-[-0.03em]">{title}</h1>
      {sub && <p className="text-[14px] leading-[1.5] text-white/70">{sub}</p>}
      {children && <div className="mt-2">{children}</div>}
    </header>
  );
}

/** 띠 안의 숫자 칸: 반투명 칸에 숫자만 크게(28) + 단위 14 */
export function BandStat({ caption, value, unit }: { caption: string; value: ReactNode; unit: string }) {
  return (
    <p className="rounded-card border border-white/20 px-4 py-3">
      <span className="block text-[12px] text-white/70">{caption}</span>
      <span className="text-[28px] font-extrabold leading-tight tabular-nums">{value}</span>
      <span className="ml-1 text-[14px] text-white/70">{unit}</span>
    </p>
  );
}

/** 층 표지: 몰 안내판처럼 짙은 네모에 B2·1F. done이면 다 지나온 층(옅게) */
export function Floor({ floor, done }: { floor: string; done?: boolean }) {
  return (
    <span
      className={`flex h-10 min-w-10 shrink-0 items-center justify-center rounded-floor px-2 text-[14px] font-extrabold tracking-[-0.02em] ${
        done ? "bg-surface text-sub" : "bg-ink text-white"
      }`}
    >
      {floor}
    </span>
  );
}

/** 층 구역 제목: 층 표지 + 한 줄 설명 */
export function FloorTitle({ floor, label, done }: { floor: string; label?: ReactNode; done?: boolean }) {
  return (
    <span className="flex items-center gap-3">
      <Floor floor={floor} done={done} />
      {label && <span className="text-[14px] font-bold text-ink">{label}</span>}
    </span>
  );
}

/** 구역: 작은 제목 + 항목 사이 8px */
export function Section({ title, children }: { title?: ReactNode; children: ReactNode }) {
  return (
    <section className="grid gap-2">
      {title && <h2 className="pb-1 text-[14px] font-bold text-ink">{title}</h2>}
      {children}
    </section>
  );
}

/** 카드: 옅은 회색 바탕 위의 흰 면, 선 없음, 모서리 20, 안쪽 24 */
export function Card({ className = "", ...props }: ComponentProps<"div">) {
  return <div className={`grid gap-4 rounded-card bg-surface p-6 ${className}`} {...props} />;
}

type ButtonKind = "primary" | "secondary" | "dark";

/**
 * 알약 모양 버튼, 높이 56.
 * primary: 주색(화면당 1개) · dark: 잉크색(주색 칸 바로 아래의 주 행동, 예: 들렀어요)
 * secondary: 흰 바탕. 흰 카드 안에 놓이면 onSurface로 테두리만(면 위에 면을 겹치지 않아요)
 */
function buttonClass(kind: ButtonKind, onSurface?: boolean) {
  const look =
    kind === "primary" ? "bg-primary text-ink font-bold" : kind === "dark" ? "bg-ink text-white font-bold" : onSurface ? "border border-line bg-transparent text-ink font-semibold" : "bg-surface text-ink font-semibold";
  return `flex h-[56px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-button px-6 text-[16px] ${look} disabled:opacity-40`;
}

/** 주색 링크 버튼 오른쪽의 → 원 (다음 화면으로 간다는 표시) */
function Arrow() {
  return (
    <span className="-mr-4 ml-auto flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ink text-white" aria-hidden>
      →
    </span>
  );
}

export function Button({
  kind = "primary",
  onSurface,
  className = "",
  ...props
}: ComponentProps<"button"> & { kind?: ButtonKind; onSurface?: boolean }) {
  return <button type="button" className={`${buttonClass(kind, onSurface)} ${className}`} {...props} />;
}

export function ButtonLink({
  kind = "primary",
  onSurface,
  className = "",
  children,
  ...props
}: ComponentProps<typeof Link> & { kind?: ButtonKind; onSurface?: boolean }) {
  if (kind !== "primary") {
    return (
      <Link className={`${buttonClass(kind, onSurface)} ${className}`} {...props}>
        {children}
      </Link>
    );
  }
  // 주색 링크: 글자는 왼쪽, → 원은 오른쪽
  return (
    <Link className={`${buttonClass(kind, onSurface)} justify-start ${className}`} {...props}>
      {children}
      <Arrow />
    </Link>
  );
}

/** 선택 칩: 고르면 주색 바탕 + ✓ */
export function Chip({
  selected,
  children,
  className = "",
  ...props
}: ComponentProps<"button"> & { selected: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={props.role ? undefined : selected}
      className={`flex min-h-[56px] items-center justify-center gap-1 rounded-button px-4 py-3 text-center text-[16px] font-semibold text-ink disabled:opacity-40 ${
        selected ? "bg-secondary" : "bg-surface"
      } ${className}`}
      {...props}
    >
      {selected && <span aria-hidden>✓</span>}
      {children}
    </button>
  );
}

/** 숫자 카드: 흰 카드에 숫자만 크게(28/800) + 단위 14 */
export function Stat({ caption, value, unit }: { caption: string; value: ReactNode; unit: string }) {
  return (
    <div className="rounded-card bg-surface p-6">
      <p className="text-[14px] text-sub">{caption}</p>
      <p className="mt-1">
        <span className="text-[28px] font-extrabold leading-none tabular-nums">{value}</span>
        <span className="ml-1 text-[14px] text-sub">{unit}</span>
      </p>
    </div>
  );
}

export type StepStatus = "current" | "visited" | "skipped" | "todo";

const BADGE: Record<StepStatus, { icon: string; label: string; cls: string }> = {
  current: { icon: "→", label: "지금", cls: "border-ink text-ink" },
  visited: { icon: "✓", label: "들름", cls: "border-line text-ink" },
  skipped: { icon: "–", label: "건너뜀", cls: "border-line text-sub" },
  todo: { icon: "·", label: "갈 곳", cls: "border-line text-sub" },
};

/** 칸 상태 배지: 아이콘 + 글자 (색만으로 구분하지 않아요) */
export function StatusBadge({ status }: { status: StepStatus }) {
  const b = BADGE[status];
  return (
    <span className={`inline-flex shrink-0 items-center gap-1 rounded-badge border px-3 py-1 text-[12px] font-bold ${b.cls}`}>
      <span aria-hidden>{b.icon}</span>
      {b.label}
    </span>
  );
}

/** 표 한 줄: 흰 카드. 번호 원 · 이름/위치 · 오른쪽 끝(배지나 작은 버튼). highlight면 주색 바탕, dim이면 지나온 칸(옅게) */
export function Row({
  index,
  title,
  sub,
  end,
  lead,
  highlight,
  dim,
  ...props
}: Omit<ComponentProps<"li">, "title"> & {
  index?: ReactNode;
  /** 제목 앞 그림 (매장 로고 등) */
  lead?: ReactNode;
  title: ReactNode;
  sub?: ReactNode;
  end?: ReactNode;
  highlight?: boolean;
  dim?: boolean;
}) {
  return (
    <li
      className={`flex items-center gap-3 rounded-card p-4 ${highlight ? "bg-primary" : "bg-surface"} ${dim ? "opacity-60" : ""}`}
      {...props}
    >
      {index !== undefined && (
        <span
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[14px] font-extrabold tabular-nums ${
            highlight ? "border border-ink text-ink" : "border border-line text-ink"
          }`}
        >
          {index}
        </span>
      )}
      {lead}
      <span className="min-w-0 flex-1">
        <span className={`block text-[16px] ${highlight ? "font-extrabold" : "font-bold"}`}>{title}</span>
        {sub && <span className={`block text-[14px] ${highlight ? "text-ink" : "text-sub"}`}>{sub}</span>}
      </span>
      {end}
    </li>
  );
}

/** 표 안의 작은 보조 버튼 (고르기, 빼기 등) */
export function SmallButton({ className = "", ...props }: ComponentProps<"button">) {
  return (
    <button
      type="button"
      className={`shrink-0 rounded-badge border border-line px-4 py-2 text-[14px] font-semibold text-ink disabled:opacity-40 ${className}`}
      {...props}
    />
  );
}

/** 빈 상태·오류 상태: 카드 한 장에 한 문장 + 다음 행동 하나 */
export function EmptyState({ message, action }: { message: ReactNode; action?: ReactNode }) {
  return (
    <Card>
      <p className="text-[16px]">{message}</p>
      {action}
    </Card>
  );
}

/** 로딩 상태: 내용 자리에 "불러오는 중…" 한 줄 (docs/design.md 6장) */
export function Loading({ text = "불러오는 중…" }: { text?: string }) {
  return (
    <p data-state="loading" role="status" className="text-[14px] text-sub">
      {text}
    </p>
  );
}

/** 불러오기 실패: 카드 한 장에 한 문장 + 다음 행동 하나 */
export function LoadError({ message, action }: { message: ReactNode; action: ReactNode }) {
  return (
    <Card data-state="error">
      <p className="text-[16px]">{message}</p>
      {action}
    </Card>
  );
}

/** 정보 기준일 줄 (D4) */
export function InfoDate({ date }: { date: string | null | undefined }) {
  return <p className="text-[12px] text-sub">정보 기준일 {formatDate(date)} · 현장 안내판이 우선이에요</p>;
}

export function formatDate(isoDate?: string | null) {
  if (!isoDate) return "-";
  const [, m, d] = isoDate.split("-");
  return `${Number(m)}월 ${Number(d)}일`;
}

/** 지금 몰 정보에 없어서 계획에서 뺀 매장을 한 줄로 알려 줘요 */
export function DroppedNote({ names }: { names: string[] }) {
  if (names.length === 0) return null;
  return (
    <p className="rounded-card border border-line px-4 py-3 text-[14px] text-sub" data-dropped-note>
      지금 몰 정보에 없는 매장 {names.length}곳({names.join(" · ")})을 목록에서 뺐어요.
    </p>
  );
}
