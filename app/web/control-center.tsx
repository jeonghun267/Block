import { useEffect, useState } from "react";
import { loadControlPlaneSnapshot } from "../../lib/client/control-plane-api";
import { loadRuntimeStatus } from "../../lib/client/runtime-api";
import { type ControlPlaneSnapshot, ROLE_LABELS } from "../../lib/control-plane";
import { type RuntimeControlStatus } from "../../lib/runtime/status";
import { type Screen } from "./types";
import { PageTitle } from "./ui";

export function InstitutionalControlCenter({ go }: { go: (screen: Screen) => void }) {
  const [snapshot, setSnapshot] = useState<ControlPlaneSnapshot | null>(null);
  const [connectionState, setConnectionState] = useState<"loading" | "synced" | "error">("loading");
  const [runtimeStatus, setRuntimeStatus] = useState<RuntimeControlStatus | null>(null);
  const [runtimeState, setRuntimeState] = useState<"loading" | "synced" | "error">("loading");
  const [reloadToken, setReloadToken] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    loadControlPlaneSnapshot(controller.signal)
      .then(async (next) => {
        setSnapshot(next);
        setConnectionState("synced");
        try {
          const runtime = await loadRuntimeStatus(controller.signal);
          setRuntimeStatus(runtime);
          setRuntimeState("synced");
        } catch (error: unknown) {
          if (error instanceof DOMException && error.name === "AbortError") return;
          setRuntimeState("error");
        }
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") return;
        setConnectionState("error");
        setRuntimeState("error");
      });
    return () => controller.abort();
  }, [reloadToken]);
  const policy = snapshot?.riskPolicy;
  const controls = [
    ["총 익스포저","62.4%",`${policy?.maxGrossExposurePct ?? 80}%`,"PASS"],
    ["단일 자산 집중도","31.2%",`${policy?.maxAssetConcentrationPct ?? 40}%`,"PASS"],
    ["일일 손실","0.7%",`${policy?.maxDailyLossPct ?? 3}%`,"PASS"],
    ["거래소 집중도","58.0%",`${policy?.maxExchangeConcentrationPct ?? 65}%`,"WATCH"],
    ["주문 최대 금액","₩4,230만",`₩${((policy?.maxOrderKrw ?? 100_000_000)/10_000).toLocaleString("ko-KR")}만`,"PASS"],
  ];
  const pending = snapshot?.approvals.filter((item) => item.status === "pending") ?? [];
  const gates = snapshot?.liveGates ?? [];
  const readyCount = gates.filter((gate) => gate.ready).length;
  const openExceptions = snapshot?.reconciliationExceptions.filter((item) => item.status !== "resolved") ?? [];
  const eventLabel = (event: string) => ({ institution_initialized:"기관 초기화", strategy_version_created:"전략 버전 생성", strategy_approval_requested:"승인 요청", strategy_approved:"전략 승인", strategy_rejected:"전략 거절", reconciliation_resolved:"대사 해결", shadow_template_registered:"섀도 템플릿 등록", shadow_deployment_created:"섀도 배포 생성", shadow_cycle_completed:"섀도 주기 완료" }[event] ?? event);
  const runtimeItems = [
    {
      label: "기관 인증",
      value: runtimeStatus?.authentication.productionIdentity ? "실제 인증" : runtimeState === "synced" ? "개발 인증" : "확인 중",
      ready: runtimeStatus?.authentication.productionIdentity ?? false,
      note: runtimeStatus?.authentication.provider === "sign_in_with_chatgpt" ? "ChatGPT 계정 서명" : runtimeStatus?.authentication.provider === "cloudflare_access" ? "Cloudflare Access" : "운영 인증 필요",
    },
    {
      label: "연속 스케줄러",
      value: runtimeStatus?.scheduler.state === "active" ? "정상" : runtimeStatus?.scheduler.state === "stale" ? "지연" : "기동 전",
      ready: runtimeStatus?.scheduler.state === "active",
      note: runtimeStatus?.scheduler.lastCompletedAt ? new Date(runtimeStatus.scheduler.lastCompletedAt).toLocaleString("ko-KR") : "첫 서버 주기 대기",
    },
    {
      label: "내구성 실행 큐",
      value: runtimeStatus ? `대기 ${runtimeStatus.queue.pending + runtimeStatus.queue.retryWait} · 격리 ${runtimeStatus.queue.quarantined}` : "확인 중",
      ready: runtimeStatus ? runtimeStatus.queue.quarantined === 0 : false,
      note: runtimeStatus ? `처리 ${runtimeStatus.queue.succeeded} · 임대 ${runtimeStatus.queue.leased}` : "서버 원장 확인",
    },
    {
      label: "KMS/Vault 브로커",
      value: runtimeStatus?.secretBroker.ready ? "연결 준비" : "외부 설정 필요",
      ready: runtimeStatus?.secretBroker.ready ?? false,
      note: "평문 키 저장 금지",
    },
    {
      label: "법인 계정 읽기 전용 대사",
      value: runtimeStatus?.exchangeReconciliation.activeConnections ? `활성 ${runtimeStatus.exchangeReconciliation.activeConnections}개` : "승인 계정 없음",
      ready: Boolean(runtimeStatus?.exchangeReconciliation.activeConnections && runtimeStatus.exchangeReconciliation.lastStatus === "observed"),
      note: runtimeStatus?.exchangeReconciliation.lastRunAt ? `최근 ${new Date(runtimeStatus.exchangeReconciliation.lastRunAt).toLocaleString("ko-KR")}` : "거래·출금 권한 없음",
    },
  ];
  const operatingModeLabel = snapshot?.institution.operatingMode === "live"
    ? "실거래"
    : snapshot?.institution.operatingMode === "shadow"
      ? "섀도 운용"
      : snapshot
        ? "모의 운용"
        : "확인 중";
  const runtimeWarningCount = runtimeItems.filter((item) => !item.ready).length;
  const controlSummary = [
    {
      label: "운영 모드",
      value: operatingModeLabel,
      note: snapshot?.institution.operatingMode === "live" ? "승인된 실거래 환경" : "외부 주문 차단",
      tone: snapshot?.institution.operatingMode === "live" ? "critical" : "neutral",
    },
    {
      label: "총 익스포저",
      value: "62.4%",
      note: `모의 계측 · 한도 ${policy?.maxGrossExposurePct ?? 80}%`,
      tone: "normal",
    },
    {
      label: "일일 손실",
      value: "0.7%",
      note: `모의 계측 · 한도 ${policy?.maxDailyLossPct ?? 3}%`,
      tone: "normal",
    },
    {
      label: "승인 대기",
      value: `${pending.length}건`,
      note: pending.length ? "독립 검토 필요" : "미처리 요청 없음",
      tone: pending.length ? "warning" : "normal",
    },
    {
      label: "미해결 대사",
      value: `${openExceptions.length}건`,
      note: openExceptions.length ? "담당자 조치 필요" : "미해결 예외 없음",
      tone: openExceptions.length ? "critical" : "normal",
    },
    {
      label: "런타임 경고",
      value: `${runtimeWarningCount}건`,
      note: runtimeState === "synced" ? "외부 연결 포함" : "서버 상태 확인 중",
      tone: runtimeWarningCount ? "warning" : "normal",
    },
  ];
  return <div className="product-page institutional-control-page">
    <PageTitle title="리스크·통제센터" subtitle="2인 승인, 실거래 준비도, 위험 한도와 대사 증적을 관리합니다" action={<div className="inline-actions control-toolbar"><span className="control-policy-chip">{policy ? `정책 v${policy.version} · 서버 원장` : "정책 상태 확인 중"}</span><button type="button" className="btn secondary" onClick={() => go("settings")}>정책 관리</button><button type="button" className="btn danger" onClick={() => go("operations")}>긴급 통제 열기</button>{connectionState === "error" && <button type="button" className="btn secondary" onClick={() => { setConnectionState("loading"); setReloadToken((value) => value+1); }}>다시 연결</button>}</div>} />
    <section className={`control-data-status ${connectionState}`}><i /><span>{connectionState === "synced" ? `${snapshot?.institution.name} · ${ROLE_LABELS[snapshot!.currentMember.role]} 권한` : connectionState === "loading" ? "기관 통제 원장을 확인하고 있습니다" : "기관 통제 원장을 불러오지 못해 변경 기능을 잠갔습니다"}</span><b>{connectionState === "synced" ? "서버 동기화" : connectionState === "loading" ? "확인 중" : "안전 잠금"}</b></section>
    <section className="control-summary-grid" aria-label="리스크 통제 핵심 상태">
      {controlSummary.map((item) => <article className={`panel ${item.tone}`} key={item.label}><span>{item.label}</span><strong>{item.value}</strong><small>{item.note}</small></article>)}
    </section>
    <section className="control-readiness"><div><span>실거래 준비도</span><strong>통제 {gates.length || 10}개 중 {readyCount}개 충족</strong><p>실거래 게이트는 모든 내부·외부 통제가 검증되기 전까지 잠겨 있습니다.</p></div><i><b style={{width:`${gates.length ? Math.round(readyCount/gates.length*100) : 0}%`}} /></i><b>게이트웨이 잠금</b></section>
    <section className={`panel institutional-runtime ${runtimeState}`}>
      <header><div><h2>기관 런타임 기반</h2><p>연속 실행·장애 복구·비밀정보·법인 계정 대사를 실제 서버 상태로 확인합니다.</p></div><span>{runtimeState === "synced" ? "서버 증적" : runtimeState === "error" ? "안전 잠금" : "확인 중"}</span></header>
      <div>{runtimeItems.map((item) => <article key={item.label}><i className={item.ready ? "ready" : ""}>{item.ready ? "완료" : "대기"}</i><span><strong>{item.label}</strong><small>{item.note}</small></span><b>{item.value}</b></article>)}</div>
      <footer><span>실거래 주문 권한</span><strong>차단 유지</strong><p>이 기반의 장기 검증과 외부 승인이 끝날 때까지 거래소 주문은 열리지 않습니다.</p></footer>
    </section>
    <section className="control-grid">
      <article className="panel control-approvals"><header><div><h2>2인 승인 대기열</h2><p>작성자는 자신의 변경을 승인할 수 없습니다.</p></div><span>대기 {pending.length}건</span></header>{pending.map((approval) => { const version = snapshot?.strategyVersions.find((item) => item.id === approval.strategyVersionId); const author = snapshot?.members.find((item) => item.memberKey === approval.requestedBy); const selfAuthored = snapshot?.currentMember.memberKey === approval.requestedBy; return <section key={approval.id}><div><small>{approval.id.slice(0,18)}</small><h3>{version ? `${version.name} v${version.version}` : "전략 버전"}</h3><p>{version?.source === "ai" ? "AI 초안" : "수동 초안"} · 작성자 {author?.displayName ?? approval.requestedBy}</p></div><span><small>필수 승인 역할</small><b>{ROLE_LABELS[approval.requiredRole]}</b></span><button type="button" disabled={selfAuthored} title={selfAuthored ? "자신이 제출한 변경은 승인할 수 없습니다" : undefined} onClick={() => go("builder")}>{selfAuthored ? "자기 승인 차단" : "검토 증적 보기 →"}</button></section>; })}{connectionState === "synced" && pending.length === 0 && <div className="control-empty">대기 중인 승인 요청이 없습니다.</div>}{connectionState !== "synced" && <div className="control-empty">동기화 전에는 승인 데이터를 표시하지 않습니다.</div>}</article>
      <aside className="panel live-gates"><header><h2>실거래 전환 게이트</h2><span>차단 조건 {gates.filter((gate) => !gate.ready).length || 10}개</span></header>{gates.length ? gates.map((gate) => <div key={gate.code}><i className={gate.ready ? "ready" : ""}>{gate.ready ? "완료" : "대기"}</i><span>{gate.label}</span><b>{gate.ready ? "검증 완료" : gate.external ? "외부 필요" : "미충족"}</b></div>) : <div className="gate-loading"><i>대기</i><span>원장 동기화 후 조건을 표시합니다</span><b>잠금</b></div>}</aside>
    </section>
    <section className="control-grid lower">
      <article className="panel limit-matrix"><div className="panel-header"><div><h2>주문 전 한도 매트릭스</h2><p>모든 주문 의도가 통과해야 하는 서버측 정책</p></div><button type="button" onClick={() => go("settings")}>정책 관리</button></div><table><thead><tr><th>통제 항목</th><th>현재값</th><th>한도</th><th>결과</th></tr></thead><tbody>{controls.map((row) => <tr key={row[0]}><td>{row[0]}</td><td>{row[1]}</td><td>{row[2]}</td><td><span className={row[3].toLowerCase()}>{row[3] === "PASS" ? "통과" : "주의"}</span></td></tr>)}</tbody></table></article>
      <aside className="panel control-exceptions"><header><div><h2>대사 예외</h2><p>담당자 지정과 해결 증적이 필요합니다</p></div><span>미해결 {openExceptions.length}건</span></header>{openExceptions.slice(0,1).map((item) => <article key={item.id}><div><i>예외</i><span><small>{item.id.slice(0,18)}</small><strong>{item.kind === "fill" ? "체결 대사 불일치" : "대사 예외"}</strong></span></div><p>{item.summary}</p><dl><div><dt>담당</dt><dd>{ROLE_LABELS[item.assignedRole]}</dd></div><div><dt>상태</dt><dd>{item.status === "investigating" ? "조사 중" : "미해결"}</dd></div><div><dt>심각도</dt><dd>{item.severity === "critical" ? "치명" : item.severity === "high" ? "높음" : item.severity === "medium" ? "중간" : "낮음"}</dd></div></dl><button type="button" onClick={() => go("operations")}>주문관리 증적 열기 →</button></article>)}{connectionState === "synced" && openExceptions.length === 0 && <div className="control-empty">미해결 대사 예외가 없습니다.</div>}</aside>
    </section>
    <section className="panel audit-stream"><div className="panel-header"><div><h2>감사 증적 스트림</h2><p>승인·정책·주문·시스템 사건의 추가 전용 해시 원장</p></div><span>{connectionState === "synced" ? "해시 체인 기록" : "원장 확인 중"}</span></div>{snapshot?.auditEvents.slice(0,5).map((event) => <div key={event.id}><span>{new Date(event.createdAt).toLocaleTimeString("ko-KR",{hour12:false})}</span><span>{eventLabel(event.eventType)}</span><span>{event.objectType} · {event.objectId.slice(0,18)}</span><span>{snapshot.members.find((member) => member.memberKey === event.actorKey)?.displayName ?? event.actorKey}</span><span className="hash">{event.eventHash.slice(0,8)}…{event.eventHash.slice(-4)}</span></div>)}{connectionState === "synced" && !snapshot?.auditEvents.length && <div className="control-empty">아직 기록된 감사 증적이 없습니다.</div>}{connectionState !== "synced" && <div className="control-empty">동기화 전에는 감사 증적을 표시하지 않습니다.</div>}</section>
  </div>;
}
