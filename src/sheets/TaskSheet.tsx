import { useState } from "react";
import { Sheet } from "../components/Sheet";
import { Segmented, SelectField, TextArea, TextField, Toggle } from "../components/Fields";
import { useToast } from "../components/Toast";
import { useData } from "../lib/data-context";
import { PERIODS, newId, nowISO } from "../lib/defaults";
import { PEOPLE, type Task } from "../lib/types";

export function TaskSheet({ task, onClose }: { task?: Task; onClose: () => void }) {
  const { snap, upsert, remove } = useData();
  const toast = useToast();
  const [draft, setDraft] = useState<Task>(
    task ?? {
      id: newId(),
      title: "",
      period: "기타",
      due_date: null,
      assignee: "함께",
      done: false,
      memo: "",
      sort: snap.tasks.reduce((m, t) => Math.max(m, t.sort), 0) + 1,
      created_at: nowISO()
    }
  );
  const set = <K extends keyof Task>(k: K, v: Task[K]) => setDraft((d) => ({ ...d, [k]: v }));

  const save = async () => {
    if (!draft.title.trim()) return toast("할 일을 입력해 주세요.", "error");
    if (await upsert("tasks", { ...draft, title: draft.title.trim() })) onClose();
  };

  return (
    <Sheet
      title={task ? "할 일 수정" : "할 일 추가"}
      onClose={onClose}
      onSubmit={save}
      onDelete={task ? async () => { if (await remove("tasks", draft.id)) onClose(); } : undefined}
    >
      <TextField label="할 일" value={draft.title} onChange={(v) => set("title", v)} placeholder="예: 청첩장 문구 정하기" required />
      <SelectField label="시기" value={draft.period} onChange={(v) => set("period", v)} options={PERIODS.map((p) => ({ value: p, label: p }))} />
      <TextField label="마감일 (선택)" type="date" value={draft.due_date ?? ""} onChange={(v) => set("due_date", v || null)} />
      <Segmented label="담당" value={draft.assignee} options={PEOPLE} onChange={(v) => set("assignee", v)} />
      <Toggle label="완료" checked={draft.done} onChange={(v) => set("done", v)} />
      <TextArea label="메모" value={draft.memo} onChange={(v) => set("memo", v)} />
    </Sheet>
  );
}
