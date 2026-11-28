import { useCallback, useEffect, useState } from "react";
import { Icon } from "../components/Icon";
import { isDemo } from "../lib/supabase";

const LENGTH = 6;
const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "del"];

export function PinScreen({ onSubmit }: { onSubmit: (pin: string) => Promise<string | null> }) {
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [shake, setShake] = useState(false);

  const press = useCallback(
    (key: string) => {
      if (busy) return;
      setError("");
      if (key === "del") return setPin((p) => p.slice(0, -1));
      setPin((p) => (p.length < LENGTH ? p + key : p));
    },
    [busy]
  );

  useEffect(() => {
    if (pin.length !== LENGTH) return;
    let active = true;
    setBusy(true);
    onSubmit(pin).then((message) => {
      if (!active) return;
      setBusy(false);
      if (message) {
        setError(message);
        setShake(true);
        window.setTimeout(() => setShake(false), 450);
        setPin("");
      }
    });
    return () => {
      active = false;
    };
  }, [pin, onSubmit]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (/^\d$/.test(e.key)) press(e.key);
      else if (e.key === "Backspace") press("del");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [press]);

  return (
    <main className="pin-screen">
      <div className="pin-top">
        <div className="pin-mark"><Icon name="heart" size={26} /></div>
        <h1>우리 결혼 준비</h1>
        <p className="muted">{busy ? "확인하는 중…" : "비밀번호 6자리를 눌러 주세요"}</p>
        <div className={`pin-dots ${shake ? "shake" : ""}`} aria-label={`${pin.length}자리 입력됨`}>
          {Array.from({ length: LENGTH }, (_, i) => (
            <i key={i} className={i < pin.length ? "on" : ""} />
          ))}
        </div>
        <p className="pin-error" role="alert">{error}</p>
        {isDemo && <p className="muted small">데모 모드: 아무 숫자 6자리나 누르면 들어가요.</p>}
      </div>
      <div className="keypad">
        {KEYS.map((k, i) =>
          k === "" ? (
            <span key={i} />
          ) : (
            <button key={i} type="button" className={k === "del" ? "key key-del" : "key"} onClick={() => press(k)} disabled={busy} aria-label={k === "del" ? "지우기" : k}>
              {k === "del" ? "지우기" : k}
            </button>
          )
        )}
      </div>
    </main>
  );
}
