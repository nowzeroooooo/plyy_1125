import { useEffect } from "react";
import { Icon } from "./components/Icon";
import { ToastProvider } from "./components/Toast";
import { useAuth } from "./lib/auth";
import { DataProvider } from "./lib/data";
import { TABS, useRoute } from "./lib/route";
import { isDemo } from "./lib/supabase";
import { Budget } from "./screens/Budget";
import { Home } from "./screens/Home";
import { PinScreen } from "./screens/PinScreen";
import { Schedule } from "./screens/Schedule";
import { Settings } from "./screens/Settings";
import { Tasks } from "./screens/Tasks";
import { Vendors } from "./screens/Vendors";

function Shell({ onSignOut }: { onSignOut: () => void }) {
  const [route, go] = useRoute();

  useEffect(() => {
    const titles: Record<string, string> = { home: "우리 결혼 준비", vendors: "업체", budget: "비용", schedule: "일정", tasks: "할 일", settings: "설정" };
    document.title = route === "home" ? titles.home : `${titles[route]} · 우리 결혼 준비`;
  }, [route]);

  return (
    <div className="app">
      {isDemo && <div className="demo-banner">데모 모드 · 이 브라우저에만 저장돼요</div>}
      <main>
        {route === "home" && <Home go={go} />}
        {route === "vendors" && <Vendors />}
        {route === "budget" && <Budget go={go} />}
        {route === "schedule" && <Schedule />}
        {route === "tasks" && <Tasks />}
        {route === "settings" && <Settings go={go} onSignOut={onSignOut} />}
      </main>
      <nav className="tabbar" aria-label="메뉴">
        {TABS.map((t) => (
          <button key={t.id} type="button" className={route === t.id ? "on" : ""} aria-current={route === t.id ? "page" : undefined} onClick={() => go(t.id)}>
            <Icon name={t.icon} />
            <span>{t.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}

function Gate() {
  const { status, signIn, signOut } = useAuth();
  if (status === "loading") return <div className="center-screen"><div className="spinner" aria-label="불러오는 중" /></div>;
  if (status === "signedOut") return <PinScreen onSubmit={signIn} />;
  const out = () => void signOut();
  return (
    <DataProvider onSignOut={out}>
      <Shell onSignOut={out} />
    </DataProvider>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <Gate />
    </ToastProvider>
  );
}
