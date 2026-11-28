import { useState } from "react";
import { Bar, Check } from "../components/Fields";
import { Icon } from "../components/Icon";
import { useData } from "../lib/data-context";
import { PERIODS } from "../lib/defaults";
import { formatDateShort, todayISO } from "../lib/format";
import { sortTasks } from "../lib/summary";
import type { Task } from "../lib/types";
import { TaskSheet } from "../sheets/TaskSheet";

const FILTERS = ["남은 일", "전체", "신랑", "신부", "함께"] as const;
type Filter = (typeof FILTERS)[number];

export function Tasks() {
  const { snap, upsert } = useData();
  const [filter, setFilter] = useState<Filter>("남은 일");
  const [editing, setEditing] = useState<Task | "new" | null>(null);
  const today = todayISO();

  const all = sortTasks(snap.tasks);
  const done = all.filter((t) => t.done).length;
  const visible = all.filter((t) =>
    filter === "전체" ? true : filter === "남은 일" ? !t.done : t.assignee === filter
  );
  const periods = [...PERIODS, ...new Set(all.map((t) => t.period).filter((p) => !PERIODS.includes(p)))];
  const groups = periods.map((p) => ({ period: p, tasks: visible.filter((t) => t.period === p) })).filter((g) => g.tasks.length);

  return (
    <div className="page">
      <header className="page-head">
        <h1>할 일</h1>
        <button type="button" className="btn-add" onClick={() => setEditing("new")}>
          <Icon name="plus" size={16} /> 할 일 추가
        </button>
      </header>

      <section className="card">
        <div className="money-row">
          <strong>{all.length ? Math.round((done / all.length) * 100) : 0}%</strong>
          <span className="muted small">{all.length}개 중 {done}개 완료</span>
        </div>
        <Bar parts={[{ value: all.length ? done / all.length : 0, tone: "solid" }]} />
      </section>

      <div className="chips chips-scroll" role="tablist">
        {FILTERS.map((f) => (
          <button key={f} type="button" role="tab" aria-selected={filter === f} className={`chip ${filter === f ? "on" : ""}`} onClick={() => setFilter(f)}>
            {f}
          </button>
        ))}
      </div>

      {groups.length === 0 && <p className="muted small center">{filter === "남은 일" ? "모두 끝냈어요!" : "해당하는 할 일이 없어요."}</p>}

      {groups.map((g) => (
        <section key={g.period} className="group">
          <h2 className="group-title">{g.period}</h2>
          <ul className="list card">
            {g.tasks.map((t) => {
              const overdue = !t.done && t.due_date !== null && t.due_date < today;
              return (
                <li key={t.id} className="list-row">
                  <Check checked={t.done} label={t.title} onChange={(v) => void upsert("tasks", { ...t, done: v })} />
                  <button type="button" className="list-main" onClick={() => setEditing(t)}>
                    <span className={t.done ? "done" : ""}>{t.title}</span>
                    {(t.due_date || t.memo) && (
                      <span className={`small ${overdue ? "danger" : "muted"}`}>
                        {[t.due_date && `${formatDateShort(t.due_date)}까지`, t.memo].filter(Boolean).join(" · ")}
                      </span>
                    )}
                  </button>
                  <span className={`who who-${t.assignee}`}>{t.assignee}</span>
                </li>
              );
            })}
          </ul>
        </section>
      ))}

      {editing && <TaskSheet task={editing === "new" ? undefined : editing} onClose={() => setEditing(null)} />}
    </div>
  );
}
