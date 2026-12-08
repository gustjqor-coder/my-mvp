import { createClient } from "@supabase/supabase-js";

// .env.local(내 컴퓨터)과 Vercel 환경 변수에 넣은 공개 주소·공개 키만 써요.
// 비밀 키(secret / service_role)는 여기서 쓰지 않아요.
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export function getSupabase() {
  if (!url || !anonKey) {
    throw new Error(
      "Supabase 주소나 키가 없어요. .env.local의 NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY를 확인하세요.",
    );
  }
  return createClient(url, anonKey, {
    auth: { persistSession: false },
  });
}
