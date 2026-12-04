export const SCREEN_IDS = [
  "landing",
  "login",
  "reset",
  "terms",
  "risk",
  "signup",
  "verify",
  "api",
  "dashboard",
  "control",
  "shadow",
  "operations",
  "builder",
  "copilot",
  "market",
  "marketDetail",
  "creator",
  "backtest",
  "execution",
  "notifications",
  "notificationDetail",
  "transactions",
  "library",
  "postmortem",
  "profile",
  "billing",
  "support",
  "settings",
] as const;
export type Screen = (typeof SCREEN_IDS)[number];

// 주소(#/화면)로 바로 열 수 있는 화면. 가입 단계(signup·verify·risk)는 앞 단계를 거쳐야 열린다.
export const PUBLIC_SCREENS: readonly Screen[] = ["landing", "login", "reset", "terms"];
export const SIGNUP_ONLY_SCREENS: readonly Screen[] = ["signup", "verify", "risk"];

export function screenFromHash(hash: string): Screen | null {
  const id = hash.replace(/^#\/?/, "");
  return (SCREEN_IDS as readonly string[]).includes(id) ? (id as Screen) : null;
}

export type Profile = { nickname: string; email: string; bio: string; riskStyle: string };
export type Plan = "Free" | "Pro" | "Gold";
export const PLAN_LABELS: Record<Plan, string> = { Free:"무료", Pro:"프로", Gold:"골드" };
export type NotificationItem = { id: string; category: string; title: string; body: string; time: string; icon: string; detail: string };
export type ExchangeReadiness = { mode: "demo" | "live"; ready: boolean; liveReady: boolean; liveBlockers: string[]; missing: string[]; withdrawalsAllowed: false };
export type CommerceReadiness = { demoReady: boolean; liveReady: boolean; payment: { mode: "demo" | "live"; provider: string; ready: boolean; missingEnvironmentKeys: string[] }; blockers: { code: string; satisfied: boolean; note: string }[] };
