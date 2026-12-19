import Image, { type StaticImageData } from "next/image";

// 몰 사진 한 장 + 출처 한 줄. 사진은 위키미디어 공용의 자유 이용 사진이에요 (public/photos/README.md).
export function Photo({
  src,
  alt,
  credit,
  ratio = "16/9",
  priority,
}: {
  src: StaticImageData;
  alt: string;
  credit: string;
  ratio?: string;
  priority?: boolean;
}) {
  return (
    <figure className="grid gap-2" data-photo>
      <div className="relative overflow-hidden rounded-card bg-surface" style={{ aspectRatio: ratio }}>
        <Image src={src} alt={alt} fill sizes="(max-width: 480px) 100vw, 432px" className="object-cover" priority={priority} />
      </div>
      <figcaption className="text-[12px] text-sub">{credit}</figcaption>
    </figure>
  );
}
