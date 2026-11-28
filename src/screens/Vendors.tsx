import { useState } from "react";
import { Bar } from "../components/Fields";
import { Icon } from "../components/Icon";
import { useData } from "../lib/data-context";
import { CATEGORIES } from "../lib/defaults";
import { formatDateShort, formatWon } from "../lib/format";
import { vendorPaid, vendorPayments } from "../lib/summary";
import type { Vendor } from "../lib/types";
import { VendorSheet } from "../sheets/VendorSheet";

export function Vendors() {
  const { snap } = useData();
  const [editing, setEditing] = useState<Vendor | "new" | null>(null);

  const contracted = snap.vendors.filter((v) => v.status === "계약완료");
  const total = contracted.reduce((a, v) => a + v.total_amount, 0);
  const categories = [...CATEGORIES, ...new Set(snap.vendors.map((v) => v.category).filter((c) => !CATEGORIES.includes(c)))];
  const groups = categories.map((c) => ({ category: c, vendors: snap.vendors.filter((v) => v.category === c) })).filter((g) => g.vendors.length);

  return (
    <div className="page">
      <header className="page-head">
        <h1>업체</h1>
        <button type="button" className="btn-add" onClick={() => setEditing("new")}>
          <Icon name="plus" size={16} /> 업체 추가
        </button>
      </header>

      <section className="summary-strip">
        <div><span className="muted small">계약 완료</span><strong>{contracted.length}곳</strong></div>
        <div><span className="muted small">상담 중</span><strong>{snap.vendors.length - contracted.length}곳</strong></div>
        <div><span className="muted small">계약 총액</span><strong>{formatWon(total)}</strong></div>
      </section>

      {groups.length === 0 && (
        <div className="empty">
          <p>아직 등록한 업체가 없어요.</p>
          <p className="muted small">웨딩홀, 스튜디오처럼 상담하거나 계약한 업체를 추가해 보세요.</p>
          <button type="button" className="btn btn-primary" onClick={() => setEditing("new")}>첫 업체 추가하기</button>
        </div>
      )}

      {groups.map((g) => (
        <section key={g.category} className="group">
          <h2 className="group-title">{g.category}</h2>
          {g.vendors.map((v) => {
            const paid = vendorPaid(v.id, snap.payments);
            const next = vendorPayments(v.id, snap.payments).find((p) => !p.paid);
            const isContracted = v.status === "계약완료";
            return (
              <button key={v.id} type="button" className="card card-link" onClick={() => setEditing(v)}>
                <div className="card-head">
                  <h3>{v.name}</h3>
                  <span className={`status ${isContracted ? "status-on" : ""}`}>{v.status}</span>
                </div>
                {v.total_amount > 0 && (
                  <>
                    <div className="money-row">
                      <strong>{formatWon(v.total_amount)}</strong>
                      <span className="muted small">{isContracted ? `납부 ${formatWon(paid)}` : "견적"}</span>
                    </div>
                    {isContracted && <Bar parts={[{ value: paid / v.total_amount, tone: "solid" }]} />}
                  </>
                )}
                {next && (
                  <div className="next-pay small">
                    다음 납부 {next.due_date ? formatDateShort(next.due_date) : "날짜 미정"} · {next.title} {formatWon(next.amount)}
                  </div>
                )}
                {v.contact && <div className="muted small">{v.contact}</div>}
              </button>
            );
          })}
        </section>
      ))}

      {editing && <VendorSheet vendor={editing === "new" ? undefined : editing} onClose={() => setEditing(null)} />}
    </div>
  );
}
