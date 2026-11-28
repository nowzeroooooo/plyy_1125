import { useState } from "react";
import { Sheet } from "../components/Sheet";
import { Check, MoneyField, Segmented, SelectField, TextArea, TextField } from "../components/Fields";
import { Icon } from "../components/Icon";
import { useToast } from "../components/Toast";
import { useData } from "../lib/data-context";
import { CATEGORIES, newId, nowISO } from "../lib/defaults";
import { formatDateShort, formatWon } from "../lib/format";
import { vendorPaid, vendorPayments } from "../lib/summary";
import { VENDOR_STATUSES, type Payment, type Vendor } from "../lib/types";
import { PaymentSheet } from "./PaymentSheet";

export function VendorSheet({ vendor, onClose }: { vendor?: Vendor; onClose: () => void }) {
  const { snap, upsert, remove } = useData();
  const toast = useToast();
  const [draft, setDraft] = useState<Vendor>(
    vendor ?? { id: newId(), category: "웨딩홀", name: "", status: "상담중", total_amount: 0, contact: "", memo: "", created_at: nowISO() }
  );
  const [paymentSheet, setPaymentSheet] = useState<Payment | "new" | null>(null);
  const set = <K extends keyof Vendor>(k: K, v: Vendor[K]) => setDraft((d) => ({ ...d, [k]: v }));

  const payments = vendor ? vendorPayments(vendor.id, snap.payments) : [];
  const paid = vendor ? vendorPaid(vendor.id, snap.payments) : 0;
  const scheduled = payments.reduce((a, p) => a + p.amount, 0);

  const save = async () => {
    if (!draft.name.trim()) return toast("업체 이름을 입력해 주세요.", "error");
    if (await upsert("vendors", { ...draft, name: draft.name.trim() })) onClose();
  };

  return (
    <>
      <Sheet
        title={vendor ? "업체 정보" : "업체 추가"}
        onClose={onClose}
        onSubmit={save}
        onDelete={vendor ? async () => { if (await remove("vendors", draft.id)) onClose(); } : undefined}
        deleteLabel={payments.length ? `결제 ${payments.length}건도 함께 지워져요.` : "삭제"}
      >
        <SelectField label="분류" value={draft.category} onChange={(v) => set("category", v)} options={CATEGORIES.map((c) => ({ value: c, label: c }))} />
        <TextField label="업체 이름" value={draft.name} onChange={(v) => set("name", v)} placeholder="예: 그랜드 웨딩홀" required />
        <Segmented label="상태" value={draft.status} options={VENDOR_STATUSES} onChange={(v) => set("status", v)} />
        <MoneyField label={draft.status === "계약완료" ? "계약 총액" : "견적 금액"} value={draft.total_amount} onChange={(v) => set("total_amount", v)} />
        <TextField label="연락처" type="tel" inputMode="tel" value={draft.contact} onChange={(v) => set("contact", v)} placeholder="담당자 이름, 전화번호" />
        <TextArea label="메모" value={draft.memo} onChange={(v) => set("memo", v)} placeholder="포함 사항, 추가 비용, 위치 등" />

        <section className="sheet-section">
          <div className="section-head">
            <h3>결제 일정</h3>
            {vendor && (
              <button type="button" className="btn-add" onClick={() => setPaymentSheet("new")}>
                <Icon name="plus" size={16} /> 추가
              </button>
            )}
          </div>
          {!vendor && <p className="muted small">업체를 저장한 뒤 계약금, 중도금, 잔금 일정을 추가할 수 있어요.</p>}
          {vendor && payments.length === 0 && <p className="muted small">아직 등록된 결제가 없어요.</p>}
          {vendor && payments.length > 0 && (
            <>
              <ul className="list">
                {payments.map((p) => (
                  <li key={p.id} className="list-row">
                    <Check checked={p.paid} label={`${p.title} 납부 완료`} onChange={(v) => void upsert("payments", { ...p, paid: v })} />
                    <button type="button" className="list-main" onClick={() => setPaymentSheet(p)}>
                      <span className={p.paid ? "done" : ""}>{p.title}</span>
                      <span className="muted small">{p.due_date ? formatDateShort(p.due_date) : "날짜 미정"} · {p.payer}</span>
                    </button>
                    <span className="amount">{formatWon(p.amount)}</span>
                  </li>
                ))}
              </ul>
              <div className="kv small">
                <span>납부 {formatWon(paid)}</span>
                <span>{draft.total_amount > 0 ? `남은 금액 ${formatWon(Math.max(draft.total_amount - paid, 0))}` : `등록 합계 ${formatWon(scheduled)}`}</span>
              </div>
            </>
          )}
        </section>
      </Sheet>
      {paymentSheet && (
        <PaymentSheet payment={paymentSheet === "new" ? undefined : paymentSheet} vendorId={draft.id} onClose={() => setPaymentSheet(null)} />
      )}
    </>
  );
}
