import { useMemo, useState } from "react";
import { Icon } from "../components/Icon";
import { useData } from "../lib/data-context";
import { formatDateShort, formatTime, formatWon, pad, todayISO, weekday } from "../lib/format";
import { buildTimeline, type TimelineItem } from "../lib/summary";
import { EventSheet } from "../sheets/EventSheet";
import { PaymentSheet } from "../sheets/PaymentSheet";
import { TaskSheet } from "../sheets/TaskSheet";

const WEEK = ["일", "월", "화", "수", "목", "금", "토"];
const KIND_LABEL = { event: "일정", payment: "납부", task: "할 일" } as const;

type Open = { kind: "event" | "payment" | "task"; id: string } | { kind: "new" } | null;

export function Schedule() {
  const { snap } = useData();
  const today = todayISO();
  const [month, setMonth] = useState(() => today.slice(0, 7)); // YYYY-MM
  const [selected, setSelected] = useState<string | null>(null);
  const [open, setOpen] = useState<Open>(null);

  const items = useMemo(() => buildTimeline(snap, formatWon), [snap]);
  const byDate = useMemo(() => {
    const m = new Map<string, TimelineItem[]>();
    for (const i of items) m.set(i.date, [...(m.get(i.date) ?? []), i]);
    return m;
  }, [items]);

  const [y, mo] = month.split("-").map(Number);
  const firstDay = new Date(y, mo - 1, 1).getDay();
  const daysInMonth = new Date(y, mo, 0).getDate();
  const cells: (string | null)[] = [
    ...Array.from({ length: firstDay }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => `${month}-${pad(i + 1)}`)
  ];
  while (cells.length % 7) cells.push(null);

  const shift = (delta: number) => {
    const d = new Date(y, mo - 1 + delta, 1);
    setMonth(`${d.getFullYear()}-${pad(d.getMonth() + 1)}`);
    setSelected(null);
  };

  const list = selected ? byDate.get(selected) ?? [] : items.filter((i) => i.date.startsWith(month));
  const wedding = snap.settings.wedding_date;

  return (
    <div className="page">
      <header className="page-head">
        <h1>일정</h1>
        <button type="button" className="btn-add" onClick={() => setOpen({ kind: "new" })}>
          <Icon name="plus" size={16} /> 일정 추가
        </button>
      </header>

      <section className="card calendar">
        <div className="cal-head">
          <button type="button" className="icon-btn" onClick={() => shift(-1)} aria-label="이전 달"><Icon name="left" /></button>
          <button type="button" className="cal-title" onClick={() => { setMonth(today.slice(0, 7)); setSelected(null); }}>
            {y}년 {mo}월
          </button>
          <button type="button" className="icon-btn" onClick={() => shift(1)} aria-label="다음 달"><Icon name="right" /></button>
        </div>
        <div className="cal-grid">
          {WEEK.map((w, i) => (
            <span key={w} className={`cal-week ${i === 0 ? "sun" : ""}`}>{w}</span>
          ))}
          {cells.map((d, i) => {
            if (!d) return <span key={i} />;
            const dayItems = byDate.get(d) ?? [];
            const kinds = [...new Set(dayItems.map((x) => x.kind))];
            const cls = ["cal-day", d === today && "today", d === selected && "selected", d === wedding && "wedding", i % 7 === 0 && "sun"].filter(Boolean).join(" ");
            return (
              <button key={d} type="button" className={cls} onClick={() => setSelected(d === selected ? null : d)} aria-label={`${d} 일정 ${dayItems.length}개`}>
                <span>{Number(d.slice(8))}</span>
                <span className="dots">{kinds.map((k) => <i key={k} className={k} />)}</span>
              </button>
            );
          })}
        </div>
        <div className="legend small">
          <span><b className="dot-event" />일정</span>
          <span><b className="dot-payment" />납부</span>
          <span><b className="dot-task" />할 일 마감</span>
          {wedding && <span><b className="dot-wedding" />결혼식</span>}
        </div>
      </section>

      <section className="group">
        <h2 className="group-title">{selected ? formatDateShort(selected) : `${mo}월 전체`}</h2>
        {list.length === 0 ? (
          <div className="empty">
            <p className="muted small">{selected ? "이 날은 일정이 없어요." : "이번 달은 일정이 없어요."}</p>
            {selected && <button type="button" className="btn btn-ghost" onClick={() => setOpen({ kind: "new" })}>이 날 일정 추가</button>}
          </div>
        ) : (
          <ul className="list card">
            {list.map((i) => (
              <li key={i.key}>
                <button type="button" className="list-row list-row-btn" onClick={() => setOpen({ kind: i.kind, id: i.id })}>
                  <span className={`date-badge ${i.kind}`}>
                    {formatDateShort(i.date).split(" ")[0]}
                    <small>{weekday(i.date)}</small>
                  </span>
                  <span className="list-main">
                    <span>{i.title}</span>
                    <span className="muted small">{[KIND_LABEL[i.kind], i.time && formatTime(i.time), i.sub].filter(Boolean).join(" · ")}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {open?.kind === "new" && <EventSheet date={selected ?? undefined} onClose={() => setOpen(null)} />}
      {open?.kind === "event" && <EventSheet event={snap.events.find((e) => e.id === open.id)} onClose={() => setOpen(null)} />}
      {open?.kind === "payment" && <PaymentSheet payment={snap.payments.find((p) => p.id === open.id)} onClose={() => setOpen(null)} />}
      {open?.kind === "task" && <TaskSheet task={snap.tasks.find((t) => t.id === open.id)} onClose={() => setOpen(null)} />}
    </div>
  );
}
