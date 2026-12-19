import type { ReactNode } from "react";
import { notFound } from "next/navigation";

// 시안 페이지(/drafts/...)는 비교용이라 내 컴퓨터(npm run dev)에서만 열려요.
// 실제 사이트(Vercel production)에서는 "찾는 화면이 없어요"(404)로 보여요.
export default function DraftsLayout({ children }: { children: ReactNode }) {
  if (process.env.VERCEL_ENV === "production") notFound();
  return children;
}
