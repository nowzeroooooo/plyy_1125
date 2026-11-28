import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Icon } from "./Icon";

interface SheetProps {
  title: string;
  onClose: () => void;
  onSubmit: () => void | Promise<void>;
  onDelete?: () => void | Promise<void>;
  deleteLabel?: string;
  submitLabel?: string;
  children: ReactNode;
}

/** 아래에서 올라오는 입력 화면 */
export function Sheet({ title, onClose, onSubmit, onDelete, deleteLabel = "삭제", submitLabel = "저장", children }: SheetProps) {
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    try {
      await onSubmit();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="sheet-layer" role="dialog" aria-modal="true" aria-label={title}>
      <div className="sheet-backdrop" onClick={onClose} />
      <form className="sheet" onSubmit={submit}>
        <header className="sheet-head">
          <h2>{title}</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="닫기">
            <Icon name="x" />
          </button>
        </header>
        <div className="sheet-body">{children}</div>
        <footer className="sheet-foot">
          {onDelete && !confirming && (
            <button type="button" className="btn btn-danger-ghost" onClick={() => setConfirming(true)}>
              삭제
            </button>
          )}
          {onDelete && confirming ? (
            <div className="confirm">
              <span>{deleteLabel === "삭제" ? "정말 삭제할까요?" : deleteLabel}</span>
              <div className="row-gap">
                <button type="button" className="btn btn-ghost" onClick={() => setConfirming(false)}>취소</button>
                <button type="button" className="btn btn-danger" onClick={() => void onDelete()}>삭제하기</button>
              </div>
            </div>
          ) : (
            <button type="submit" className="btn btn-primary grow" disabled={busy}>
              {submitLabel}
            </button>
          )}
        </footer>
      </form>
    </div>
  );
}
