import { useEffect, useState } from "react";
import { type ExchangeReadiness, type Screen } from "./types";

export function ApiSetup({ go, notify, backTo }: { go: (screen: Screen) => void; notify: (message: string) => void; backTo: Screen }) {
  const [accountLabel, setAccountLabel] = useState("");
  const [readiness, setReadiness] = useState<ExchangeReadiness | null>(null);
  useEffect(() => {
    if (typeof fetch !== "function") return;
    const controller = new AbortController();
    fetch("/api/integrations/exchange", { headers:{ Accept:"application/json" }, cache:"no-store", signal:controller.signal })
      .then(async (response) => response.ok ? response.json() as Promise<ExchangeReadiness> : null)
      .then((payload) => { if (payload?.mode) setReadiness(payload); })
      .catch(() => undefined);
    return () => controller.abort();
  }, []);
  const finish = () => {
    if (accountLabel.trim().length < 3) { notify("법인 거래소 계정 이름을 3자 이상 입력해주세요"); return; }
    notify("보안 저장소 연동이 준비되면 관리자에게 읽기 전용 연결 요청이 전달됩니다. 이 화면에는 API 키를 입력하지 않습니다.");
  };
  return <main className="api-screen">
    <section className="api-card">
      <button type="button" className="back-link" onClick={() => go(backTo)}>← 뒤로</button>
      <h1>법인 거래소 읽기 전용 연결</h1><p>거래소 API 키는 이 화면에 입력하지 않습니다. 실제 연결은 서버 보안 저장소가 준비된 뒤, 승인된 관리자 절차로만 진행합니다.</p>
      <label>지원 준비 상태</label>
      <div className="exchange-row">{[["업비트","읽기 전용 대사","U",true],["빗썸","준비 중","B",false],["바이낸스","준비 중","BN",false]].map((item) => <button type="button" className={item[3] ? "selected" : "coming-soon"} aria-pressed={item[3] ? true : undefined} disabled={!item[3]} key={String(item[0])}><i>{item[2]}</i><strong>{item[0]}</strong><small>{item[1]}</small></button>)}</div>
      <label>연결 요청 정보</label>
      <div className="key-row"><span>1</span><label>법인 계정 이름<input value={accountLabel} onChange={(e) => setAccountLabel(e.target.value)} placeholder="예: BlockTrade 운영계정 01" autoComplete="off" /></label></div>
      <div className="key-row"><span>2</span><label>실제 키 등록 위치<input value="KMS 연동 후 열리는 별도 보안 등록창" readOnly aria-readonly="true" /></label></div>
      <div className="key-row"><span>3</span><label>필요 권한<input value="잔고 · 주문내역 · 체결내역 읽기 전용" readOnly aria-readonly="true" /></label></div>
      <div className="api-warning"><b>현재 차단</b><span><strong>지금은 API 키를 입력할 곳이 없습니다</strong>현재 버전에는 실제 KMS/Vault가 아직 연결되지 않아 키 보관소가 없습니다. KMS 연동이 끝난 뒤에만 별도 보안 등록창에서 API 키를 1회 입력하고, 서버 보안 저장소가 암호화해 보관합니다.</span></div>
      <div className={`integration-readiness ${readiness?.liveReady ? "live" : "demo"}`}><span>{readiness?.liveReady ? "준비" : "잠금"}</span><div><strong>{readiness?.liveReady ? "운영자 승인 게이트 충족" : "모의 운영으로 잠금됨"}</strong><p>{readiness?.liveReady ? "키·운영자 스위치·승인 계정이 확인됐습니다. 주문은 내부 안전 실행기만 요청할 수 있습니다." : `키 외에도 사용자별 보안 저장소, 운영자 승인, 승인 계정이 필요합니다. 현재 차단 조건 ${readiness?.liveBlockers?.length ?? 3}개.`}</p></div><b>외부 주문 차단</b></div>
      <button type="button" className="btn primary wide" onClick={finish}>읽기 전용 연결 준비 요청</button>
      <button type="button" className="text-link center" onClick={() => go(backTo)}>등록하지 않고 돌아가기</button>
    </section>
  </main>;
}
