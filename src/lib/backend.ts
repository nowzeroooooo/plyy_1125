import { supabase } from "./supabase";
import { DEFAULT_SETTINGS, newId } from "./defaults";
import { TABLES, type RowMap, type Settings, type Snapshot, type TableName } from "./types";

export interface Backend {
  /** 로그인한 계정이 이 결혼 준비 데이터에 접근할 수 있는지 */
  checkAccess(): Promise<boolean>;
  load(): Promise<Snapshot>;
  saveSettings(settings: Settings): Promise<void>;
  upsert<T extends TableName>(table: T, rows: RowMap[T][]): Promise<void>;
  remove(table: TableName, id: string): Promise<void>;
  /** 다른 기기에서 데이터가 바뀌면 onChange를 호출합니다. 해제 함수를 돌려줍니다. */
  subscribe(onChange: () => void): () => void;
}

export function createBackend(): Backend {
  return supabase ? supabaseBackend() : localBackend();
}

/* ---------------- Supabase ---------------- */

function supabaseBackend(): Backend {
  const sb = supabase!;
  const must = <T>(res: { data: T; error: unknown }): T => {
    if (res.error) throw res.error;
    return res.data;
  };
  return {
    async checkAccess() {
      return must(await sb.rpc("is_couple")) === true;
    },
    async load() {
      const [settings, vendors, payments, events, tasks] = await Promise.all([
        sb.from("settings").select("*").eq("id", 1).maybeSingle(),
        sb.from("vendors").select("*").order("created_at"),
        sb.from("payments").select("*").order("created_at"),
        sb.from("events").select("*").order("date"),
        sb.from("tasks").select("*").order("sort")
      ]);
      return {
        settings: { ...DEFAULT_SETTINGS, ...(must(settings) ?? {}) },
        vendors: must(vendors) ?? [],
        payments: must(payments) ?? [],
        events: must(events) ?? [],
        tasks: must(tasks) ?? []
      };
    },
    async saveSettings(settings) {
      must(await sb.from("settings").upsert(settings));
    },
    async upsert(table, rows) {
      must(await sb.from(table).upsert(rows));
    },
    async remove(table, id) {
      must(await sb.from(table).delete().eq("id", id));
    },
    subscribe(onChange) {
      const channel = sb.channel("wedding-sync");
      for (const table of [...TABLES, "settings"]) {
        channel.on("postgres_changes", { event: "*", schema: "public", table }, () => onChange());
      }
      channel.subscribe();
      return () => {
        void sb.removeChannel(channel);
      };
    }
  };
}

/* ---------------- 데모 모드 (이 브라우저에만 저장) ---------------- */

const DEMO_KEY = "our-wedding-demo-v1";

function demoSeed(): Snapshot {
  const t = new Date().toISOString();
  const hall = newId();
  const studio = newId();
  const dress = newId();
  return {
    settings: { ...DEFAULT_SETTINGS, wedding_date: "2027-09-05", wedding_time: "12:00", venue: "예시 웨딩홀", budget_total: 35_000_000 },
    vendors: [
      { id: hall, category: "웨딩홀", name: "예시 웨딩홀", status: "계약완료", total_amount: 18_000_000, contact: "02-000-0000", memo: "보증 인원 250명", created_at: t },
      { id: studio, category: "스튜디오", name: "예시 스튜디오", status: "계약완료", total_amount: 2_500_000, contact: "", memo: "", created_at: t },
      { id: dress, category: "드레스", name: "예시 드레스샵", status: "상담중", total_amount: 3_000_000, contact: "", memo: "12월 투어 예정", created_at: t }
    ],
    payments: [
      { id: newId(), vendor_id: hall, category: "", title: "계약금", amount: 3_000_000, due_date: "2026-11-02", paid: true, payer: "함께", memo: "", created_at: t },
      { id: newId(), vendor_id: hall, category: "", title: "잔금", amount: 15_000_000, due_date: "2027-09-05", paid: false, payer: "함께", memo: "", created_at: t },
      { id: newId(), vendor_id: studio, category: "", title: "계약금", amount: 500_000, due_date: "2026-11-20", paid: true, payer: "신랑", memo: "", created_at: t },
      { id: newId(), vendor_id: studio, category: "", title: "중도금", amount: 1_500_000, due_date: "2026-12-14", paid: false, payer: "함께", memo: "", created_at: t },
      { id: newId(), vendor_id: null, category: "예물", title: "커플링", amount: 1_200_000, due_date: null, paid: false, payer: "함께", memo: "", created_at: t }
    ],
    events: [
      { id: newId(), title: "드레스 투어", date: "2026-12-06", time: "14:00", location: "청담", memo: "", created_at: t },
      { id: newId(), title: "본식 스냅 상담", date: "2026-12-19", time: "11:00", location: "", memo: "", created_at: t }
    ],
    tasks: []
  };
}

function localBackend(): Backend {
  const read = (): Snapshot => {
    try {
      const raw = localStorage.getItem(DEMO_KEY);
      if (raw) return JSON.parse(raw) as Snapshot;
    } catch {
      /* 저장소를 쓸 수 없으면 아래 기본값 사용 */
    }
    const seed = demoSeed();
    write(seed);
    return seed;
  };
  let memory: Snapshot | null = null;
  const write = (snap: Snapshot) => {
    memory = snap;
    try {
      localStorage.setItem(DEMO_KEY, JSON.stringify(snap));
    } catch {
      /* 메모리에만 유지 */
    }
  };
  const get = () => memory ?? read();
  return {
    async checkAccess() {
      return true;
    },
    async load() {
      memory = null;
      return structuredClone(get());
    },
    async saveSettings(settings) {
      write({ ...get(), settings });
    },
    async upsert(table, rows) {
      const snap = get();
      const list = [...(snap[table] as RowMap[typeof table][])];
      for (const row of rows) {
        const i = list.findIndex((r) => r.id === row.id);
        if (i === -1) list.push(row);
        else list[i] = row;
      }
      write({ ...snap, [table]: list });
    },
    async remove(table, id) {
      const snap = get();
      const next: Snapshot = { ...snap, [table]: (snap[table] as { id: string }[]).filter((r) => r.id !== id) };
      if (table === "vendors") next.payments = next.payments.filter((p) => p.vendor_id !== id);
      write(next);
    },
    subscribe(onChange) {
      const handler = (e: StorageEvent) => {
        if (e.key === DEMO_KEY) onChange();
      };
      window.addEventListener("storage", handler);
      return () => window.removeEventListener("storage", handler);
    }
  };
}
