import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { createBackend } from "./backend";
import { buildDefaultTasks } from "./defaults";
import { DataContext, type DataApi } from "./data-context";
import { useToast } from "../components/Toast";
import type { RowMap, Snapshot, TableName } from "./types";

type Phase = { phase: "loading" } | { phase: "denied" } | { phase: "error"; message: string } | { phase: "ready"; snap: Snapshot };

const SAVE_ERROR = "저장하지 못했어요. 인터넷 연결을 확인하고 다시 시도해 주세요.";

export function DataProvider({ children, onSignOut }: { children: ReactNode; onSignOut: () => void }) {
  const backend = useMemo(() => createBackend(), []);
  const toast = useToast();
  const [state, setState] = useState<Phase>({ phase: "loading" });
  const timer = useRef<number | undefined>(undefined);
  const [attempt, setAttempt] = useState(0);

  const reload = useCallback(async () => {
    try {
      const snap = await backend.load();
      setState({ phase: "ready", snap });
    } catch {
      /* 화면에 있는 데이터를 그대로 둡니다 */
    }
  }, [backend]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        if (!(await backend.checkAccess())) {
          if (!cancelled) setState({ phase: "denied" });
          return;
        }
        let snap = await backend.load();
        if (!snap.settings.tasks_seeded) {
          if (snap.tasks.length === 0) await backend.upsert("tasks", buildDefaultTasks());
          await backend.saveSettings({ ...snap.settings, tasks_seeded: true });
          snap = await backend.load();
        }
        if (!cancelled) setState({ phase: "ready", snap });
      } catch {
        if (!cancelled) setState({ phase: "error", message: "데이터를 불러오지 못했어요. 인터넷 연결을 확인해 주세요." });
      }
    })();

    const schedule = () => {
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => void reload(), 300);
    };
    const unsubscribe = backend.subscribe(schedule);
    const onVisible = () => document.visibilityState === "visible" && schedule();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      cancelled = true;
      unsubscribe();
      window.clearTimeout(timer.current);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [backend, reload, attempt]);

  const patch = useCallback((fn: (s: Snapshot) => Snapshot) => {
    setState((prev) => (prev.phase === "ready" ? { phase: "ready", snap: fn(prev.snap) } : prev));
  }, []);

  const api = useMemo<Omit<DataApi, "snap">>(
    () => ({
      async saveSettings(settings) {
        patch((s) => ({ ...s, settings }));
        try {
          await backend.saveSettings(settings);
          return true;
        } catch {
          toast(SAVE_ERROR, "error");
          void reload();
          return false;
        }
      },
      async upsert<T extends TableName>(table: T, row: RowMap[T]) {
        patch((s) => {
          const list = s[table] as RowMap[T][];
          const i = list.findIndex((r) => r.id === row.id);
          const next = i === -1 ? [...list, row] : list.map((r) => (r.id === row.id ? row : r));
          return { ...s, [table]: next };
        });
        try {
          await backend.upsert(table, [row]);
          return true;
        } catch {
          toast(SAVE_ERROR, "error");
          void reload();
          return false;
        }
      },
      async remove(table, id) {
        patch((s) => {
          const next = { ...s, [table]: (s[table] as { id: string }[]).filter((r) => r.id !== id) } as Snapshot;
          if (table === "vendors") next.payments = next.payments.filter((p) => p.vendor_id !== id);
          return next;
        });
        try {
          await backend.remove(table, id);
          return true;
        } catch {
          toast("삭제하지 못했어요. 다시 시도해 주세요.", "error");
          void reload();
          return false;
        }
      }
    }),
    [backend, patch, reload, toast]
  );

  if (state.phase === "loading") return <div className="center-screen"><div className="spinner" aria-label="불러오는 중" /></div>;
  if (state.phase === "denied" || state.phase === "error") {
    return (
      <div className="center-screen">
        <div className="notice">
          <h2>{state.phase === "denied" ? "접근 권한이 없어요" : "불러오지 못했어요"}</h2>
          <p>
            {state.phase === "denied"
              ? "Supabase의 app_account 표에 공용 계정 이메일이 등록되어 있는지 확인해 주세요. (README의 설정 4단계)"
              : state.message}
          </p>
          <div className="row-gap">
            {state.phase === "error" && (
              <button className="btn" type="button" onClick={() => { setState({ phase: "loading" }); setAttempt((n) => n + 1); }}>
                다시 시도
              </button>
            )}
            <button className="btn btn-ghost" type="button" onClick={onSignOut}>로그아웃</button>
          </div>
        </div>
      </div>
    );
  }
  return <DataContext.Provider value={{ snap: state.snap, ...api }}>{children}</DataContext.Provider>;
}
