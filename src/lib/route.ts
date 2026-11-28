import { useCallback, useEffect, useState } from "react";
import type { IconName } from "../components/Icon";

export const TABS: { id: Route; label: string; icon: IconName }[] = [
  { id: "home", label: "홈", icon: "home" },
  { id: "vendors", label: "업체", icon: "vendor" },
  { id: "budget", label: "비용", icon: "money" },
  { id: "schedule", label: "일정", icon: "cal" },
  { id: "tasks", label: "할 일", icon: "todo" }
];

export type Route = "home" | "vendors" | "budget" | "schedule" | "tasks" | "settings";
const ROUTES: Route[] = ["home", "vendors", "budget", "schedule", "tasks", "settings"];

const fromHash = (): Route => {
  const h = window.location.hash.replace(/^#\/?/, "") as Route;
  return ROUTES.includes(h) ? h : "home";
};

export function useRoute(): [Route, (r: Route) => void] {
  const [route, setRoute] = useState<Route>(fromHash);
  useEffect(() => {
    const onHash = () => setRoute(fromHash());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
  const go = useCallback((r: Route) => {
    if (r === fromHash()) {
      window.scrollTo({ top: 0 });
      return;
    }
    window.location.hash = r === "home" ? "" : r;
    window.scrollTo({ top: 0 });
  }, []);
  return [route, go];
}

export type Go = (r: Route) => void;
