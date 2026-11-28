import { Bar, Check } from "../components/Fields";
import { Icon } from "../components/Icon";
import { useData } from "../lib/data-context";
import { daysBetween, ddayLabel, formatDateLong, formatDateShort, formatTime, formatWon, todayISO, weekday } from "../lib/format";
import type { Go } from "../lib/route";
import { budgetSummary, buildTimeline, sortTasks } from "../lib/summary";

export function Home({ go }: { go: Go }) {
  const { snap, upsert } = useData();
  const s = snap.settings;
  const today = todayISO();
  const sum = budgetSummary(s, snap.vendors, snap.payments);
  const upcoming = buildTimeline(snap, formatWon).filter((i) => i.date >= today).slice(0, 3);
  const tasks = sortTasks(snap.tasks);
  const done = tasks.filter((t) => t.done).length;
  const openTasks = tasks.filter((t) => !t.done).slice(0, 4);
  const base = Math.max(sum.budget, sum.planned, 1);

  return (
    <div className="page">
      <header className="page-head">
        <span className="couple">{s.groom_name} <Icon name="heart" size={14} /> {s.bride_name}</span>
        <button type="button" className="icon-btn" onClick={() => go("settings")} aria-label="설정">
          <Icon name="gear" />
        </button>
      </header>

      {s.wedding_date ? (
        <section className="hero">
          <div className="hero-label">우리의 결혼식까지</div>
          <div className="dday">{ddayLabel(daysBetween(today, s.wedding_date))}</div>
          <div className="hero-date">
            {formatDateLong(s.wedding_date)}
            {s.wedding_time && ` · ${formatTime(s.wedding_time)}`}
          </div>
          {s.venue && <div className="muted">{s.venue}</div>}
        </section>
      ) : (
        <section className="hero">
          <div className="hero-label">결혼식 날짜를 정하셨나요?</div>
          <div className="dday dday-empty">D-?</div>
          <button type="button" className="btn btn-primary" onClick={() => go("settings")}>예식 날짜 입력하기</button>
        </section>
      )}

      <button type="button" className="card card-link" onClick={() => go("budget")}>
        <div className="card-head">
          <h2>예산</h2>
          <span className="muted small">{sum.budget ? `총 ${formatWon(sum.budget)}` : "총예산 미입력"}</span>
        </div>
        <div className="money-row">
          <strong>{formatWon(sum.paid)}</strong>
          <span className="muted small">냈어요 · 남은 금액 {formatWon(sum.remaining)}</span>
        </div>
        <Bar parts={[{ value: sum.paid / base, tone: "solid" }, { value: sum.remaining / base, tone: "light" }]} />
        <div className="legend small">
          <span><b className="solid" />납부</span>
          <span><b className="light" />남은 금액</span>
          {sum.budget > 0 && (
            <span className={sum.budgetLeft < 0 ? "danger" : ""}>
              {sum.budgetLeft < 0 ? `예산 ${formatWon(-sum.budgetLeft)} 초과` : `예산 여유 ${formatWon(sum.budgetLeft)}`}
            </span>
          )}
        </div>
      </button>

      <section className="card">
        <div className="card-head">
          <h2>다가오는 일정</h2>
          <button type="button" className="link" onClick={() => go("schedule")}>전체</button>
        </div>
        {upcoming.length === 0 ? (
          <p className="muted small">예정된 일정이 없어요.</p>
        ) : (
          <ul className="list">
            {upcoming.map((i) => (
              <li key={i.key}>
                <button type="button" className="list-row list-row-btn" onClick={() => go("schedule")}>
                  <span className={`date-badge ${i.kind}`}>
                    {formatDateShort(i.date).split(" ")[0]}
                    <small>{weekday(i.date)}</small>
                  </span>
                  <span className="list-main">
                    <span>{i.title}</span>
                    <span className="muted small">{[i.time && formatTime(i.time), i.sub].filter(Boolean).join(" · ")}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="card">
        <div className="card-head">
          <h2>할 일</h2>
          <button type="button" className="link" onClick={() => go("tasks")}>{done} / {tasks.length}</button>
        </div>
        {openTasks.length === 0 ? (
          <p className="muted small">남은 할 일이 없어요.</p>
        ) : (
          <ul className="list">
            {openTasks.map((t) => (
              <li key={t.id} className="list-row">
                <Check checked={t.done} label={t.title} onChange={(v) => void upsert("tasks", { ...t, done: v })} />
                <span className="list-main">
                  <span>{t.title}</span>
                  <span className="muted small">{t.due_date ? `${formatDateShort(t.due_date)}까지` : t.period}</span>
                </span>
                <span className={`who who-${t.assignee}`}>{t.assignee}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
