import { type IconName } from "../shared/icons";
import { type NotificationItem, type Screen } from "./types";

export const NOTIFICATIONS: NotificationItem[] = [
  { id:"trade-buy", category:"체결", title:"DCA 비트코인 적립 — 매수 체결", body:"BTC 0.001개 · ₩42,300 매수 완료", time:"방금 전", icon:"체결", detail:"업비트에서 BTC 0.001개가 시장가로 체결되었습니다. 예상 슬리피지는 0.08%였고 실제 슬리피지는 0.04%입니다." },
  { id:"strategy-error", category:"전략 오류", title:"RSI 역추세 스윙 — API 응답 실패", body:"업비트 서버 일시 오류 · 1분 후 재시도", time:"5분 전", icon:"오류", detail:"거래소 API가 제한 시간 안에 응답하지 않아 주문을 만들지 않았습니다. 중복 주문 방지를 위해 재시도 전 상태를 다시 확인합니다." },
  { id:"price-eth", category:"가격", title:"ETH 가격 알림", body:"설정한 ₩3,500,000 도달 · +2.5% 상승", time:"12분 전", icon:"가격", detail:"ETH가 사용자가 지정한 기준가 ₩3,500,000에 도달했습니다. 이 알림 자체는 주문을 생성하지 않습니다." },
  { id:"trade-stop", category:"체결", title:"변동성 돌파 — 손절 매도 체결", body:"BTC 0.0008개 · ₩12,300 손실", time:"1시간 전", icon:"위험", detail:"설정한 손절률 3%에 도달하여 BTC 0.0008개가 매도되었습니다. 일일 손실 한도까지 1.2% 남았습니다." },
  { id:"backtest-done", category:"백테스팅", title:"백테스팅 완료", body:"ETH 급등 익절 전략 · 수익률 +18.4%", time:"3시간 전", icon:"검증", detail:"90일 구간 백테스트가 완료되었습니다. 총 수익률 +18.4%, 최대 낙폭 -7.3%, 승률 72.4%입니다." },
  { id:"api-expiry", category:"시스템", title:"업비트 API 키 갱신 안내", body:"API 키 만료 7일 전 · 재발급 권장", time:"어제", icon:"연동", detail:"API 연결 만료 예정일이 7일 남았습니다. 자동매매 중단을 방지하려면 출금 권한을 제외한 새 키로 교체하세요." },
];

export const TRANSACTIONS = [
  { id:"T-250314-01", date:"2025.03.14 14:32", side:"매수", asset:"BTC", strategy:"DCA 비트코인 적립", amount:"0.001 BTC", price:"₩42,300", pnl:"—", status:"체결" },
  { id:"T-250314-02", date:"2025.03.14 12:10", side:"매도", asset:"ETH", strategy:"ETH 급등 익절", amount:"0.18 ETH", price:"₩632,400", pnl:"+₩48,200", status:"체결" },
  { id:"T-250313-01", date:"2025.03.13 18:05", side:"매도", asset:"BTC", strategy:"변동성 돌파", amount:"0.0008 BTC", price:"₩91,600", pnl:"-₩12,300", status:"체결" },
  { id:"T-250312-01", date:"2025.03.12 09:00", side:"매수", asset:"BTC", strategy:"DCA 비트코인 적립", amount:"0.001 BTC", price:"₩41,850", pnl:"—", status:"체결" },
  { id:"T-250311-01", date:"2025.03.11 16:42", side:"매도", asset:"ETH", strategy:"ETH 급등 익절", amount:"0.17 ETH", price:"₩598,100", pnl:"+₩31,500", status:"체결" },
  { id:"T-250309-01", date:"2025.03.09 10:20", side:"매수", asset:"ETH", strategy:"리밸런싱", amount:"0.22 ETH", price:"₩744,200", pnl:"—", status:"체결" },
];

// 상단 메뉴와 왼쪽 메뉴는 같은 화면을 같은 이름으로 부른다.
export const PRIMARY_NAV: { id: Screen; label: string }[] = [
  { id: "dashboard", label: "펀드 현황" },
  { id: "control", label: "리스크·통제" },
  { id: "shadow", label: "섀도 운용" },
  { id: "operations", label: "주문·체결" },
  { id: "builder", label: "전략 등록부" },
  { id: "market", label: "전략 마켓" },
  { id: "backtest", label: "리서치 랩" },
];

export const SIDEBAR_NAV: { id: Screen; icon: IconName; label: string }[] = [
  { id: "dashboard", icon: "layout", label: "펀드 현황" },
  { id: "control", icon: "shield", label: "리스크·통제" },
  { id: "shadow", icon: "eye", label: "섀도 운용" },
  { id: "operations", icon: "receipt", label: "주문·체결" },
  { id: "builder", icon: "blocks", label: "전략 등록부" },
  { id: "market", icon: "store", label: "전략 마켓" },
  { id: "copilot", icon: "sparkles", label: "AI 전략 코파일럿" },
  { id: "backtest", icon: "flask", label: "리서치 랩" },
  { id: "notifications", icon: "bell", label: "알림" },
  { id: "settings", icon: "settings", label: "관리" },
  { id: "api", icon: "plug", label: "외부 연동" },
];
