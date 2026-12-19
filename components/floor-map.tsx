// 한 층 한 바퀴 지도 (우리 구역 데이터로 그려요, 외부 지도 이미지 없음)
// 구역은 order_no 순서대로, 12시 방향(북측 가운데)부터 시계 방향으로 놓여요.
// 색: 지금 구역 = ink(흰 글자) / 들를 구역 = secondary / 나머지 = surface + line 테두리.
// 주색(primary)은 쓰지 않아요 — 한 화면의 주색 한 곳은 다른 곳(지금 칸, 다음 버튼)이 써요.

const SIZE = 200;
const C = SIZE / 2;
const R_OUT = 94;
const R_IN = 60;
const GAP_DEG = 2.5;

function point(r: number, deg: number) {
  const rad = ((deg - 90) * Math.PI) / 180;
  return [C + r * Math.cos(rad), C + r * Math.sin(rad)] as const;
}

function segment(start: number, end: number) {
  const [x1, y1] = point(R_OUT, start);
  const [x2, y2] = point(R_OUT, end);
  const [x3, y3] = point(R_IN, end);
  const [x4, y4] = point(R_IN, start);
  const large = end - start > 180 ? 1 : 0;
  return `M${x1} ${y1} A${R_OUT} ${R_OUT} 0 ${large} 1 ${x2} ${y2} L${x3} ${y3} A${R_IN} ${R_IN} 0 ${large} 0 ${x4} ${y4} Z`;
}

const short = (zone: string) => zone.replace("구역", "");

export function FloorMap({
  floor,
  zones,
  marked = [],
  current,
  caption,
}: {
  floor: string;
  /** 구역 이름을 한 바퀴 순서대로 */
  zones: string[];
  marked?: string[];
  current?: string;
  caption?: string;
}) {
  const n = Math.max(zones.length, 1);
  const step = 360 / n;
  const label = `${floor} 지도: ${zones.length}개 구역${current ? `, 지금 ${current}` : ""}${
    marked.length ? `, 들를 곳 ${marked.join(", ")}` : ""
  }`;

  return (
    <figure className="grid justify-items-center gap-2" data-floor-map={floor}>
      <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="h-auto w-full max-w-[200px]" role="img" aria-label={label}>
        {zones.map((z, i) => {
          const start = i * step + GAP_DEG / 2;
          const end = (i + 1) * step - GAP_DEG / 2;
          const isCurrent = z === current;
          const isMarked = marked.includes(z);
          const [tx, ty] = point((R_OUT + R_IN) / 2, (start + end) / 2);
          return (
            <g key={z} data-zone={z} data-zone-state={isCurrent ? "current" : isMarked ? "marked" : "plain"}>
              <path
                d={segment(start, end)}
                className={
                  isCurrent
                    ? "fill-ink stroke-ink"
                    : isMarked
                      ? "fill-secondary stroke-ink"
                      : "fill-surface stroke-line"
                }
                strokeWidth={1}
              />
              <text
                x={tx}
                y={ty}
                textAnchor="middle"
                dominantBaseline="central"
                className={`text-[13px] font-extrabold ${isCurrent ? "fill-white" : isMarked ? "fill-ink" : "fill-sub"}`}
              >
                {short(z)}
              </text>
            </g>
          );
        })}
        <text x={C} y={C - 6} textAnchor="middle" dominantBaseline="central" className="fill-ink text-[26px] font-extrabold">
          {floor}
        </text>
        <text x={C} y={C + 18} textAnchor="middle" dominantBaseline="central" className="fill-sub text-[11px] font-semibold">
          ↑ 북쪽 · 시계 방향
        </text>
      </svg>
      {caption && <figcaption className="text-center text-[12px] text-sub">{caption}</figcaption>}
    </figure>
  );
}
