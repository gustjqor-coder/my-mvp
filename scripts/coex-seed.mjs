// 스타필드 코엑스몰 실제 위치 → supabase/seed/coex_mall.sql 을 만들어요.
// 실행: node scripts/coex-seed.mjs
//
// 출처: scripts/coex-coords.json (공식 사이트 층 지도에 실린 매장·엘리베이터·에스컬레이터·화장실 위치, 2026-12-19 확인)
//   지도 좌표: 오른쪽이 x+, 아래쪽이 y+, 위쪽이 북측이에요.
//
// 이 스크립트가 정하는 것
//   - 구역: 층 가운데에서 본 방향으로 나눠요. 12시(북쪽)부터 시계 방향으로 A, B, C… [가정: 몰의 실제 구역 이름이 아니에요]
//   - 엘리베이터: 층마다 거의 같은 자리(LINK 이내)에 있으면 같은 엘리베이터로 이어요. (실제 위치로 이어요)
//   - 에스컬레이터: 한 층에서 붙어 있는 줄(올라가는·내려가는)은 하나로 묶고, 바로 위아래 층의 같은 자리와 이어요.
//   - 주차장 [가정]: 공식 지도에 없어요. B2까지 내려가는 엘리베이터마다 그 아래 B3에 주차 구역(P1, P2…)이 하나씩 있다고 봐요.
//   - 매장: 자주 찾는 매장 40곳 (coex-coords.json의 stores).

import { readFileSync, writeFileSync } from "node:fs";

const data = JSON.parse(readFileSync(new URL("./coex-coords.json", import.meta.url), "utf8"));

const FLOORS = [
  { floor: "1F", level: 1, zones: 6 },
  { floor: "B1", level: -1, zones: 12 },
  { floor: "B2", level: -2, zones: 4 },
];
const PARKING = { floor: "B3", level: -3 };
const LINK = 200; // 다른 층의 같은 엘리베이터·에스컬레이터로 볼 거리 (지도 좌표)
const PAIR = 130; // 한 층에서 한 줄로 묶을 에스컬레이터 거리
const LETTERS = "ABCDEFGHIJKL";

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

// 층 가운데: 모든 점의 가로·세로 가운데 (층마다 같은 건물이라 같은 점을 써요)
const all = [...Object.values(data.stores), ...data.facilities.map((f) => [f[0], f[2], f[3]])];
const xs = all.map((p) => p[1]);
const ys = all.map((p) => p[2]);
const C = { x: (Math.min(...xs) + Math.max(...xs)) / 2, y: (Math.min(...ys) + Math.max(...ys)) / 2 };

/** 12시부터 시계 방향 각도 (0~360) */
const angle = (p) => (Math.atan2(p.x - C.x, -(p.y - C.y)) * 180) / Math.PI + 360;
const zoneOf = (floor, p) => {
  const n = FLOORS.find((f) => f.floor === floor).zones;
  return `${LETTERS[Math.floor(((angle(p) % 360) / 360) * n)]}구역`;
};

const rows = []; // { name, kind, floor, zone, x, y }
const add = (name, kind, floor, p, zone = zoneOf(floor, p)) =>
  rows.push({ name, kind, floor, zone, x: Math.round(p.x), y: Math.round(p.y) });

// 매장
for (const [name, [floor, x, y]] of Object.entries(data.stores)) add(name, "store", floor, { x, y });

// 화장실
for (const [floor, title, x, y] of data.facilities) if (title === "화장실") add(`${floor} 화장실`, "toilet", floor, { x, y });

const pointsOf = (title) =>
  data.facilities.filter((f) => f[1] === title).map(([floor, , x, y]) => ({ floor, x, y }));

/** 층을 건너 같은 자리끼리 묶어요. 가까운 짝부터 이어요. */
function linkAcross(points, canLink) {
  const groups = points.map((p) => ({ stops: { [p.floor]: p } }));
  const pairs = [];
  for (let i = 0; i < groups.length; i++)
    for (let j = i + 1; j < groups.length; j++) {
      const a = Object.values(groups[i].stops)[0];
      const b = Object.values(groups[j].stops)[0];
      if (a.floor !== b.floor && dist(a, b) <= LINK) pairs.push([dist(a, b), i, j]);
    }
  pairs.sort((p, q) => p[0] - q[0]);
  const parent = groups.map((_, i) => i);
  const find = (i) => (parent[i] === i ? i : (parent[i] = find(parent[i])));
  for (const [, i, j] of pairs) {
    const gi = groups[find(i)];
    const gj = groups[find(j)];
    if (gi === gj) continue;
    // 한 층에 한 자리만, 이어도 되는 층끼리만
    if (Object.keys(gj.stops).some((f) => gi.stops[f])) continue;
    if (!canLink(gi.stops, gj.stops)) continue;
    Object.assign(gi.stops, gj.stops);
    parent[find(j)] = find(i);
  }
  return groups.filter((_, i) => find(i) === i).map((g) => g.stops);
}

// 층 순서 (0층이 없어서 1F와 B1은 바로 위아래예요)
const ORDER = ["1F", "B1", "B2"];
const levelOf = (floor) => ORDER.indexOf(floor);
/** 이름 붙일 순서: B1 자리(없으면 아무 자리)의 12시부터 시계 방향 */
const sortKey = (stops) => angle(stops.B1 ?? Object.values(stops)[0]);

// 엘리베이터: 실제로 같은 자리면 한 대
const elevators = linkAcross(pointsOf("엘리베이터"), () => true).sort((a, b) => sortKey(a) - sortKey(b));
let parkingNo = 0;
const parking = [];
elevators.forEach((stops, k) => {
  const name = `${k + 1}번 엘리베이터`;
  for (const [floor, p] of Object.entries(stops)) add(name, "elevator", floor, p);
  // [가정] B2까지 내려가는 엘리베이터는 B3 주차장까지 가요.
  if (stops.B2) {
    parkingNo++;
    const zone = `P${parkingNo}구역`;
    add(name, "elevator", PARKING.floor, stops.B2, zone);
    parking.push({ no: parkingNo, zone, p: stops.B2 });
  }
});

// 에스컬레이터: 한 층에서 붙은 줄을 먼저 묶고, 바로 위아래 층끼리만 이어요.
const escPoints = [];
for (const f of FLOORS) {
  const pts = pointsOf("에스컬레이터").filter((p) => p.floor === f.floor);
  const used = new Set();
  pts.forEach((p, i) => {
    if (used.has(i)) return;
    const near = pts.map((q, j) => [q, j]).filter(([q, j]) => !used.has(j) && dist(p, q) <= PAIR);
    near.forEach(([, j]) => used.add(j));
    const n = near.length;
    escPoints.push({
      floor: f.floor,
      x: near.reduce((s, [q]) => s + q.x, 0) / n,
      y: near.reduce((s, [q]) => s + q.y, 0) / n,
    });
  });
}
// 새로 붙는 층마다 이미 있는 층 중 하나와 바로 위아래여야 해요 (에스컬레이터는 한 층씩만 타요).
const adjacent = (a, b) =>
  Object.keys(b).every((fb) => Object.keys(a).some((fa) => Math.abs(levelOf(fa) - levelOf(fb)) === 1));
const escalators = linkAcross(escPoints, adjacent).sort((a, b) => sortKey(a) - sortKey(b));
escalators.forEach((stops, k) => {
  for (const [floor, p] of Object.entries(stops)) add(`${k + 1}번 에스컬레이터`, "escalator", floor, p);
});

// 주차 구역 [가정]
for (const { no, zone, p } of parking) add(`주차 P${no}`, "parking", PARKING.floor, p, zone);

// 구역 목록
const zones = [];
for (const f of FLOORS) for (let z = 0; z < f.zones; z++) zones.push([f.floor, f.level, `${LETTERS[z]}구역`, z + 1]);
parking.forEach(({ zone }, k) => zones.push([PARKING.floor, PARKING.level, zone, k + 1]));

const q = (s) => (typeof s === "number" ? String(s) : `'${String(s).replace(/'/g, "''")}'`);
const sql = `-- 스타필드 코엑스몰 실제 매장 데이터 (scripts/coex-seed.mjs가 만들었어요. 손으로 고치지 말고 스크립트를 고쳐요)
-- 출처: 공식 사이트 층 지도에 실린 위치 (scripts/coex-coords.json, 2026-12-19 확인)
--
-- 실제 자료: 매장 이름, 층, 위치(x, y), 엘리베이터·에스컬레이터·화장실 위치, 층 사이 같은 엘리베이터(같은 자리)
-- [가정] 구역 이름(가운데에서 본 방향으로 나눈 A~L구역), 주차장(B3, P1~P${parking.length}구역과 그 위치)
--
-- 먼저 supabase/migrations/20261219000001_places_xy.sql 로 x, y 칸을 만들어 두어야 해요.
-- 이 파일은 지금 있는 구역·장소를 모두 지우고 다시 넣어요. events(사용 기록)는 그대로 남아요.

begin;

delete from public.places;
delete from public.zones;

insert into public.zones (floor, floor_level, name, order_no) values
${zones.map((z) => `  (${z.map(q).join(", ")})`).join(",\n")};

insert into public.places (name, kind, zone_id, x, y)
select v.name, v.kind, z.id, v.x, v.y
from (values
${rows.map((r) => `  (${[r.name, r.kind, r.floor, r.zone, r.x, r.y].map(q).join(", ")})`).join(",\n")}
) as v(name, kind, floor, zone_name, x, y)
join public.zones z on z.floor = v.floor and z.name = v.zone_name;

commit;

-- 확인: store 40이 나오면 잘 들어간 거예요.
select kind, count(*) from public.places group by kind order by kind;
`;
writeFileSync(new URL("../supabase/seed/coex_mall.sql", import.meta.url), sql);
// 확인용: COEX_JSON=경로 를 주면 같은 데이터를 JSON으로도 써요.
if (process.env.COEX_JSON) writeFileSync(process.env.COEX_JSON, JSON.stringify({ zones, rows }));

const count = (k) => rows.filter((r) => r.kind === k).length;
console.log(
  `구역 ${zones.length}개, 장소 ${rows.length}개 (매장 ${count("store")}, 엘리베이터 ${elevators.length}대/${count("elevator")}줄, 에스컬레이터 ${escalators.length}대/${count("escalator")}줄, 화장실 ${count("toilet")}, 주차 ${parking.length})`,
);
for (const [i, s] of elevators.entries()) console.log(`  ${i + 1}번 엘리베이터: ${Object.keys(s).join("·")}`);
