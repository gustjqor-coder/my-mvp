// 간략 층 지도: 공식 지도 좌표(x, y)로 장소를 점으로 찍고, 지금 위치 → 다음 갈 곳을 화살표로 이어요.
// 지도 좌표는 오른쪽이 x+, 아래쪽이 y+, 위쪽이 북측이에요. 휴대폰 방향과는 상관없어요(나침반 아님).
// 색: 지금 위치 = ink 점, 다음 갈 곳 = secondary 원 + ink 테두리, 들를 매장 = secondary 점, 나머지 = line 점.
// 주색(primary)은 쓰지 않아요.

export type PlanPoint = { x: number; y: number; kind: string; name: string };
type XY = { x: number; y: number };

/** 층마다 점이 있는 범위에 맞춰 확대해요. 너무 납작하지 않게 높이는 너비의 45% 이상으로 둬요. */
function fit(pts: XY[]) {
  const xs = pts.map((p) => p.x);
  const ys = pts.map((p) => p.y);
  let x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const pad = Math.max(x1 - x0, y1 - y0) * 0.08 + 150;
  x0 -= pad; x1 += pad; y0 -= pad; y1 += pad;
  const minH = (x1 - x0) * 0.45;
  if (y1 - y0 < minH) {
    const c = (y0 + y1) / 2;
    y0 = c - minH / 2;
    y1 = c + minH / 2;
  }
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}

export function FloorPlan({
  points,
  from,
  to,
  marked = [],
  label,
  caption,
}: {
  points: PlanPoint[];
  from?: XY | null;
  to?: (XY & { name: string }) | null;
  /** secondary로 칠할 매장 이름 */
  marked?: string[];
  label: string;
  caption?: string;
}) {
  const BOX = fit([...points, ...(from ? [from] : []), ...(to ? [to] : [])]);
  const k = BOX.w / 4000; // 화면에서 같은 크기로 보이게 점·선 크기를 범위에 맞춰요
  const r = 34 * k;
  const arrow = from && to ? shorten(from, to, 120 * k) : null;
  return (
    <figure className="grid gap-2" data-floor-plan>
      <div className="overflow-hidden rounded-card border border-line bg-white">
        <svg viewBox={`${BOX.x} ${BOX.y} ${BOX.w} ${BOX.h}`} className="h-auto w-full" role="img" aria-label={label}>
          <defs>
            <marker id="plan-arrow" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4" markerHeight="4" orient="auto">
              <path d="M0 0 L10 5 L0 10 z" className="fill-ink" />
            </marker>
          </defs>
          {/* 북쪽 표시 */}
          <text x={BOX.x + 80 * k} y={BOX.y + 220 * k} fontSize={190 * k} className="fill-sub font-extrabold">
            N↑
          </text>
          {points.map((p, i) => {
            const isMarked = p.kind === "store" && marked.includes(p.name);
            return (
              <circle
                key={i}
                cx={p.x}
                cy={p.y}
                r={p.kind === "store" ? r * 1.4 : r}
                className={isMarked ? "fill-secondary stroke-ink" : p.kind === "store" ? "fill-line" : "fill-badge"}
                strokeWidth={isMarked ? 10 * k : 0}
                data-point-kind={p.kind}
              />
            );
          })}
          {arrow && (
            <line
              x1={arrow.a.x}
              y1={arrow.a.y}
              x2={arrow.b.x}
              y2={arrow.b.y}
              className="stroke-ink"
              strokeWidth={28 * k}
              strokeDasharray={`${70 * k} ${50 * k}`}
              strokeLinecap="round"
              markerEnd="url(#plan-arrow)"
            />
          )}
          {to && (
            <g data-plan="to">
              <circle cx={to.x} cy={to.y} r={110 * k} className="fill-secondary stroke-ink" strokeWidth={22 * k} />
            </g>
          )}
          {from && (
            <g data-plan="from">
              <circle cx={from.x} cy={from.y} r={130 * k} className="fill-ink/15" />
              <circle cx={from.x} cy={from.y} r={70 * k} className="fill-ink stroke-white" strokeWidth={22 * k} />
            </g>
          )}
        </svg>
      </div>
      {caption && <figcaption className="text-[12px] text-sub">{caption}</figcaption>}
    </figure>
  );
}

/** 화살표가 점과 겹치지 않게 양 끝을 조금 줄여요 */
function shorten(a: XY, b: XY, by: number) {
  const d = Math.hypot(b.x - a.x, b.y - a.y);
  if (d < by * 3) return { a, b };
  const ux = (b.x - a.x) / d;
  const uy = (b.y - a.y) / d;
  return { a: { x: a.x + ux * by, y: a.y + uy * by }, b: { x: b.x - ux * by * 1.3, y: b.y - uy * by * 1.3 } };
}

const DIRS = ["북쪽", "북동쪽", "동쪽", "남동쪽", "남쪽", "남서쪽", "서쪽", "북서쪽"];

/** 지도 기준 방향(12시 = 북쪽, 시계 방향 각도)과 8방위 이름 */
export function bearing(from: XY, to: XY) {
  const deg = ((Math.atan2(to.x - from.x, -(to.y - from.y)) * 180) / Math.PI + 360) % 360;
  return { deg, word: DIRS[Math.round(deg / 45) % 8] };
}

/** 나의 찾기처럼 큰 화살표 하나. 지도 위쪽(북쪽) 기준으로 돌아가요. */
export function DirectionDial({ deg, size = 64 }: { deg: number; size?: number }) {
  return (
    <span
      className="flex shrink-0 items-center justify-center rounded-full border border-ink bg-white"
      style={{ width: size, height: size }}
      aria-hidden
      data-dial={Math.round(deg)}
    >
      <svg viewBox="0 0 24 24" style={{ width: size * 0.55, height: size * 0.55, transform: `rotate(${deg}deg)` }}>
        <path d="M12 2 L19 20 L12 16 L5 20 Z" className="fill-ink" />
      </svg>
    </span>
  );
}
