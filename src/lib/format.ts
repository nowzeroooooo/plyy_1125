const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

/** 1,120만 원 / 1,120만 5,000원 / 5,000원 */
export function formatWon(value: number): string {
  const sign = value < 0 ? "-" : "";
  const n = Math.abs(Math.round(value));
  if (n < 10000) return `${sign}${n.toLocaleString("ko-KR")}원`;
  const man = Math.floor(n / 10000);
  const rest = n % 10000;
  return `${sign}${man.toLocaleString("ko-KR")}만${rest ? ` ${rest.toLocaleString("ko-KR")}원` : " 원"}`;
}

export function pad(n: number) {
  return String(n).padStart(2, "0");
}

export function toISODate(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function todayISO(): string {
  return toISODate(new Date());
}

export function parseISODate(s: string): Date {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function daysBetween(from: string, to: string): number {
  return Math.round((parseISODate(to).getTime() - parseISODate(from).getTime()) / 86_400_000);
}

export function ddayLabel(days: number): string {
  if (days === 0) return "D-DAY";
  return days > 0 ? `D-${days}` : `D+${-days}`;
}

export function weekday(s: string): string {
  return WEEKDAYS[parseISODate(s).getDay()];
}

/** 2027년 9월 5일 일요일 */
export function formatDateLong(s: string): string {
  const d = parseISODate(s);
  return `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일 ${WEEKDAYS[d.getDay()]}요일`;
}

/** 12.6 (토) — 올해가 아니면 2027.9.5 (일) */
export function formatDateShort(s: string, today = todayISO()): string {
  const d = parseISODate(s);
  const sameYear = d.getFullYear() === parseISODate(today).getFullYear();
  const md = `${d.getMonth() + 1}.${d.getDate()}`;
  return `${sameYear ? md : `${d.getFullYear()}.${md}`} (${WEEKDAYS[d.getDay()]})`;
}

/** 14:30 → 오후 2시 30분 */
export function formatTime(t: string): string {
  if (!/^\d{1,2}:\d{2}/.test(t)) return "";
  const [h, m] = t.split(":").map(Number);
  const ampm = h < 12 ? "오전" : "오후";
  const h12 = h % 12 || 12;
  return `${ampm} ${h12}시${m ? ` ${m}분` : ""}`;
}
