import { useState } from "react";
import { Bar, Check } from "../components/Fields";
import { Icon } from "../components/Icon";
import { useData } from "../lib/data-context";
import { formatDateShort, formatWon } from "../lib/format";
import type { Go } from "../lib/route";
import { budgetSummary, categoryBreakdown, sortPayments } from "../lib/summary";
import type { Payment } from "../lib/types";
import { PaymentSheet } from "../sheets/PaymentSheet";

export function Budget({ go }: { go: Go }) {
  const { snap, upsert } = useData();
  const [view, setView] = useState<"due" | "paid">("due");
  const [editing, setEditing] = useState<Payment | "new" | null>(null);

  const sum = budgetSummary(snap.settings, snap.vendors, snap.payments);
  const rows = categoryBreakdown(snap.vendors, snap.payments);
  const maxRow = Math.max(...rows.map((r) => Math.max(r.planned, r.paid)), 1);
  const base = Math.max(sum.budget, sum.planned, 1);
  const vendorById = new Map(snap.vendors.map((v) => [v.id, v]));
  const payments = sortPayments(snap.payments.filter((p) => (view === "paid" ? p.paid : !p.paid)));
  if (view === "paid") payments.reverse();

  return (
    <div className="page">
      <header className="page-head">
        <h1>비용</h1>
        <button type="button" className="btn-add" onClick={() => setEditing("new")}>
          <Icon name="plus" size={16} /> 지출 추가
        </button>
      </header>

      <section className="card">
        <div className="card-head">
          <h2>전체 예산</h2>
          <button type="button" className="link" onClick={() => go("settings")}>{sum.budget ? formatWon(sum.budget) : "총예산 입력"}</button>
        </div>
        <Bar parts={[{ value: sum.paid / base, tone: "solid" }, { value: sum.remaining / base, tone: "light" }]} />
        <dl className="stats">
          <div><dt>예정 총액</dt><dd>{formatWon(sum.planned)}</dd></div>
          <div><dt>납부 완료</dt><dd>{formatWon(sum.paid)}</dd></div>
          <div><dt>남은 금액</dt><dd>{formatWon(sum.remaining)}</dd></div>
          <div>
            <dt>예산 여유</dt>
            <dd className={sum.budgetLeft < 0 ? "danger" : ""}>{sum.budget ? formatWon(sum.budgetLeft) : "-"}</dd>
          </div>
        </dl>
        <p className="muted small">예정 총액 = 계약한 업체 총액 {formatWon(sum.contracted)} + 기타 지출 {formatWon(sum.extra)}</p>
      </section>

      {rows.length > 0 && (
        <section className="card">
          <div className="card-head"><h2>분류별</h2></div>
          <ul className="cat-list">
            {rows.map((r) => (
              <li key={r.category}>
                <div className="kv">
                  <span>{r.category}</span>
                  <span className="small"><b>{formatWon(r.planned)}</b> <span className="muted">· 납부 {formatWon(r.paid)}</span></span>
                </div>
                <Bar parts={[{ value: r.paid / maxRow, tone: "solid" }, { value: Math.max(r.planned - r.paid, 0) / maxRow, tone: "light" }]} />
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="group">
        <div className="seg seg-wide" role="tablist">
          <button type="button" role="tab" aria-selected={view === "due"} className={view === "due" ? "on" : ""} onClick={() => setView("due")}>
            납부 예정 {snap.payments.filter((p) => !p.paid).length}
          </button>
          <button type="button" role="tab" aria-selected={view === "paid"} className={view === "paid" ? "on" : ""} onClick={() => setView("paid")}>
            납부 완료 {snap.payments.filter((p) => p.paid).length}
          </button>
        </div>
        {payments.length === 0 ? (
          <p className="muted small center">{view === "due" ? "낼 돈이 없어요." : "아직 납부한 내역이 없어요."}</p>
        ) : (
          <ul className="list card">
            {payments.map((p) => {
              const v = p.vendor_id ? vendorById.get(p.vendor_id) : undefined;
              return (
                <li key={p.id} className="list-row">
                  <Check checked={p.paid} label={`${p.title} 납부 완료`} onChange={(paid) => void upsert("payments", { ...p, paid })} />
                  <button type="button" className="list-main" onClick={() => setEditing(p)}>
                    <span>{v ? `${v.name} · ${p.title}` : p.title}</span>
                    <span className="muted small">
                      {p.due_date ? formatDateShort(p.due_date) : "날짜 미정"} · {v ? v.category : p.category || "기타"} · {p.payer}
                    </span>
                  </button>
                  <span className="amount">{formatWon(p.amount)}</span>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {editing && <PaymentSheet payment={editing === "new" ? undefined : editing} onClose={() => setEditing(null)} />}
    </div>
  );
}
