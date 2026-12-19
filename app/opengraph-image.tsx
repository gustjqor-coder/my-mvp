import { ImageResponse } from "next/og";

// 링크를 공유할 때 보이는 미리보기 그림 (1200×630). 색은 docs/design.md 토큰만 써요.
export const alt = "이쪽이요 · 코엑스몰에서 들를 매장만 고르면 주차한 곳부터 내 차까지 순서를 정해 드려요";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// 글꼴: 화면과 같은 SUIT (사이트가 이미 쓰는 jsDelivr 주소의 TTF)
const FONT = "https://cdn.jsdelivr.net/gh/sun-typeface/SUIT@2/fonts/static/ttf";

async function font(weight: string) {
  const res = await fetch(`${FONT}/SUIT-${weight}.ttf`);
  return res.arrayBuffer();
}

export default async function OpengraphImage() {
  const [bold, regular] = await Promise.all([font("ExtraBold"), font("Regular")]);
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#001114",
          color: "#FFFFFF",
          padding: "72px 80px",
          fontFamily: "SUIT",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <div style={{ display: "flex", width: 88, height: 88, borderRadius: 20, background: "#D5F8FF", alignItems: "center", justifyContent: "center" }}>
            <svg width="56" height="56" viewBox="0 0 24 24">
              <path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7Z" fill="#001114" />
              <circle cx="12" cy="9" r="2.6" fill="#D5F8FF" />
            </svg>
          </div>
          <div style={{ fontSize: 72, fontWeight: 800, letterSpacing: -2 }}>이쪽이요</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ fontSize: 40, fontWeight: 800, color: "#D5F8FF" }}>코엑스몰에서 여러 매장을 들르는 분께</div>
          <div style={{ fontSize: 34, fontWeight: 400, color: "rgba(255,255,255,0.75)", lineHeight: 1.4 }}>
            들를 매장만 고르면, 주차한 곳의 엘리베이터부터 내 차까지 들를 순서를 정해 드려요.
          </div>
        </div>
        <div style={{ display: "flex" }}>
          <div style={{ display: "flex", background: "#02DDFF", color: "#001114", fontSize: 30, fontWeight: 800, borderRadius: 999, padding: "18px 40px" }}>
            가입 없이 바로 시작하기 →
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "SUIT", data: bold, weight: 800, style: "normal" },
        { name: "SUIT", data: regular, weight: 400, style: "normal" },
      ],
    },
  );
}
