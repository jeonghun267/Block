import { useEffect, useMemo, useState } from "react";
import { loadOperationSnapshot, sendOperationCommand } from "../../lib/client/operations-api";
import { DEFAULT_OPERATION_SNAPSHOT, type OperationCommandInput, type OperationSnapshot, type OrderRunStatus } from "../../lib/operations";
import { type Screen } from "./types";
import { Check, PageTitle } from "./ui";

export const ORDER_STATUS_LABELS: Record<OrderRunStatus, string> = {
  queued: "대기",
  submitted: "주문 접수",
  partially_filled: "부분 체결",
  filled: "체결 완료",
  cancelled: "취소 완료",
  failed: "확인 필요",
};

export function formatOperationPnl(value: number) {
  const sign = value > 0 ? "+" : value < 0 ? "-" : "";
  return `${sign}₩${Math.abs(value).toLocaleString("ko-KR")}`;
}

export function OperationsCenter({ go, notify }: { go: (screen: Screen) => void; notify: (message: string) => void }) {
  const [snapshot, setSnapshot] = useState<OperationSnapshot>(DEFAULT_OPERATION_SNAPSHOT);
  const [connectionState, setConnectionState] = useState<"loading" | "synced" | "error">("loading");
  const [orderFilter, setOrderFilter] = useState<"all" | "open" | "attention">("all");
  const [selectedOrderId, setSelectedOrderId] = useState(DEFAULT_OPERATION_SNAPSHOT.orders[0].id);
  const [busy, setBusy] = useState("");
  const [reloadToken, setReloadToken] = useState(0);
  const [emergencyMode, setEmergencyMode] = useState<"stop" | "reset" | null>(null);
  const [emergencyPhrase, setEmergencyPhrase] = useState("");
  const [cancelOpenOrders, setCancelOpenOrders] = useState(true);
  const [pendingStrategyControl, setPendingStrategyControl] = useState<{ action: "pause_strategy" | "resume_strategy"; strategyId: string; strategyName: string } | null>(null);
  const [strategyControlConfirmed, setStrategyControlConfirmed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    loadOperationSnapshot(controller.signal)
      .then((result) => {
        setSnapshot(result);
        setSelectedOrderId((current) => result.orders.some((order) => order.id === current) ? current : result.orders[0]?.id || "");
        setConnectionState("synced");
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") return;
        setConnectionState("error");
      });
    return () => controller.abort();
  }, [reloadToken]);

  const visibleOrders = useMemo(() => snapshot.orders.filter((order) => {
    if (orderFilter === "open") return ["queued", "submitted", "partially_filled"].includes(order.status);
    if (orderFilter === "attention") return order.status === "failed";
    return true;
  }), [orderFilter, snapshot.orders]);
  const selectedOrder = snapshot.orders.find((order) => order.id === selectedOrderId) || snapshot.orders[0];
  const runningCount = snapshot.strategies.filter((strategy) => strategy.status === "running").length;
  const openOrderCount = snapshot.orders.filter((order) => ["queued", "submitted", "partially_filled"].includes(order.status)).length;
  const pnlToday = snapshot.strategies.reduce((sum, strategy) => sum + strategy.pnlToday, 0);

  const perform = async (command: OperationCommandInput, successMessage: string) => {
    if (connectionState !== "synced") {
      notify("운영 데이터 연결을 먼저 복구해주세요");
      return;
    }
    setBusy(command.action);
    try {
      const result = await sendOperationCommand(command);
      setSnapshot(result.snapshot);
      notify(successMessage);
    } catch (error: unknown) {
      notify(error instanceof Error ? error.message : "운영 명령을 처리하지 못했습니다");
      setConnectionState("error");
    } finally {
      setBusy("");
    }
  };

  const confirmEmergency = async () => {
    if (!emergencyMode) return;
    const requiredPhrase = emergencyMode === "stop" ? "긴급중단" : "운영복구";
    if (emergencyPhrase !== requiredPhrase) return;
    if (emergencyMode === "stop") {
      await perform({ action: "emergency_stop", cancelOpenOrders }, "모의 운영을 긴급 중단했습니다");
    } else {
      await perform({ action: "reset_demo" }, "모의 운영 상태를 초기화했습니다");
    }
    setEmergencyMode(null);
    setEmergencyPhrase("");
  };

  const confirmStrategyControl = async () => {
    if (!pendingStrategyControl || !strategyControlConfirmed) return;
    const { action, strategyId, strategyName } = pendingStrategyControl;
    await perform({ action, strategyId }, action === "pause_strategy" ? `${strategyName}을 일시정지했습니다` : `${strategyName}을 재개했습니다`);
    setPendingStrategyControl(null);
    setStrategyControlConfirmed(false);
  };

  return <div className="product-page operations-page">
    <PageTitle title="모의 운영센터" subtitle="PAPER 전략·주문·위험 상태 · 외부 거래소 주문 전송 없음" action={<div className="inline-actions"><button type="button" className="btn secondary" onClick={() => go("builder")}>전략 편집</button>{snapshot.settings.emergencyStatus === "stopped" ? <button type="button" className="btn secondary" disabled={busy !== ""} onClick={() => { setEmergencyMode("reset"); setEmergencyPhrase(""); }}>데모 복구 검토</button> : <button type="button" className="btn danger emergency-trigger" onClick={() => { setEmergencyMode("stop"); setEmergencyPhrase(""); }}>데모 중단 검토</button>}</div>} />

    <div className={`operations-health ${snapshot.settings.emergencyStatus === "stopped" ? "stopped" : ""}`}>
      <div><i /><span><strong>{snapshot.settings.emergencyStatus === "stopped" ? "PAPER 상태 중단" : "PAPER 모의 운영 정상"}</strong><small>샘플 상태만 저장되며 거래소 주문은 전송되지 않습니다</small></span></div>
      <dl><div><dt>환경</dt><dd>PAPER</dd></div><div><dt>외부 주문</dt><dd>0건 · 차단</dd></div><div><dt>마지막 응답</dt><dd>{connectionState === "synced" ? "방금 전" : connectionState === "loading" ? "동기화 중" : "연결 지연"}</dd></div><div><dt>데이터 저장</dt><dd>{connectionState === "synced" ? "서버 저장됨" : "재확인 필요"}</dd></div></dl>
      {connectionState === "error" && <button type="button" className="btn secondary" onClick={() => { setConnectionState("loading"); setReloadToken((value) => value + 1); }}>다시 연결</button>}
    </div>

    <section className="summary-grid operations-summary">
      <article className="summary-card"><label>실행 전략</label><strong>{runningCount}/{snapshot.strategies.length}</strong><p>{snapshot.strategies.length - runningCount}개 일시정지·중단</p></article>
      <article className="summary-card"><label>진행 주문</label><strong>{openOrderCount}건</strong><p>부분 체결 포함</p></article>
      <article className="summary-card"><label>오늘 전략 손익</label><strong className={pnlToday >= 0 ? "positive" : "negative"}>{formatOperationPnl(pnlToday)}</strong><p>모의 체결 기준</p></article>
      <article className="summary-card"><label>일일 손실 한도</label><strong>{snapshot.settings.currentLoss}% / {snapshot.settings.dailyLossLimit}%</strong><div className="loss-limit"><i style={{ width: `${Math.min(100, snapshot.settings.currentLoss / snapshot.settings.dailyLossLimit * 100)}%` }} /></div></article>
    </section>

    <section className="operations-grid">
      <article className="panel live-strategies">
        <div className="panel-header"><div><h2>전략 제어</h2><p>일시정지는 새 주문만 막고 진행 주문은 계속 추적합니다.</p></div><span>{runningCount}개 실행 중</span></div>
        <div className="strategy-control-list">{snapshot.strategies.map((strategy) => <article key={strategy.id} className={`strategy-control ${strategy.status}`}><header><div><span className={`run-dot ${strategy.status}`} /> <small>{strategy.status === "running" ? "실행 중" : strategy.status === "paused" ? "일시정지" : "중단"} · PAPER</small></div><b className={strategy.risk === "높음" ? "risk-high" : ""}>위험 {strategy.risk}</b></header><h3>{strategy.name}</h3><p>{strategy.market} · 모의 노출 {strategy.exposure}</p><dl><div><dt>오늘 모의 손익</dt><dd className={strategy.pnlToday >= 0 ? "positive" : "negative"}>{formatOperationPnl(strategy.pnlToday)}</dd></div><div><dt>30일 예시</dt><dd>{strategy.pnl30d > 0 ? "+" : ""}{strategy.pnl30d}%</dd></div><div><dt>최근 모의 신호</dt><dd>{strategy.lastSignalAt}</dd></div></dl><div className="strategy-control-actions"><button type="button" className="btn secondary" onClick={() => go("builder")}>편집</button>{strategy.status !== "stopped" && <button type="button" className={strategy.status === "running" ? "btn pause" : "btn primary"} disabled={busy !== "" || snapshot.settings.emergencyStatus === "stopped"} onClick={() => { setPendingStrategyControl({ action: strategy.status === "running" ? "pause_strategy" : "resume_strategy", strategyId: strategy.id, strategyName: strategy.name }); setStrategyControlConfirmed(false); }}>{strategy.status === "running" ? "일시정지 검토" : "재개 검토"}</button>}</div></article>)}</div>
      </article>

      <aside className="panel order-focus" aria-live="polite">
        <div className="panel-header"><div><h2>선택 모의 주문 <em className="paper-object-badge">PAPER</em></h2><p>{selectedOrder?.id || "주문 없음"}</p></div>{selectedOrder && <span className={`order-status ${selectedOrder.status}`}>{ORDER_STATUS_LABELS[selectedOrder.status]}</span>}</div>
        {selectedOrder ? <><div className="order-focus-main"><strong>{selectedOrder.market}</strong><span className={selectedOrder.side === "buy" ? "buy-text" : "sell-text"}>{selectedOrder.side === "buy" ? "매수" : "매도"}</span><p>{selectedOrder.strategyName}</p></div><div className="order-progress" aria-label={`체결 진행률 ${selectedOrder.filledRatio}%`}><i style={{ width: `${selectedOrder.filledRatio}%` }} /></div><b className="progress-label">체결 {selectedOrder.filledRatio}%</b><dl><div><dt>주문 수량</dt><dd>{selectedOrder.amount}</dd></div><div><dt>주문 가격</dt><dd>{selectedOrder.price}</dd></div><div><dt>생성 시각</dt><dd>{selectedOrder.createdAt}</dd></div><div><dt>마지막 변경</dt><dd>{selectedOrder.updatedAt}</dd></div></dl>{selectedOrder.failureReason && <div className="order-warning"><strong>체결 여부 확인 완료</strong><p>{selectedOrder.failureReason}</p></div>}<div className="order-steps">{["전략 신호", "주문 접수", "거래소 확인", "체결 완료"].map((step, index) => { const activeStep = selectedOrder.status === "filled" ? 4 : selectedOrder.status === "partially_filled" ? 3 : selectedOrder.status === "submitted" ? 2 : selectedOrder.status === "failed" ? 2 : selectedOrder.status === "cancelled" ? 2 : 1; return <span className={index < activeStep ? "done" : ""} key={step}><i>{index + 1}</i>{step}</span>; })}</div></> : <p className="empty-table">표시할 주문이 없습니다.</p>}
      </aside>
    </section>

    <section className="panel live-orders">
      <div className="orders-toolbar"><div><h2>모의 주문 상태</h2><p>거래소 체결이 아닌 데모 상태 변경 기록입니다.</p></div><div>{[["all","전체"],["open","진행 중"],["attention","확인 필요"]].map(([value,label]) => <button type="button" key={value} className={orderFilter === value ? "active" : ""} onClick={() => setOrderFilter(value as typeof orderFilter)}>{label}</button>)}</div></div>
      <div className="live-order-table-wrap"><table className="live-order-table"><thead><tr><th>주문 / 시각</th><th>마켓</th><th>구분</th><th>전략</th><th>수량</th><th>진행률</th><th>상태</th><th>조치</th></tr></thead><tbody>{visibleOrders.map((order) => <tr key={order.id} className={selectedOrderId === order.id ? "selected" : ""}><td data-label="모의 주문"><button type="button" className="order-id-button" onClick={() => setSelectedOrderId(order.id)}><strong>{order.id}</strong><small>{order.createdAt} · PAPER</small></button></td><td data-label="마켓"><b>{order.market}</b></td><td data-label="구분"><span className={`side-badge ${order.side === "buy" ? "buy" : "sell"}`}>{order.side === "buy" ? "매수" : "매도"}</span></td><td data-label="전략">{order.strategyName}</td><td data-label="수량">{order.amount}</td><td data-label="진행률"><span className="mini-progress"><i style={{ width: `${order.filledRatio}%` }} /></span>{order.filledRatio}%</td><td data-label="상태"><span className={`order-status ${order.status}`}>{ORDER_STATUS_LABELS[order.status]}</span></td><td data-label="조치">{["queued","submitted","partially_filled"].includes(order.status) ? <button type="button" className="table-action" disabled={busy !== ""} onClick={() => perform({ action: "cancel_order", orderId: order.id }, `${order.id} 데모 취소 상태를 저장했습니다`)}>데모 취소 처리</button> : order.status === "failed" ? <button type="button" className="table-action" disabled={busy !== ""} onClick={() => perform({ action: "retry_order", orderId: order.id }, `${order.id}을 데모 재확인 대기로 전환했습니다`)}>데모 재확인</button> : <button type="button" className="table-action subtle" onClick={() => setSelectedOrderId(order.id)}>상세 보기</button>}</td></tr>)}</tbody></table>{visibleOrders.length === 0 && <div className="empty-table">선택한 상태의 주문이 없습니다.</div>}</div>
    </section>

    <section className="panel operation-events"><div className="panel-header"><div><h2>운영 이벤트</h2><p>사용자 조치와 시스템 보호 동작을 시간순으로 기록합니다.</p></div><button type="button" className="text-link" onClick={() => go("notifications")}>전체 알림 →</button></div>{snapshot.events.slice(0, 6).map((event) => <article key={event.id}><i className={event.severity}>{event.severity === "critical" ? "중단" : event.severity === "warning" ? "주의" : "정상"}</i><div><strong>{event.message}</strong><small>{event.orderId ? `주문 ${event.orderId}` : "전략 상태 변경"}</small></div><time>{event.createdAt}</time></article>)}</section>

    {pendingStrategyControl && <div className="modal-backdrop" role="presentation"><section className="emergency-modal control-review-modal" role="dialog" aria-modal="true" aria-labelledby="strategy-control-title"><header><span>검토</span><div><small>PAPER 제어</small><h2 id="strategy-control-title">{pendingStrategyControl.action === "pause_strategy" ? "전략 일시정지 검토" : "전략 재개 검토"}</h2></div></header><p><b>{pendingStrategyControl.strategyName}</b>의 모의 상태를 변경합니다. 실제 주문·취소·거래소 계정에는 영향을 주지 않습니다.</p><dl className="control-impact-list"><div><dt>환경</dt><dd>PAPER</dd></div><div><dt>영향 범위</dt><dd>{pendingStrategyControl.action === "pause_strategy" ? "새 모의 주문 생성 중단" : "새 모의 주문 생성 허용"}</dd></div><div><dt>실거래 요구사항</dt><dd>강한 재인증 + 독립 승인자</dd></div></dl><button type="button" className="emergency-option" aria-pressed={strategyControlConfirmed} onClick={() => setStrategyControlConfirmed(!strategyControlConfirmed)}><Check checked={strategyControlConfirmed} /><span><strong>대상과 PAPER 영향 범위를 확인했습니다</strong><small>이 확인은 실거래 승인이나 권한 부여가 아닙니다.</small></span></button><div><button type="button" className="btn secondary" onClick={() => { setPendingStrategyControl(null); setStrategyControlConfirmed(false); }}>돌아가기</button><button type="button" className={pendingStrategyControl.action === "pause_strategy" ? "btn danger solid" : "btn primary"} disabled={!strategyControlConfirmed || busy !== ""} onClick={confirmStrategyControl}>{pendingStrategyControl.action === "pause_strategy" ? "PAPER 전략 일시정지" : "PAPER 전략 재개"}</button></div></section></div>}
    {emergencyMode && <div className="modal-backdrop" role="presentation"><section className="emergency-modal" role="dialog" aria-modal="true" aria-labelledby="emergency-title"><header><span>{emergencyMode === "stop" ? "중단" : "복구"}</span><div><small>PAPER 안전 제어</small><h2 id="emergency-title">{emergencyMode === "stop" ? "모의 운영 상태 중단" : "모의 운영 복구 검토"}</h2></div></header><p>{emergencyMode === "stop" ? "서버에 저장된 모든 데모 전략의 새 상태 생성을 중단합니다. 실제 거래소에는 주문이나 취소 요청을 보내지 않습니다." : "중단된 데모 상태를 초기화합니다. 실거래 복구라면 강한 재인증, 장애 원인 확인과 독립 승인자의 승인이 추가로 필요합니다."}</p><dl className="control-impact-list"><div><dt>환경</dt><dd>PAPER</dd></div><div><dt>외부 주문</dt><dd>0건 · 전송 차단</dd></div><div><dt>실거래 요구사항</dt><dd>원인 확인 + 재인증 + 2인 승인</dd></div></dl>{emergencyMode === "stop" && <button type="button" className="emergency-option" aria-pressed={cancelOpenOrders} onClick={() => setCancelOpenOrders(!cancelOpenOrders)}><Check checked={cancelOpenOrders} /><span><strong>모의 미체결 상태도 취소 처리</strong><small>실제 거래소 체결과 무관한 데모 상태만 바꿉니다.</small></span></button>}<label>확인을 위해 <b>{emergencyMode === "stop" ? "긴급중단" : "운영복구"}</b>을 입력하세요<input autoFocus value={emergencyPhrase} onChange={(event) => setEmergencyPhrase(event.target.value)} placeholder={emergencyMode === "stop" ? "긴급중단" : "운영복구"} /></label><div><button type="button" className="btn secondary" onClick={() => { setEmergencyMode(null); setEmergencyPhrase(""); }}>돌아가기</button><button type="button" className={emergencyMode === "stop" ? "btn danger solid" : "btn primary"} disabled={emergencyPhrase !== (emergencyMode === "stop" ? "긴급중단" : "운영복구") || busy !== ""} onClick={confirmEmergency}>{emergencyMode === "stop" ? "모든 데모 상태 중단" : "데모 운영 복구 승인"}</button></div></section></div>}
  </div>;
}
