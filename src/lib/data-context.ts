import { createContext, useContext } from "react";
import type { RowMap, Settings, Snapshot, TableName } from "./types";

export interface DataApi {
  snap: Snapshot;
  saveSettings(settings: Settings): Promise<boolean>;
  upsert<T extends TableName>(table: T, row: RowMap[T]): Promise<boolean>;
  remove(table: TableName, id: string): Promise<boolean>;
}

export const DataContext = createContext<DataApi | null>(null);

export function useData(): DataApi {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error("useData must be used inside DataProvider");
  return ctx;
}
