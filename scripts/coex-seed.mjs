// 스타필드 코엑스몰 실제 배치 → supabase/seed/coex_mall.sql 을 만들어요.
// 실행: node scripts/coex-seed.mjs
//
// 출처: 스타필드 코엑스몰 공식 사이트 매장 상세 페이지의 "매장 지도" 설명 (2026-12-19 확인)
//   https://www.starfield.co.kr/coexmall/tenant/floorInfo.do
//   설명은 "북측 상단 중앙부터 시계 방향으로 …"처럼 한 층을 한 바퀴 도는 순서로 매장·엘리베이터·화장실을 적어 둬요.
//
// [가정] 이 스크립트가 정한 것 (공식 자료에 없는 것)
//   - 구역: 한 바퀴 순서를 같은 개수로 잘라 A, B, C… 구역을 만들어요. 몰의 실제 구역 이름이 아니에요.
//   - 엘리베이터 연결: 층마다 한 바퀴 중 비슷한 자리에 있는 엘리베이터를 같은 엘리베이터로 봐요.
//   - 에스컬레이터 연결: 엘리베이터와 같은 방식이에요. 바로 위아래 층만 이어요.
//   - 주차장: B3 한 층, B1 엘리베이터마다 그 아래 주차 구역 하나(P1, P2…)가 있다고 봐요.
//   - 매장: 자주 찾는 매장 40곳만 넣어요 (STORES).

import { writeFileSync } from "node:fs";

// 공식 설명 그대로 (쉼표로 나눠요). 호수(예: 05-19)는 이름 뒤에 붙어 있어요.
const LAYOUT = {
  B1: `서울깍두기04-53, 소이연남04-52, 멘쇼쿠04-54, 유아휴게실, 갓덴스시04-59, 아오내순대04-55, 화장실, 사보텐05-12, 코엑스전주비빔밥04-56, 본죽04-60, 사리원05-15, 화장실, 밀밭04-57, 스피드코너04-58, 시코르05-14, 바이이연05-16, 호호식당05-17, KFC05-19, 소울마켓베이커리08-11, 난포05-18, 노야05-21, 치코빌부대찌개05-20, 무탄05-22, 아그라09-03, 케르반09-02, 피어커피05-24, 이비티09-05, 더타코부스엔와이씨05-26, 젠제로05-23, 강남교자08-13, 코나이비인후과10-01, 아웃백스테이크하우스05-28, 팜엑스약국10-02, 이천가든05-25, 헌혈의집코엑스센터10-03, 니뽕내뽕05-27, 포토이즘스튜디오10-04, 공수간05-29, 스파오09-01, 도레도레09-04, 우체국10-05, 시마스시09-06, 화장실, 스페이스드럼10-07, 하나투어10-06, 고디바08-15, 호우섬10-08, 플랜튜드08-17, 보난자커피, 영풍문고08-12, 뮤젤10-64, 펀잇10-62, 카페드리옹08-14, 슈파런치08-16, 샤브촌by계백집08-18, 예원코리아10-61, 메가박스10-34, 포토이즘박스10-60, 핫쵸10-10, 아쿠아리움10-58, 10-59, 캡슐팡10-57, 그레이트북스10-56, 위니비니10-55, 케이티10-54, 티엠10-53, 롤리팝10-52, 불고기브라더스도시락점방09-07, 고와꽃방10-51, 에스컬레이터, 물품보관함, 화장실, 엘지유플러스10-11, 유모차대여소, 메이10-49, 솥내음10-50, 유아휴게실, 삼송빵집10-45, 예가낙지마을10-44, 와펜월드10-42, 애니바디10-41, 프라임안경원10-39, 홍대돈부리10-48, 화장실, 리베10-31, 쇼군10-47, 미니골드10-33, 타이니빌10-28, 쿨키튼10-24, 오렌즈10-30, 명동칼국수10-46, 립밤10-22, 아키클래식, 스튜디오삭스탑10-26, 메종리모윈드앤얼스10-40, 빠우09-09, #110-38, 에메필10-20, 스타벅스코엑스몰점10-43, 스시한판10-18, 코데즈컴바인이너웨어10-37, 도모다찌10-16, 뽀모도로10-14, 티월드(21세기이동통신)10-35, 이노아이10-32, 엘리베이터, 동경10-12, 배꼽집06-42, 아트박스10-36, 폴햄10-29, 송지연봉지10-27, 디자인스킨10-25, 피에프창06-41, 토니모리10-23, 더키친일뽀르노06-43, 인생네컷10-21, 파파밸리10-19, 소노야06-26, 에스컬레이터, 제주오전복09-10, 흑백홍10-17, 앤티앤스프레즐06-27, 공차06-25, 에덴스벨리06-40, 가득드림06-28, 이마트241호점06-39, 에스컬레이터, 쌍둥이분식(트윈쿡)06-29, 힘난다06-24, VRZONE10-15, 폴바셋06-44, 모찌이야기06-30, 물품보관함, 러기지앤백10-13, 모박사부대찌개06-23, 초계국수06-16, 금복당06-45, 더죠이06-31, 프로젝트엠06-38, 셰프의국수N육개장06-22, 안동찜닭&해물떡찜06-32, 고봉삼계탕06-19, 마제스티바버샵06-37, 반하는보쌈&밥상06-21, 지오다노06-18, 마인드브릿지06-36, R.지오지아06-35, 올젠06-34, 파렌06-33, 안내데스크, 올리브베러09-08, ABC마트그랜드스테이지06-20, 블링박스06-17, 잠바주스06-15, 더플레이스06-14, 엘리베이터, 화장실, 심장자동제세동기, 아셈플라워랜드&카페07-22, 에스컬레이터, 크렌즈갤러리07-21, 고객센터, 에스컬레이터, 세르지오타키니07-20, 라이브플라자, 호카07-19, 아레나07-18, 언더아머서울07-23, 컨버스07-17, 에이랜드06-13, 리복07-15, 나이키07-16, VANS07-14, 팀버랜드07-13, 아디다스오리지날07-12, 아디다스퍼포먼스07-11, 에스컬레이터, 다이소07-10, 자라06-11, 양키캔들, 화장실, 배럴07-08, 컬럼비아06-12, 레고07-07, 내셔널지오그래픽어패럴07-04, 우리은행, H&M01-04, 스타벅스리저브코엑스몰점01-07, 이마트242호점01-05, 엘리베이터, 물품보관함, 맥도날드01-02, 찰스앤키스01-03, 에스컬레이터, 화장실, 원더플레이스01-09, 베네베네07-06, 플랫폼플레이스07-05, 물품보관소, 유에프씨스포츠01-10, 할리스커피(코엑스몰점)07-03, 드코닝01-11, 에그슬럿, 노스페이스01-08, 에스컬레이터, 골스튜디오06-09, 후아유01-06, 뉴에라01-14, 이마트244호점01-18, 버윅170706-07, 스튜디오톰보이01-16, 엘리베이터, 아크테릭스07-02, 챔피온01-12, 프레드페리06-06, 디스이즈네버댓06-04, 화장실, 카카오프렌즈01-19, 24/7series07-01, 칼하트WIP01-13, 스와치01-15, 화장실, 유모차대여소, 별마당도서관굿즈샵, 에잇세컨즈01-17, 라미06-02, 안내데스크, 쉬즈미스02-05, 노매뉴얼06-08, 어그02-03, 에스컬레이터, 오니츠카타이거06-05, 스타벅스코엑스별마당점02-01, 심장자동제세동기, 스킨밴드08-06, 레스트인네이처06-03, 트위06-10, 핍스모터사이클08-07, 별마당도서관, 스와로브스키02-04, 데카트론02-06, 앤드지08-08, 에스컬레이터, 메종마르지엘라02-02, 스타필드코엑스몰앤아더스토리즈06-01, 러쉬03-04, 탑텐키즈03-06, 엘리베이터, 에스더블유나인틴03-01, 캐리마켓03-08, 까사미아03-10, 헬리녹스웨어05-02, 미쏘08-04, 피브레노03-03, 나비타월드03-05, 버켄스탁03-02, 앤레커피03-07, 화장실, 이튼04-15, 고려귀금속04-14, 쌤소나이트04-02, 준오헤어코엑스몰점03-09, CF04-13, 파피루스플러스05-03, 에코04-04, 엘리베이터, 레인스04-01, 젠04-12, 이프네04-11, N.CAT04-16, 윌슨08-02, 락포트04-06, 골드젬04-17, 알도04-10, 젝시믹스05-05, 클라비스04-09, 소고04-18, 마시모두띠05-01, 판도라04-08, 라로제04-19, 제옥스04-03, 엘리베이터, 요이츠04-20, 살로몬08-02, 에스컬레이터, 밀스앤분X슈스타일04-05, 닥터마틴04-21, 사이드쇼04-22, 그레고리05-04, 뮬208-05, 쭈불앤쭈불04-26, 화장실, 스무디킹, 숲04-07, 남포동수제비04-25, 만다리나덕05-06, 무교낙지04-24, 자라홈05-07, 소풍04-27, 로엠04-36, 우면관04-28, 엘리베이터, SOLB04-40, 하동관08-10, 더샘04-37, 서울덮밥&김치찜04-29, 리스트04-42, 솥밥예찬04-30, 이니스프리(칼트몰)04-38, 베르체04-31, 리바이스08-03, 화장실, SK텔레콤04-39, 한스케익04-34, 메종블랑쉬04-43, 아셈안경04-33, 커피빈04-32, 올리브영04-41, 인크커피05-08, 비비안04-45, 트루릴리전08-01, 난닝구04-44, 미루꾸커피04-46, 엘리베이터, 자주08-09, 김피라04-47, 크록스05-10, 유니클로05-09, 에스컬레이터, 경성면옥04-50, 브릭커리04-48, 치바오by위안바오04-49, 북창동순두부04-51, 버터05-13, 엘리베이터, 도심공항타워, 슈펜05-11, 화장실`,
  "1F": `커피빈, 화장실, 의무실, 화장실, 스윗버튼, 안전상황실, 에스컬레이터, 링코제일, 화장실, 엘리베이터, 안내데스크, 화장실, 화장실, 엘리베이터, 세븐일레븐아셈타워점, 엘리베이터, 스타벅스코엑스아셈타워, 물품보관소, 로네펠트티하우스, 에스컬레이터, 에스컬레이터, 물품보관소, 안내데스크, 화장실, 가배도, 데블스도어, 엘리베이터, 화장실, 캘리포니아피자키친, 노브랜드버거, 에스컬레이터, 에스컬레이터, 엘리베이터, 테라로사, 화장실, 안내데스크, 토이셔초콜릿라운지, 엘리베이터, 푸롤리, 에스컬레이터, 에스컬레이터, 크림라벨, %아라비카, 마이다스의손, 현대아트, 광화문석갈비, 온더보더, 화장실, 엘리베이터, 에스컬레이터, 소호앤노호, 에스컬레이터, 백미당, 엘리베이터`,
  B2: `제임스짐, 에이그레이트까페, 준오헤어, 에스컬레이터, TGX골프아카데미, 엘리베이터, 에스컬레이터, 에스컬레이터, 에스컬레이터, 엘리베이터, 라이브플라자, 신데렐라네일, 화장실, 퀸네일, 서울SIC치과, 펀시티/캡슐팡, 에이샵(애플샵), 건담베이스, TGX골프아카데미, 에스컬레이터, 엘리베이터, 화장실, 에스컬레이터, 엘리베이터, 화장실, 화장실, 엘리베이터, 세븐일레븐공항타워점, 엘리베이터, 엘리베이터`,
};

const FLOORS = [
  { floor: "1F", level: 1, zones: 6 },
  { floor: "B1", level: -1, zones: 12 },
  { floor: "B2", level: -2, zones: 4 },
];
const PARKING = { floor: "B3", level: -3 };

// 자주 찾는 매장 40곳: [공식 이름, 층, 설명 속 이름(공백 없이, 다를 때만)]
const STORES = [
  ["메가박스", "B1"], ["아쿠아리움", "B1"], ["영풍문고", "B1"],
  ["스타벅스 코엑스별마당점", "B1"], ["스타벅스 리저브 코엑스몰점", "B1"],
  ["자라", "B1"], ["H&M", "B1"], ["유니클로", "B1"], ["스파오", "B1"], ["에잇세컨즈", "B1"],
  ["마시모두띠", "B1"], ["앤아더스토리즈", "B1", "스타필드코엑스몰앤아더스토리즈"],
  ["나이키", "B1"], ["아디다스 오리지날", "B1"], ["뉴에라", "B1"], ["노스페이스", "B1"],
  ["데카트론", "B1"], ["크록스", "B1"], ["닥터마틴", "B1"],
  ["올리브영", "B1"], ["시코르", "B1"], ["러쉬", "B1"],
  ["다이소", "B1"], ["자라홈", "B1"], ["자주", "B1"], ["아트박스", "B1"],
  ["레고", "B1"], ["카카오프렌즈", "B1"],
  ["맥도날드", "B1"], ["KFC", "B1"], ["폴바셋", "B1"], ["삼송빵집", "B1"],
  ["고디바", "B1"], ["공차 코엑스몰점", "B1", "공차"],
  ["테라로사", "1F"], ["백미당", "1F"], ["노브랜드 버거", "1F"], ["캘리포니아 피자 키친", "1F"],
  ["건담 베이스", "B2"], ["TGX 골프 아카데미", "B2"],
];

const LETTERS = "ABCDEFGHIJKL";
const key = (s) => s.replace(/\s/g, "").replace(/\d{2}-\d{2}$/, "");

// 층마다: 한 바퀴 순서 → 구역 나누기
const floors = FLOORS.map((f) => {
  const items = LAYOUT[f.floor].split(",").map((s) => s.trim()).filter(Boolean);
  const per = items.length / f.zones;
  const zoneOf = (i) => Math.min(f.zones - 1, Math.floor(i / per));
  const list = (word) => {
    // 같은 구역에 같은 종류가 여러 개면 하나로 봐요 (올라가는 줄·내려가는 줄 등).
    const seen = new Set();
    const out = [];
    items.forEach((s, i) => {
      if (s !== word || seen.has(zoneOf(i))) return;
      seen.add(zoneOf(i));
      out.push({ zone: zoneOf(i), pos: (i + 0.5) / items.length });
    });
    return out;
  };
  return {
    ...f,
    items,
    zoneOf,
    zoneName: (z) => `${LETTERS[z]}구역`,
    elevators: list("엘리베이터"),
    escalators: list("에스컬레이터"),
    toilets: list("화장실"),
  };
});
const byFloor = Object.fromEntries(floors.map((f) => [f.floor, f]));

// [가정] B1의 탈것 k번을, 다른 층에서 한 바퀴 위 자리가 가장 가까운 탈것과 이어요.
function link(baseList, otherList) {
  const used = new Set();
  return baseList.map((b) => {
    let best = -1;
    let bestD = Infinity;
    otherList.forEach((o, i) => {
      if (used.has(i)) return;
      const d = Math.min(Math.abs(o.pos - b.pos), 1 - Math.abs(o.pos - b.pos));
      if (d < bestD) [best, bestD] = [i, d];
    });
    if (best >= 0) used.add(best);
    return best >= 0 ? otherList[best] : null;
  });
}

const rows = []; // [이름, 종류, 층, 구역 이름]
const notes = [];

// 매장
for (const [name, floor, alias] of STORES) {
  const f = byFloor[floor];
  const want = alias ?? key(name);
  const i = f.items.findIndex((s) => key(s) === want);
  if (i < 0) throw new Error(`설명에서 못 찾음: ${name} (${floor})`);
  const unit = f.items[i].match(/(\d{2}-\d{2})$/)?.[1];
  rows.push([name, "store", floor, f.zoneName(f.zoneOf(i))]);
  if (unit) notes.push(`${name} ${floor} ${unit}`);
}

// 화장실 (구역마다 하나)
for (const f of floors) for (const t of f.toilets) rows.push([`${f.floor} 화장실`, "toilet", f.floor, f.zoneName(t.zone)]);

// 엘리베이터: B1 기준 번호, 다른 층은 가까운 자리와 연결 [가정]
const b1 = byFloor.B1;
const elevLinks = Object.fromEntries(
  floors.filter((f) => f.floor !== "B1").map((f) => [f.floor, link(b1.elevators, f.elevators)]),
);
b1.elevators.forEach((e, k) => {
  const name = `${k + 1}번 엘리베이터`;
  rows.push([name, "elevator", "B1", b1.zoneName(e.zone)]);
  for (const f of floors) {
    if (f.floor === "B1") continue;
    const o = elevLinks[f.floor][k];
    if (o) rows.push([name, "elevator", f.floor, f.zoneName(o.zone)]);
  }
  rows.push([name, "elevator", PARKING.floor, `P${k + 1}구역`]);
});
// 다른 층에만 있는 엘리베이터는 그 층 안에서만 보여 줘요.
for (const f of floors) {
  if (f.floor === "B1") continue;
  f.elevators.forEach((e) => {
    if (!elevLinks[f.floor].includes(e)) rows.push([`${f.floor} 엘리베이터`, "elevator", f.floor, f.zoneName(e.zone)]);
  });
}

// 에스컬레이터: B1 기준 번호, 1F·B2와 연결 [가정]
const escLinks = Object.fromEntries(
  floors.filter((f) => f.floor !== "B1").map((f) => [f.floor, link(b1.escalators, f.escalators)]),
);
b1.escalators.forEach((e, k) => {
  const name = `${k + 1}번 에스컬레이터`;
  rows.push([name, "escalator", "B1", b1.zoneName(e.zone)]);
  for (const f of floors) {
    if (f.floor === "B1") continue;
    const o = escLinks[f.floor][k];
    if (o) rows.push([name, "escalator", f.floor, f.zoneName(o.zone)]);
  }
});

// 주차 구역 [가정]: B3에 엘리베이터 수만큼
b1.elevators.forEach((_, k) => rows.push([`주차 P${k + 1}`, "parking", PARKING.floor, `P${k + 1}구역`]));

// 구역 목록
const zones = [];
for (const f of floors) for (let z = 0; z < f.zones; z++) zones.push([f.floor, f.level, f.zoneName(z), z + 1]);
b1.elevators.forEach((_, k) => zones.push([PARKING.floor, PARKING.level, `P${k + 1}구역`, k + 1]));

const q = (s) => `'${String(s).replace(/'/g, "''")}'`;
const sql = `-- 스타필드 코엑스몰 실제 매장 데이터 (scripts/coex-seed.mjs가 만들었어요. 손으로 고치지 말고 스크립트를 고쳐요)
-- 출처: https://www.starfield.co.kr/coexmall/tenant/floorInfo.do 매장 상세의 "매장 지도" 설명 (2026-12-19 확인)
--
-- 실제 자료: 매장 이름, 층, 한 바퀴 도는 순서, 엘리베이터·에스컬레이터·화장실이 있는 자리
-- [가정] 구역 이름(A~L구역), 층 사이 엘리베이터·에스컬레이터 연결, 주차장(B3, P1~P${b1.elevators.length}구역)
--
-- 이 파일은 기존 샘플(B1·B2)과 키스크린 예시(1F·2F)를 모두 지우고 코엑스몰 데이터로 바꿔요.
-- events(사용 기록)는 그대로 남아요. 여러 번 실행해도 같은 결과가 나와요.
--
-- 매장 호수 (참고): ${notes.join(", ")}

begin;

delete from public.places;
delete from public.zones;

insert into public.zones (floor, floor_level, name, order_no) values
${zones.map((z) => `  (${q(z[0])}, ${z[1]}, ${q(z[2])}, ${z[3]})`).join(",\n")};

insert into public.places (name, kind, zone_id)
select v.name, v.kind, z.id
from (values
${rows.map((r) => `  (${r.map(q).join(", ")})`).join(",\n")}
) as v(name, kind, floor, zone_name)
join public.zones z on z.floor = v.floor and z.name = v.zone_name;

commit;

-- 확인: 매장 ${STORES.length}곳이 나오면 잘 들어간 거예요.
select kind, count(*) from public.places group by kind order by kind;
`;
writeFileSync(new URL("../supabase/seed/coex_mall.sql", import.meta.url), sql);
// 확인용: COEX_JSON=경로 를 주면 같은 데이터를 JSON으로도 써요.
if (process.env.COEX_JSON) writeFileSync(process.env.COEX_JSON, JSON.stringify({ zones, rows }));
console.log(`구역 ${zones.length}개, 장소 ${rows.length}개 (매장 ${STORES.length}곳)`);
