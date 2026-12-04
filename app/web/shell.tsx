import { Icon } from "../shared/icons";
import { PRIMARY_NAV, SIDEBAR_NAV } from "./data";
import { type Profile, type Screen } from "./types";
import { Logo } from "./ui";

export function AppHeader({ screen, go, dark, setDark, profile }: { screen: Screen; go: (screen: Screen) => void; dark: boolean; setDark: (value: boolean) => void; profile: Profile }) {
  return <header className="app-header institutional-header"><button type="button" className="header-logo" onClick={() => go("dashboard")} aria-label="대시보드로 이동"><Logo /></button><nav aria-label="웹 주요 메뉴">{PRIMARY_NAV.map((item) => <button type="button" className={screen === item.id ? "active" : ""} aria-label={item.id === "operations" ? "운영센터" : item.id === "builder" ? "전략 빌더" : item.id === "market" ? "전략 마켓" : undefined} aria-current={screen === item.id ? "page" : undefined} key={item.id} onClick={() => go(item.id)}>{item.label}</button>)}</nav><div className="header-actions"><span className="mode-chip">모의</span><button type="button" onClick={() => setDark(!dark)}>{dark ? "라이트" : "다크"}</button><button type="button" className={screen === "settings" ? "active" : ""} aria-label="설정" onClick={() => go("settings")}>관리</button><button type="button" className="user-chip" onClick={() => go("profile")} aria-label="프로필 편집">{profile.nickname.slice(0, 2)}</button></div></header>;
}

export function AppSidebar({ screen, go, openApi, unreadCount }: { screen: Screen; go: (screen: Screen) => void; openApi: (returnTo: Screen) => void; unreadCount: number }) {
  const navigate = (next: Screen) => next === "api" ? openApi("dashboard") : go(next);
  return <aside className="app-sidebar institutional-sidebar"><label>투자 운용</label>{SIDEBAR_NAV.slice(0,6).map((item) => <button type="button" className={screen === item.id ? "active" : ""} aria-label={item.id === "builder" ? "전략 빌더" : undefined} key={item.id} onClick={() => navigate(item.id)}><i><Icon name={item.icon} size={18} /></i>{item.label}</button>)}<label>감독·관리</label>{SIDEBAR_NAV.slice(6).map((item) => <button type="button" className={screen === item.id ? "active" : ""} aria-label={item.id === "notifications" ? "알림" : item.id === "settings" ? "설정" : undefined} key={item.id} onClick={() => navigate(item.id)}><i><Icon name={item.icon} size={18} /></i>{item.label}{item.id === "notifications" && unreadCount > 0 && <em>{unreadCount}</em>}</button>)}</aside>;
}

export function BottomNav({ screen, go }: { screen: Screen; go: (screen: Screen) => void }) {
  return <nav className="bottom-nav" aria-label="태블릿 주요 메뉴">{SIDEBAR_NAV.slice(0,5).map((item) => <button type="button" className={screen === item.id ? "active" : ""} aria-current={screen === item.id ? "page" : undefined} key={item.id} onClick={() => go(item.id)}><i><Icon name={item.icon} size={20} /></i><span>{item.label.replace("자산 ", "")}</span></button>)}</nav>;
}
