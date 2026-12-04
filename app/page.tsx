"use client";

import { useEffect, useRef, useState } from "react";
import { DEFAULT_MARKETPLACE_SNAPSHOT, type MarketplaceCommandInput, type MarketplaceSnapshot } from "../lib/marketplace";
import { Billing, ProfileEdit, Settings, Support } from "./web/account";
import { ApiSetup } from "./web/api-setup";
import { Login, PasswordReset, RiskDisclosure, Signup, Terms, Verify } from "./web/auth";
import { Builder } from "./web/builder";
import { InstitutionalControlCenter } from "./web/control-center";
import { StrategyCopilot } from "./web/copilot";
import { Dashboard } from "./web/dashboard";
import { NOTIFICATIONS } from "./web/data";
import { Landing } from "./web/landing";
import { CreatorStudio, MarketplaceDetail, StrategyMarketplace } from "./web/marketplace";
import { NotificationDetail, Notifications } from "./web/notifications";
import { OperationsCenter } from "./web/operations";
import { Backtest, ExecutionReview, Postmortem, StrategyLibrary } from "./web/research";
import { ShadowOperationCenter } from "./web/shadow-center";
import { AppHeader, AppSidebar, BottomNav } from "./web/shell";
import { safeLoadBlocks, type StrategyBlock } from "./web/strategy-blocks";
import { TransactionHistory } from "./web/transactions";
import { PUBLIC_SCREENS, SIGNUP_ONLY_SCREENS, screenFromHash, type Plan, type Profile, type Screen } from "./web/types";
import { Toast } from "./web/ui";

export default function Home() {
  const [screen, setScreen] = useState<Screen>("landing");
  const [dark, setDark] = useState(false);
  const [toast, setToast] = useState("");
  const [blocks, setBlocks] = useState<StrategyBlock[]>(safeLoadBlocks);
  const [connected, setConnected] = useState(false);
  const [demoMode, setDemoMode] = useState(false);
  const [apiReturn, setApiReturn] = useState<Screen>("dashboard");
  const [profile, setProfile] = useState<Profile>({ nickname:"정훈", email:"ops@blocktrade.example", bio:"데이터로 판단하는 장기 투자자", riskStyle:"중립형" });
  const [plan, setPlan] = useState<Plan>("Free");
  const [selectedNotification, setSelectedNotification] = useState("trade-buy");
  const [readNotifications, setReadNotifications] = useState<Set<string>>(new Set());
  const [marketplace, setMarketplace] = useState<MarketplaceSnapshot>(DEFAULT_MARKETPLACE_SNAPSHOT);
  const [selectedMarketId, setSelectedMarketId] = useState(DEFAULT_MARKETPLACE_SNAPSHOT.strategies[0].id);
  const [marketBusy, setMarketBusy] = useState("");

  useEffect(() => {
    try { localStorage.setItem("bt-blocks-v2", JSON.stringify(blocks)); } catch { /* storage can be unavailable */ }
  }, [blocks]);

  // 화면 전환을 주소(#/화면)와 맞춘다: 뒤로 가기·새로 고침·링크 공유가 같은 화면을 연다.
  const reached = useRef<Set<Screen>>(new Set(["landing"]));
  useEffect(() => {
    const canOpen = (target: Screen) => !SIGNUP_ONLY_SCREENS.includes(target) || reached.current.has(target);
    const syncFromAddress = () => {
      const target = screenFromHash(window.location.hash) ?? "landing";
      if (!canOpen(target)) return;
      reached.current.add(target);
      setScreen(target);
    };
    window.addEventListener("popstate", syncFromAddress);
    // 운영 환경에서는 로그인 확인 전에 콘솔 화면을 주소만으로 열지 않는다(아래 세션 확인에서 처리).
    const initial = screenFromHash(window.location.hash);
    const timer = initial && initial !== "landing" && canOpen(initial) && (process.env.NODE_ENV !== "production" || PUBLIC_SCREENS.includes(initial))
      ? window.setTimeout(syncFromAddress, 0)
      : undefined;
    return () => {
      window.removeEventListener("popstate", syncFromAddress);
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    const controller = new AbortController();
    fetch("/api/session", {
      headers: { Accept: "application/json" },
      cache: "no-store",
      signal: controller.signal,
    })
      .then(async (response) => {
        const payload = await response.json() as { authenticated?: boolean; user?: { displayName?: string } };
        if (!response.ok || !payload.authenticated) return;
        setConnected(true);
        if (payload.user?.displayName) {
          setProfile((current) => ({ ...current, nickname: payload.user!.displayName! }));
        }
        const requested = screenFromHash(window.location.hash);
        if (requested && !PUBLIC_SCREENS.includes(requested) && !SIGNUP_ONLY_SCREENS.includes(requested)) {
          reached.current.add(requested);
          setScreen(requested);
        } else if (new URLSearchParams(window.location.search).get("console") === "1") {
          setScreen("dashboard");
        }
      })
      .catch(() => {
        // Production remains fail-closed; the institutional console is not opened.
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!["market", "marketDetail", "creator"].includes(screen)) return;
    let active = true;
    fetch("/api/marketplace", { headers: { Accept: "application/json" }, cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("marketplace load failed");
        return response.json() as Promise<{ snapshot: MarketplaceSnapshot }>;
      })
      .then((payload) => { if (active && payload.snapshot?.strategies) setMarketplace(payload.snapshot); })
      .catch(() => {
        if (!active) return;
        setToast("전략 마켓은 예시 데이터로 표시 중입니다");
        window.setTimeout(() => setToast(""), 2200);
      });
    return () => { active = false; };
  }, [screen]);

  const go = (next: Screen) => {
    reached.current.add(next);
    if (screenFromHash(window.location.hash) !== next) {
      window.history.pushState(null, "", next === "landing" ? window.location.pathname + window.location.search : `#/${next}`);
    }
    setScreen(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const notify = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 2200);
  };
  const openApi = (returnTo: Screen) => {
    setApiReturn(returnTo);
    go("api");
  };
  const enterDemo = () => {
    setDemoMode(true);
    go("dashboard");
  };
  const openNotification = (id: string) => {
    setSelectedNotification(id);
    setReadNotifications((state) => new Set(state).add(id));
    go("notificationDetail");
  };
  const openMarket = (id: string) => {
    setSelectedMarketId(id);
    go("marketDetail");
  };
  const performMarket = async (input: MarketplaceCommandInput, message: string) => {
    setMarketBusy(input.action);
    try {
      const response = await fetch("/api/marketplace", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ ...input, requestId: crypto.randomUUID() }),
      });
      const payload = await response.json() as { snapshot?: MarketplaceSnapshot; error?: string };
      if (!response.ok || !payload.snapshot) throw new Error(payload.error || "마켓 요청을 처리하지 못했습니다");
      setMarketplace(payload.snapshot);
      notify(message);
      return true;
    } catch (error: unknown) {
      notify(error instanceof Error ? error.message : "마켓 요청을 처리하지 못했습니다");
      return false;
    } finally {
      setMarketBusy("");
    }
  };

  if (screen === "landing") return <><Landing go={go} connected={connected} />{toast && <Toast message={toast} />}</>;
  if (screen === "login") return <><Login go={go} notify={notify} enterDemo={enterDemo} />{toast && <Toast message={toast} />}</>;
  if (screen === "reset") return <><PasswordReset go={go} notify={notify} />{toast && <Toast message={toast} />}</>;
  if (screen === "terms") return <Terms go={go} />;
  if (screen === "risk") return <RiskDisclosure go={go} />;
  if (screen === "signup") return <Signup go={go} notify={notify} />;
  if (screen === "verify") return <><Verify go={go} notify={notify} />{toast && <Toast message={toast} />}</>;
  if (screen === "api") return <><ApiSetup go={go} notify={notify} backTo={apiReturn} />{toast && <Toast message={toast} />}</>;

  return <div className={dark ? "product dark" : "product"}>
    <AppHeader screen={screen} go={go} dark={dark} setDark={setDark} profile={profile} />
    <AppSidebar screen={screen} go={go} openApi={openApi} unreadCount={NOTIFICATIONS.slice(0, 2).filter((item) => !readNotifications.has(item.id)).length} />
    <main className="product-main">
      {screen === "dashboard" && <Dashboard go={go} connected={connected} demoMode={demoMode} enterDemo={enterDemo} openApi={openApi} />}
      {screen === "control" && <InstitutionalControlCenter go={go} />}
      {screen === "shadow" && <ShadowOperationCenter notify={notify} />}
      {screen === "operations" && <OperationsCenter go={go} notify={notify} />}
      {screen === "builder" && <Builder go={go} blocks={blocks} setBlocks={setBlocks} notify={notify} />}
      {screen === "copilot" && <StrategyCopilot go={go} setBlocks={setBlocks} notify={notify} />}
      {screen === "market" && <StrategyMarketplace snapshot={marketplace} plan={plan} openDetail={openMarket} go={go} />}
      {screen === "marketDetail" && <MarketplaceDetail strategy={marketplace.strategies.find((item) => item.id === selectedMarketId) || marketplace.strategies[0]} subscription={marketplace.subscriptions.find((item) => item.strategyId === selectedMarketId)} plan={plan} go={go} perform={performMarket} busy={marketBusy} />}
      {screen === "creator" && <CreatorStudio snapshot={marketplace} blocks={blocks} profile={profile} plan={plan} go={go} perform={performMarket} busy={marketBusy} />}
      {screen === "backtest" && <Backtest go={go} setBlocks={setBlocks} notify={notify} />}
      {screen === "execution" && <ExecutionReview go={go} notify={notify} />}
      {screen === "notifications" && <Notifications notify={notify} read={readNotifications} setRead={setReadNotifications} openDetail={openNotification} />}
      {screen === "notificationDetail" && <NotificationDetail itemId={selectedNotification} go={go} openApi={openApi} />}
      {screen === "transactions" && <TransactionHistory go={go} notify={notify} />}
      {screen === "library" && <StrategyLibrary go={go} setBlocks={setBlocks} notify={notify} />}
      {screen === "postmortem" && <Postmortem go={go} setBlocks={setBlocks} notify={notify} />}
      {screen === "profile" && <ProfileEdit profile={profile} setProfile={setProfile} go={go} notify={notify} />}
      {screen === "billing" && <Billing plan={plan} setPlan={setPlan} go={go} notify={notify} />}
      {screen === "support" && <Support go={go} notify={notify} />}
      {screen === "settings" && <Settings dark={dark} setDark={setDark} notify={notify} connected={connected} openApi={openApi} profile={profile} plan={plan} go={go} />}
    </main>
    <BottomNav screen={screen} go={go} />
    {toast && <Toast message={toast} />}
  </div>;
}
