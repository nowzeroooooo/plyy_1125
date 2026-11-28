export const PEOPLE = ["함께", "신랑", "신부"] as const;
export type Person = (typeof PEOPLE)[number];

export const VENDOR_STATUSES = ["상담중", "계약완료"] as const;
export type VendorStatus = (typeof VENDOR_STATUSES)[number];

export interface Settings {
  id: 1;
  groom_name: string;
  bride_name: string;
  wedding_date: string | null; // YYYY-MM-DD
  wedding_time: string; // HH:MM 또는 ""
  venue: string;
  budget_total: number;
  tasks_seeded: boolean;
}

export interface Vendor {
  id: string;
  category: string;
  name: string;
  status: VendorStatus;
  total_amount: number;
  contact: string;
  memo: string;
  created_at: string;
}

export interface Payment {
  id: string;
  vendor_id: string | null; // null이면 업체와 상관없는 기타 지출
  category: string;
  title: string;
  amount: number;
  due_date: string | null;
  paid: boolean;
  payer: Person;
  memo: string;
  created_at: string;
}

export interface PlanEvent {
  id: string;
  title: string;
  date: string;
  time: string;
  location: string;
  memo: string;
  created_at: string;
}

export interface Task {
  id: string;
  title: string;
  period: string;
  due_date: string | null;
  assignee: Person;
  done: boolean;
  memo: string;
  sort: number;
  created_at: string;
}

export interface Snapshot {
  settings: Settings;
  vendors: Vendor[];
  payments: Payment[];
  events: PlanEvent[];
  tasks: Task[];
}

export interface RowMap {
  vendors: Vendor;
  payments: Payment;
  events: PlanEvent;
  tasks: Task;
}
export type TableName = keyof RowMap;
export const TABLES: TableName[] = ["vendors", "payments", "events", "tasks"];
