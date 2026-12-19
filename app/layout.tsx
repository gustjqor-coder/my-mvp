import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  // 공유 미리보기(이미지 주소)를 절대 주소로 만들 때 써요. 배포 주소와 같아요.
  metadataBase: new URL("https://my-mvp-huddling1.vercel.app"),
  title: "이쪽이요 · 쇼핑몰 동선 짜기",
  description: "들를 매장을 고르면 주차 구역의 엘리베이터부터 내 차까지 순서를 알려 줘요.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className="h-full antialiased">
      <head>
        {/* 글꼴: SUIT Variable (docs/design.md) */}
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/gh/sun-typeface/SUIT@2/fonts/variable/woff2/SUIT-Variable.css"
        />
      </head>
      <body className="flex min-h-full flex-col bg-canvas text-ink">{children}</body>
    </html>
  );
}
