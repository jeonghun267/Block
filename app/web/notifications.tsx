import { useState } from "react";
import { NOTIFICATIONS } from "./data";
import { type Screen } from "./types";
import { PageTitle } from "./ui";

export function Notifications({ notify, read, setRead, openDetail }: { notify: (message: string) => void; read: Set<string>; setRead: React.Dispatch<React.SetStateAction<Set<string>>>; openDetail: (id: string) => void }) {
  const [filter, setFilter] = useState("전체 6");
  const initiallyUnread = new Set(NOTIFICATIONS.slice(0, 2).map((item) => item.id));
  const unread = [...initiallyUnread].filter((id) => !read.has(id)).length;
  const visible = filter === "전체 6" ? NOTIFICATIONS : NOTIFICATIONS.filter((item) => item.category === filter.split(" ")[0]);
  const markAllRead = () => { setRead(new Set(NOTIFICATIONS.map((item) => item.id))); notify("모든 알림을 읽음 처리했습니다"); };
  return <div className="product-page notifications-page"><PageTitle title="알림" subtitle={`최근 30일 활동 · 미확인 ${unread}건`} /><div className="notification-tabs"><div>{["전체 6","체결 2","가격 1","전략 오류 1"].map((item) => <button type="button" className={filter === item ? "active" : ""} key={item} onClick={() => setFilter(item)}>{item}</button>)}</div><button type="button" onClick={markAllRead}>모두 읽음</button></div><section className="notification-list"><header><strong>{filter === "전체 6" ? "최근 알림 · 6건" : filter}</strong><span>미확인 {unread}</span></header>{visible.map((item) => <button type="button" className={initiallyUnread.has(item.id) && !read.has(item.id) ? "unread" : ""} key={item.id} onClick={() => openDetail(item.id)}><i>{item.icon}</i><em>{item.category}</em><div><strong>{item.title}</strong><p>{item.body}</p></div><time>{item.time}</time></button>)}</section></div>;
}

export function NotificationDetail({ itemId, go, openApi }: { itemId: string; go: (screen: Screen) => void; openApi: (returnTo: Screen) => void }) {
  const item = NOTIFICATIONS.find((candidate) => candidate.id === itemId) ?? NOTIFICATIONS[0];
  const action = () => {
    if (item.id === "api-expiry") return openApi("notificationDetail");
    if (item.category === "체결") return go("transactions");
    if (item.category === "백테스팅") return go("backtest");
    if (item.category === "전략 오류") return go("settings");
    return go("dashboard");
  };
  const actionLabel = item.id === "api-expiry" ? "API 키 갱신하기" : item.category === "체결" ? "체결 내역 보기" : item.category === "백테스팅" ? "백테스트 결과 보기" : item.category === "전략 오류" ? "연동 상태 확인" : "대시보드로 이동";
  return <div className="product-page detail-page"><PageTitle title="알림 상세" subtitle="발생 원인과 다음 조치를 확인하세요" action={<button type="button" className="btn secondary" onClick={() => go("notifications")}>← 알림 목록</button>} /><article className="panel notification-detail-card"><header><i>{item.icon}</i><div><span>{item.category} · {item.time}</span><h2>{item.title}</h2><p>{item.body}</p></div></header><section><h3>상세 내용</h3><p>{item.detail}</p></section><section className="notification-safety"><strong>자동 보호 상태</strong><p>{item.category === "전략 오류" ? "응답이 확인되지 않아 주문은 생성되지 않았습니다. 중복 체결 방지 보호가 활성화되어 있습니다." : "이 알림을 확인하는 동안 별도의 주문이나 설정 변경은 발생하지 않습니다."}</p></section><footer><button type="button" className="btn primary" onClick={action}>{actionLabel}</button><button type="button" className="btn secondary" onClick={() => go("notifications")}>확인 완료</button></footer></article></div>;
}
