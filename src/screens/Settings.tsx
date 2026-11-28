import { useState, type FormEvent } from "react";
import { MoneyField, TextField } from "../components/Fields";
import { Icon } from "../components/Icon";
import { useToast } from "../components/Toast";
import { useData } from "../lib/data-context";
import type { Go } from "../lib/route";
import { isDemo } from "../lib/supabase";
import type { Settings as SettingsRow } from "../lib/types";

export function Settings({ go, onSignOut }: { go: Go; onSignOut: () => void }) {
  const { snap, saveSettings } = useData();
  const toast = useToast();
  const [draft, setDraft] = useState<SettingsRow>(snap.settings);
  const set = <K extends keyof SettingsRow>(k: K, v: SettingsRow[K]) => setDraft((d) => ({ ...d, [k]: v }));
  const link = window.location.href.split("#")[0];

  const save = async (e: FormEvent) => {
    e.preventDefault();
    const next = { ...draft, groom_name: draft.groom_name.trim() || "신랑", bride_name: draft.bride_name.trim() || "신부" };
    if (await saveSettings(next)) {
      toast("저장했어요.");
      go("home");
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      toast("링크를 복사했어요.");
    } catch {
      toast("복사하지 못했어요. 주소를 길게 눌러 복사해 주세요.", "error");
    }
  };

  return (
    <div className="page">
      <header className="page-head">
        <button type="button" className="icon-btn" onClick={() => go("home")} aria-label="뒤로">
          <Icon name="left" />
        </button>
        <h1 className="grow">설정</h1>
      </header>

      <form className="card form" onSubmit={save}>
        <h2>결혼식 정보</h2>
        <div className="two-col">
          <TextField label="신랑 이름" value={draft.groom_name} onChange={(v) => set("groom_name", v)} />
          <TextField label="신부 이름" value={draft.bride_name} onChange={(v) => set("bride_name", v)} />
        </div>
        <div className="two-col">
          <TextField label="예식 날짜" type="date" value={draft.wedding_date ?? ""} onChange={(v) => set("wedding_date", v || null)} />
          <TextField label="예식 시간" type="time" value={draft.wedding_time} onChange={(v) => set("wedding_time", v)} />
        </div>
        <TextField label="예식 장소" value={draft.venue} onChange={(v) => set("venue", v)} placeholder="예: 그랜드 웨딩홀 3층" />
        <MoneyField label="총예산" value={draft.budget_total} onChange={(v) => set("budget_total", v)} />
        <button type="submit" className="btn btn-primary">저장</button>
      </form>

      <section className="card">
        <h2>같이 쓰기</h2>
        <p className="muted small">아래 링크와 비밀번호 6자리를 알려 주면 같은 내용을 함께 보고 고칠 수 있어요.</p>
        <div className="link-box">
          <span>{link}</span>
          <button type="button" className="btn btn-ghost" onClick={() => void copy()}>
            <Icon name="link" size={16} /> 복사
          </button>
        </div>
      </section>

      <section className="card">
        <h2>아이폰 홈 화면에 추가하기</h2>
        <ol className="steps small">
          <li>사파리에서 이 사이트를 열어요.</li>
          <li>아래쪽 <Icon name="share" size={14} /> 공유 버튼을 눌러요.</li>
          <li>"홈 화면에 추가"를 누르면 앱처럼 쓸 수 있어요.</li>
        </ol>
      </section>

      {isDemo && (
        <section className="card notice-card">
          <h2>데모 모드</h2>
          <p className="small">지금은 이 브라우저에만 저장돼요. Supabase를 연결하면 두 사람이 같은 데이터를 함께 써요.</p>
        </section>
      )}

      <button type="button" className="btn btn-ghost" onClick={onSignOut}>로그아웃</button>
    </div>
  );
}
