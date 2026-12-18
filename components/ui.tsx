// 공통 화면 부품 — docs/design.md 5장 (컴포넌트)
import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

/** 화면 틀: 좌우 24px, 최대 너비 448px, 구역 사이 40px */
export function Screen({ children }: { children: ReactNode }) {
  return <main className="mx-auto grid w-full max-w-md content-start gap-10 px-6 pt-10 pb-28">{children}</main>;
}

/** 화면 제목(24/700, 화면당 1개)과 보조 설명(14) */
export function ScreenHeader({ title, sub }: { title: string; sub?: ReactNode }) {
  return (
    <header className="grid gap-2">
      <h1 className="text-[24px] font-bold leading-tight">{title}</h1>
      {sub && <p className="text-[14px] text-sub">{sub}</p>}
    </header>
  );
}

/** 구역: 작은 제목 + 항목 사이 16px */
export function Section({ title, children }: { title?: ReactNode; children: ReactNode }) {
  return (
    <section className="grid gap-4">
      {title && <h2 className="text-[14px] font-semibold text-sub">{title}</h2>}
      {children}
    </section>
  );
}

/** 카드: 회색 면, 선 없음, 모서리 16, 안쪽 24 */
export function Card({ className = "", ...props }: ComponentProps<"div">) {
  return <div className={`grid gap-4 rounded-card bg-surface p-6 ${className}`} {...props} />;
}

type ButtonKind = "primary" | "secondary";

/** primary: 주색(화면당 1개) · secondary: 옅은 바탕. 카드 안에 놓이면 onSurface로 흰 바탕 */
function buttonClass(kind: ButtonKind, onSurface?: boolean) {
  const bg = kind === "primary" ? "bg-primary" : onSurface ? "bg-white" : "bg-surface";
  return `flex h-[52px] w-full items-center justify-center whitespace-nowrap rounded-button px-4 text-[16px] font-semibold text-ink ${bg} disabled:opacity-40`;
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
  ...props
}: ComponentProps<typeof Link> & { kind?: ButtonKind; onSurface?: boolean }) {
  return <Link className={`${buttonClass(kind, onSurface)} ${className}`} {...props} />;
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
      className={`flex min-h-[52px] items-center justify-center gap-1 rounded-button px-3 py-3 text-center text-[16px] font-semibold text-ink disabled:opacity-40 ${
        selected ? "bg-primary" : "bg-surface"
      } ${className}`}
      {...props}
    >
      {selected && <span aria-hidden>✓</span>}
      {children}
    </button>
  );
}

/** 숫자 카드: 숫자만 크게(28) + 단위 14 */
export function Stat({ caption, value, unit }: { caption: string; value: ReactNode; unit: string }) {
  return (
    <div className="rounded-card bg-surface p-6">
      <p className="text-[14px] text-sub">{caption}</p>
      <p className="mt-1">
        <span className="text-[28px] font-bold leading-none">{value}</span>
        <span className="ml-1 text-[14px] text-sub">{unit}</span>
      </p>
    </div>
  );
}

export type StepStatus = "current" | "visited" | "skipped" | "todo";

const BADGE: Record<StepStatus, { icon: string; label: string; cls: string }> = {
  current: { icon: "→", label: "지금", cls: "bg-white text-ink" },
  visited: { icon: "✓", label: "들름", cls: "bg-badge text-ink" },
  skipped: { icon: "–", label: "건너뜀", cls: "bg-white text-sub" },
  todo: { icon: "·", label: "갈 곳", cls: "bg-white text-sub" },
};

/** 칸 상태 배지: 아이콘 + 글자 (색만으로 구분하지 않아요) */
export function StatusBadge({ status }: { status: StepStatus }) {
  const b = BADGE[status];
  return (
    <span className={`inline-flex shrink-0 items-center gap-1 rounded-badge px-3 py-1 text-[14px] font-semibold ${b.cls}`}>
      <span aria-hidden>{b.icon}</span>
      {b.label}
    </span>
  );
}

/** 표 한 줄: 번호 · 이름/위치 · 오른쪽 끝(배지나 작은 버튼). highlight면 주색 바탕 */
export function Row({
  index,
  title,
  sub,
  end,
  highlight,
  ...props
}: Omit<ComponentProps<"li">, "title"> & {
  index?: ReactNode;
  title: ReactNode;
  sub?: ReactNode;
  end?: ReactNode;
  highlight?: boolean;
}) {
  return (
    <li className={`flex items-center gap-4 rounded-card px-6 py-4 ${highlight ? "bg-primary" : "bg-surface"}`} {...props}>
      {index !== undefined && <span className={`w-5 shrink-0 text-[14px] ${highlight ? "text-ink" : "text-sub"}`}>{index}</span>}
      <span className="min-w-0 flex-1">
        <span className={`block text-[16px] ${highlight ? "font-bold" : "font-semibold"}`}>{title}</span>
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
      className={`shrink-0 rounded-badge bg-white px-3 py-2 text-[14px] font-semibold text-ink disabled:opacity-40 ${className}`}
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
