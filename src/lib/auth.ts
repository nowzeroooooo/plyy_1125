import { useCallback, useEffect, useState } from "react";
import { LOGIN_EMAIL, supabase } from "./supabase";

export type AuthStatus = "loading" | "signedOut" | "signedIn";
const DEMO_FLAG = "our-wedding-demo-signed-in";

function demoSignedIn() {
  try {
    return localStorage.getItem(DEMO_FLAG) === "1";
  } catch {
    return false;
  }
}

export function useAuth() {
  const [status, setStatus] = useState<AuthStatus>("loading");

  useEffect(() => {
    if (!supabase) {
      setStatus(demoSignedIn() ? "signedIn" : "signedOut");
      return;
    }
    let active = true;
    supabase.auth
      .getSession()
      .then(({ data }) => active && setStatus(data.session ? "signedIn" : "signedOut"))
      .catch(() => active && setStatus("signedOut"));
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      if (active) setStatus(session ? "signedIn" : "signedOut");
    });
    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, []);

  /** 성공하면 null, 실패하면 보여 줄 문구를 돌려줍니다. */
  const signIn = useCallback(async (pin: string): Promise<string | null> => {
    if (!supabase) {
      try {
        localStorage.setItem(DEMO_FLAG, "1");
      } catch {
        /* 무시 */
      }
      setStatus("signedIn");
      return null;
    }
    if (!LOGIN_EMAIL) return "앱 설정에 로그인 계정(VITE_LOGIN_EMAIL)이 비어 있어요.";
    try {
      const { error } = await supabase.auth.signInWithPassword({ email: LOGIN_EMAIL, password: pin });
      if (!error) return null;
      if (error.status === 429 || error.code === "over_request_rate_limit") {
        return "시도가 너무 많아요. 몇 분 뒤에 다시 눌러 주세요.";
      }
      if (error.status === 400 || error.code === "invalid_credentials") return "비밀번호가 맞지 않아요.";
      return "로그인하지 못했어요. 잠시 후 다시 시도해 주세요.";
    } catch {
      return "서버에 연결할 수 없어요. 인터넷 연결을 확인해 주세요.";
    }
  }, []);

  const signOut = useCallback(async () => {
    if (!supabase) {
      try {
        localStorage.removeItem(DEMO_FLAG);
      } catch {
        /* 무시 */
      }
      setStatus("signedOut");
      return;
    }
    await supabase.auth.signOut();
  }, []);

  return { status, signIn, signOut };
}
