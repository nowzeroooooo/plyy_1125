import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL?.trim();
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim();

/** 공용 계정 이메일. 비밀번호(6자리)는 코드에 두지 않고 Supabase에만 저장합니다. */
export const LOGIN_EMAIL = import.meta.env.VITE_LOGIN_EMAIL?.trim() ?? "";

export const supabase =
  url && key
    ? createClient(url, key, {
        auth: { persistSession: true, autoRefreshToken: true, storageKey: "our-wedding-auth" }
      })
    : null;

export const isDemo = supabase === null;
