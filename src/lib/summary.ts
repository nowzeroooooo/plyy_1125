import type { Payment, Settings, Snapshot, Task, Vendor } from "./types";
import { CATEGORIES, PERIODS } from "./defaults";

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

export interface BudgetSummary {
  budget: number;
  contracted: number; // 계약 완료 업체 총액
  extra: number; // 업체 외 기타 지출
  planned: number; // 예정 총액 = 계약 + 기타
  paid: number; // 납부 완료 합계
  remaining: number; // 앞으로 낼 돈
  budgetLeft: number; // 예산 여유 (음수면 초과)
}

export function budgetSummary(settings: Settings, vendors: Vendor[], payments: Payment[]): BudgetSummary {
  const contracted = sum(vendors.filter((v) => v.status === "계약완료").map((v) => v.total_amount));
  const extra = sum(payments.filter((p) => !p.vendor_id).map((p) => p.amount));
  const planned = contracted + extra;
  const paid = sum(payments.filter((p) => p.paid).map((p) => p.amount));
  return {
    budget: settings.budget_total,
    contracted,
    extra,
    planned,
    paid,
    remaining: Math.max(planned - paid, 0),
    budgetLeft: settings.budget_total - planned
  };
}

export function vendorPayments(vendorId: string, payments: Payment[]): Payment[] {
  return sortPayments(payments.filter((p) => p.vendor_id === vendorId));
}

export function vendorPaid(vendorId: string, payments: Payment[]): number {
  return sum(payments.filter((p) => p.vendor_id === vendorId && p.paid).map((p) => p.amount));
}

export interface CategoryRow {
  category: string;
  planned: number;
  paid: number;
}

export function categoryBreakdown(vendors: Vendor[], payments: Payment[]): CategoryRow[] {
  const rows = new Map<string, CategoryRow>();
  const row = (category: string) => {
    let r = rows.get(category);
    if (!r) rows.set(category, (r = { category, planned: 0, paid: 0 }));
    return r;
  };
  const vendorById = new Map(vendors.map((v) => [v.id, v]));
  for (const v of vendors) if (v.status === "계약완료") row(v.category).planned += v.total_amount;
  for (const p of payments) {
    const v = p.vendor_id ? vendorById.get(p.vendor_id) : undefined;
    const r = row(v ? v.category : p.category || "기타");
    if (!p.vendor_id) r.planned += p.amount;
    if (p.paid) r.paid += p.amount;
  }
  const order = (c: string) => {
    const i = CATEGORIES.indexOf(c);
    return i === -1 ? CATEGORIES.length : i;
  };
  return [...rows.values()].filter((r) => r.planned || r.paid).sort((a, b) => order(a.category) - order(b.category));
}

export function sortPayments(payments: Payment[]): Payment[] {
  return [...payments].sort((a, b) => {
    if (a.due_date && b.due_date) return a.due_date.localeCompare(b.due_date);
    if (a.due_date) return -1;
    if (b.due_date) return 1;
    return a.created_at.localeCompare(b.created_at);
  });
}

export function sortTasks(tasks: Task[]): Task[] {
  const p = (t: Task) => {
    const i = PERIODS.indexOf(t.period);
    return i === -1 ? PERIODS.length : i;
  };
  return [...tasks].sort((a, b) => p(a) - p(b) || a.sort - b.sort || a.created_at.localeCompare(b.created_at));
}

export type TimelineKind = "event" | "payment" | "task";
export interface TimelineItem {
  key: string;
  kind: TimelineKind;
  id: string;
  date: string;
  time: string;
  title: string;
  sub: string;
}

/** 일정, 납부 예정일(미납), 할 일 마감일(미완료)을 날짜순으로 합칩니다. */
export function buildTimeline(snap: Pick<Snapshot, "events" | "payments" | "tasks" | "vendors">, formatMoney: (n: number) => string): TimelineItem[] {
  const vendorById = new Map(snap.vendors.map((v) => [v.id, v]));
  const items: TimelineItem[] = [];
  for (const e of snap.events) {
    items.push({ key: `e-${e.id}`, kind: "event", id: e.id, date: e.date, time: e.time, title: e.title, sub: e.location });
  }
  for (const p of snap.payments) {
    if (!p.due_date || p.paid) continue;
    const v = p.vendor_id ? vendorById.get(p.vendor_id) : undefined;
    items.push({
      key: `p-${p.id}`,
      kind: "payment",
      id: p.id,
      date: p.due_date,
      time: "",
      title: v ? `${v.name} ${p.title}` : p.title,
      sub: `${formatMoney(p.amount)} 납부`
    });
  }
  for (const t of snap.tasks) {
    if (!t.due_date || t.done) continue;
    items.push({ key: `t-${t.id}`, kind: "task", id: t.id, date: t.due_date, time: "", title: t.title, sub: `할 일 · ${t.assignee}` });
  }
  return items.sort((a, b) => a.date.localeCompare(b.date) || (a.time || "99").localeCompare(b.time || "99"));
}
