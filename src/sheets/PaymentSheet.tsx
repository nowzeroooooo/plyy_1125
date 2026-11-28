import { useState } from "react";
import { Sheet } from "../components/Sheet";
import { MoneyField, Segmented, SelectField, TextArea, TextField, Toggle } from "../components/Fields";
import { useData } from "../lib/data-context";
import { CATEGORIES, newId, nowISO } from "../lib/defaults";
import { useToast } from "../components/Toast";
import { PEOPLE, type Payment } from "../lib/types";

const QUICK_TITLES = ["계약금", "중도금", "잔금"];

export function PaymentSheet({ payment, vendorId = null, onClose }: { payment?: Payment; vendorId?: string | null; onClose: () => void }) {
  const { snap, upsert, remove } = useData();
  const toast = useToast();
  const [draft, setDraft] = useState<Payment>(
    payment ?? {
      id: newId(),
      vendor_id: vendorId,
      category: "기타",
      title: "",
      amount: 0,
      due_date: null,
      paid: false,
      payer: "함께",
      memo: "",
      created_at: nowISO()
    }
  );
  const set = <K extends keyof Payment>(k: K, v: Payment[K]) => setDraft((d) => ({ ...d, [k]: v }));

  const save = async () => {
    if (!draft.title.trim()) return toast("항목 이름을 입력해 주세요.", "error");
    if (await upsert("payments", { ...draft, title: draft.title.trim() })) onClose();
  };

  return (
    <Sheet
      title={payment ? "결제 수정" : draft.vendor_id ? "결제 일정 추가" : "지출 추가"}
      onClose={onClose}
      onSubmit={save}
      onDelete={payment ? async () => { if (await remove("payments", draft.id)) onClose(); } : undefined}
    >
      <SelectField
        label="업체"
        value={draft.vendor_id ?? ""}
        onChange={(v) => set("vendor_id", v || null)}
        options={[{ value: "", label: "업체 없음 (기타 지출)" }, ...snap.vendors.map((v) => ({ value: v.id, label: `${v.name} · ${v.category}` }))]}
      />
      {!draft.vendor_id && (
        <SelectField label="분류" value={draft.category || "기타"} onChange={(v) => set("category", v)} options={CATEGORIES.map((c) => ({ value: c, label: c }))} />
      )}
      <TextField label="항목" value={draft.title} onChange={(v) => set("title", v)} placeholder={draft.vendor_id ? "계약금, 중도금, 잔금" : "예: 커플링"} required />
      {draft.vendor_id && (
        <div className="chips">
          {QUICK_TITLES.map((t) => (
            <button key={t} type="button" className={`chip ${draft.title === t ? "on" : ""}`} onClick={() => set("title", t)}>{t}</button>
          ))}
        </div>
      )}
      <MoneyField label="금액" value={draft.amount} onChange={(v) => set("amount", v)} />
      <TextField label="납부일" type="date" value={draft.due_date ?? ""} onChange={(v) => set("due_date", v || null)} />
      <Toggle label="납부 완료" checked={draft.paid} onChange={(v) => set("paid", v)} />
      <Segmented label="누가 내나요" value={draft.payer} options={PEOPLE} onChange={(v) => set("payer", v)} />
      <TextArea label="메모" value={draft.memo} onChange={(v) => set("memo", v)} placeholder="계좌, 카드 할부 등" />
    </Sheet>
  );
}
