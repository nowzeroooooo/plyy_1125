import { useState } from "react";
import { Sheet } from "../components/Sheet";
import { TextArea, TextField } from "../components/Fields";
import { useToast } from "../components/Toast";
import { useData } from "../lib/data-context";
import { newId, nowISO } from "../lib/defaults";
import { todayISO } from "../lib/format";
import type { PlanEvent } from "../lib/types";

export function EventSheet({ event, date, onClose }: { event?: PlanEvent; date?: string; onClose: () => void }) {
  const { upsert, remove } = useData();
  const toast = useToast();
  const [draft, setDraft] = useState<PlanEvent>(
    event ?? { id: newId(), title: "", date: date ?? todayISO(), time: "", location: "", memo: "", created_at: nowISO() }
  );
  const set = <K extends keyof PlanEvent>(k: K, v: PlanEvent[K]) => setDraft((d) => ({ ...d, [k]: v }));

  const save = async () => {
    if (!draft.title.trim()) return toast("일정 이름을 입력해 주세요.", "error");
    if (!draft.date) return toast("날짜를 골라 주세요.", "error");
    if (await upsert("events", { ...draft, title: draft.title.trim() })) onClose();
  };

  return (
    <Sheet
      title={event ? "일정 수정" : "일정 추가"}
      onClose={onClose}
      onSubmit={save}
      onDelete={event ? async () => { if (await remove("events", draft.id)) onClose(); } : undefined}
    >
      <TextField label="일정" value={draft.title} onChange={(v) => set("title", v)} placeholder="예: 드레스 투어, 웨딩홀 미팅" required />
      <div className="two-col">
        <TextField label="날짜" type="date" value={draft.date} onChange={(v) => set("date", v)} required />
        <TextField label="시간" type="time" value={draft.time} onChange={(v) => set("time", v)} />
      </div>
      <TextField label="장소" value={draft.location} onChange={(v) => set("location", v)} placeholder="예: 청담동" />
      <TextArea label="메모" value={draft.memo} onChange={(v) => set("memo", v)} placeholder="준비물, 확인할 것" />
    </Sheet>
  );
}
