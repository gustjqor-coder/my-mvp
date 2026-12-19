// 매장 로고 40개를 공식 사이트에서 내려받아 public/logos/ 에 두고, lib/store-logos.ts 를 다시 써요.
// 실행: node scripts/coex-logos.mjs
// 목록·출처: scripts/coex-logos.tsv (로고 권리는 각 브랜드에 있어요)
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";

const BASE = "https://www.starfield.co.kr";
const root = new URL("..", import.meta.url);
const rows = readFileSync(new URL("scripts/coex-logos.tsv", root), "utf8")
  .split("\n")
  .filter((l) => l.trim() && !l.startsWith("#"))
  .map((l) => l.split("\t"));

mkdirSync(new URL("public/logos/", root), { recursive: true });
const map = {};
for (const [name, seq, path] of rows) {
  const ext = path.split(".").pop().toLowerCase();
  const file = `logos/${seq}.${ext}`;
  const res = await fetch(BASE + path);
  const type = res.headers.get("content-type") ?? "";
  if (!res.ok || !type.startsWith("image/")) {
    console.log(`건너뜀: ${name} (${res.status} ${type})`);
    continue;
  }
  writeFileSync(new URL(`public/${file}`, root), Buffer.from(await res.arrayBuffer()));
  map[name] = `/${file}`;
  console.log(`받음: ${name}`);
}

writeFileSync(
  new URL("lib/store-logos.ts", root),
  `// 매장 이름 → 로고 파일 (public/logos/). scripts/coex-logos.mjs가 만들었어요.
// 로고가 없는 매장은 이름 첫 글자 표지로 보여 줘요 (components/store-logo.tsx).
// 로고 권리는 각 브랜드에 있어요. 출처: scripts/coex-logos.tsv
export const STORE_LOGOS: Record<string, string> = ${JSON.stringify(map, null, 2)};
`,
);
console.log(`로고 ${Object.keys(map).length}개`);
