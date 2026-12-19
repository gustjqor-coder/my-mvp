import Image from "next/image";
import { STORE_LOGOS } from "@/lib/store-logos";

/** 매장 로고 (둥근 네모, 번호 동그라미와 헷갈리지 않게). 로고 파일이 없으면 이름 첫 글자를 보여 줘요. 글 옆 장식이라 화면 읽기에선 건너뛰어요. */
export function StoreLogo({ name, size = 40 }: { name: string; size?: number }) {
  const src = STORE_LOGOS[name];
  const box = "flex shrink-0 items-center justify-center overflow-hidden rounded-floor";
  if (src) {
    return (
      <span className={`${box} border border-line bg-white`} style={{ width: size, height: size }} aria-hidden data-logo="image">
        <Image src={src} alt="" width={size} height={size} className="h-full w-full object-contain" />
      </span>
    );
  }
  return (
    <span
      className={`${box} bg-canvas font-extrabold text-sub`}
      style={{ width: size, height: size, fontSize: Math.round(size * 0.4) }}
      aria-hidden
      data-logo="letter"
    >
      {name.trim().charAt(0).toUpperCase()}
    </span>
  );
}
