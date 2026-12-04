import { useEffect, useState } from "react";
import { loadShadowSnapshot, runShadowCycle } from "../../lib/client/shadow-api";
import { type ShadowConsoleSnapshot } from "../../lib/shadow";
import { PageTitle } from "./ui";

export function ShadowOperationCenter({ notify }: { notify: (message: string) => void }) {
  const [snapshot, setSnapshot] = useState<ShadowConsoleSnapshot | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "running" | "error">("loading");
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    loadShadowSnapshot(controller.signal).then((next) => { setSnapshot(next); setState("ready"); setError(""); }).catch((reason: unknown) => {
      if (reason instanceof DOMException && reason.name === "AbortError") return;
      setError(reason instanceof Error ? reason.message : "섀도 운용 원장을 불러오지 못했습니다.");
      setState("error");
    });
    return () => controller.abort();
  }, [reload]);
  const execute = async () => {
    if (state === "running") return;
    setState("running");
    try {
      const result = await runShadowCycle();
      setSnapshot(result.snapshot);
      setState("ready");
      if (result.duplicate || result.sameMarketSnapshot) notify("동일한 시장 스냅샷은 다시 실행하지 않았습니다");
      else if (result.snapshot.lastCycle?.status === "simulated_fill") notify("사전 위험검사를 통과한 섀도 모의 체결을 원장에 기록했습니다");
      else if (result.snapshot.lastCycle?.status === "risk_blocked") notify("위험 한도에 따라 섀도 주문 의도를 차단했습니다");
      else notify("실제 공개 시세를 검증했으며 이번 주기에는 새 주문 신호가 없습니다");
    } catch (reason: unknown) {
      const message = reason instanceof Error ? reason.message : "섀도 주기를 실행하지 못했습니다.";
      setError(message);
      setState("error");
      notify(message);
    }
  };
  const krw = (value: number) => `₩${Math.round(value).toLocaleString("ko-KR")}`;
  const percent = (bps: number) => `${bps > 0 ? "+" : ""}${(bps / 100).toFixed(2)}%`;
  const age = snapshot?.marketData ? snapshot.marketData.ageSeconds < 60 ? `${snapshot.marketData.ageSeconds}초` : snapshot.marketData.ageSeconds < 3_600 ? `${Math.floor(snapshot.marketData.ageSeconds/60)}분` : `${Math.floor(snapshot.marketData.ageSeconds/3_600)}시간` : "—";
  const nav = snapshot ? snapshot.deployment.cashMinor + snapshot.position.marketValueMinor : 0;
  const signalLabel = snapshot?.lastCycle?.signal.reason === "entry" ? "진입 신호" : snapshot?.lastCycle?.signal.reason === "take_profit" ? "익절 신호" : snapshot?.lastCycle?.signal.reason === "stop_loss" ? "손절 신호" : snapshot?.lastCycle?.signal.reason === "insufficient_history" ? "표본 부족" : "새 신호 없음";
  return <div className="product-page shadow-page">
    <PageTitle title="섀도 운용" subtitle="실제 업비트 공개 시세로 전략과 위험 통제를 검증하되 거래소 주문은 전송하지 않습니다" action={<div className="inline-actions"><span className="shadow-mode-chip">섀도 · 외부 주문 0</span><button type="button" className="btn primary" disabled={state === "loading" || state === "running" || !snapshot} onClick={() => void execute()}>{state === "running" ? "시세 검증 중" : "실제 시세로 1회 실행"}</button></div>} />
    <section className={`shadow-safety ${state}`}><div><i /><span><strong>{state === "error" ? "안전 잠금" : "공개 시세 · 내부 모의 실행"}</strong><small>{state === "error" ? error : "업비트 공개 시세 API만 읽으며 거래 API·API 키·출금 권한을 사용하지 않습니다."}</small></span></div><b>{state === "running" ? "검증 중" : state === "error" ? "실행 차단" : "외부 주문 차단"}</b>{state === "error" && <button type="button" onClick={() => { setError(""); setState("loading"); setReload((value) => value+1); }}>다시 연결</button>}</section>
    <section className="shadow-summary-grid">
      <article className="panel"><span>검증 순자산</span><strong>{snapshot ? krw(nav) : "—"}</strong><small>현금 + 실제 시세 평가액</small></article>
      <article className="panel"><span>{snapshot?.strategy.market ?? "시장 시세"}</span><strong>{snapshot?.marketData ? krw(snapshot.marketData.latestCloseMinor) : "실행 전"}</strong><small>{snapshot?.marketData ? `${snapshot.marketData.intervalMinutes}분 캔들 · ${age} 전` : "공개 시세 스냅샷 없음"}</small></article>
      <article className="panel"><span>동일 표본 백테스트</span><strong className={(snapshot?.backtest?.totalReturnBps ?? 0) >= 0 ? "positive" : "negative"}>{snapshot?.backtest ? percent(snapshot.backtest.totalReturnBps) : "실행 전"}</strong><small>{snapshot?.backtest ? `최대 낙폭 ${percent(snapshot.backtest.maxDrawdownBps)} · ${snapshot.backtest.tradeCount}건` : "전략 버전과 데이터 해시 고정"}</small></article>
      <article className="panel"><span>거래소 전송 주문</span><strong>0건</strong><small>내부 시뮬레이터만 허용</small></article>
    </section>
    <section className="shadow-evidence-grid">
      <article className="panel shadow-cycle-card"><header><div><span>최근 검증 주기</span><h2>{snapshot?.lastCycle ? signalLabel : "아직 실행되지 않음"}</h2></div><b className={snapshot?.lastCycle?.status === "risk_blocked" ? "blocked" : "verified"}>{snapshot?.lastCycle?.status === "simulated_fill" ? "모의 체결" : snapshot?.lastCycle?.status === "risk_blocked" ? "위험 차단" : snapshot?.lastCycle ? "검증 완료" : "대기"}</b></header>{snapshot?.lastCycle ? <><dl><div><dt>평가 지표</dt><dd>{snapshot.lastCycle.signal.metricBps === null ? "—" : percent(snapshot.lastCycle.signal.metricBps)}</dd></div><div><dt>판정 기준</dt><dd>{snapshot.lastCycle.signal.thresholdBps === null ? "—" : percent(snapshot.lastCycle.signal.thresholdBps)}</dd></div><div><dt>캔들 시각</dt><dd>{snapshot.lastCycle.signal.candleAt ? new Date(snapshot.lastCycle.signal.candleAt).toLocaleString("ko-KR") : "—"}</dd></div><div><dt>증적 해시</dt><dd><code>{snapshot.lastCycle.evidenceHash.slice(0,12)}…{snapshot.lastCycle.evidenceHash.slice(-6)}</code></dd></div></dl><p>신호가 없으면 주문 의도를 만들지 않습니다. 신호가 있어도 승인 전략·시세 신선도·손실·주문금액·익스포저 한도를 모두 통과해야만 내부 체결을 기록합니다.</p></> : <p>버튼을 누르면 공개 캔들 180개를 저장하고 같은 표본으로 백테스트와 최신 신호 판정을 실행합니다.</p>}</article>
      <aside className="panel shadow-evidence-card"><header><div><span>고정된 실행 근거</span><h2>버전·정책·데이터 계보</h2></div><b>서버 원장</b></header><dl><div><dt>전략 버전</dt><dd>{snapshot ? `${snapshot.strategy.name} v${snapshot.strategy.version}` : "확인 중"}<small>{snapshot ? `${snapshot.strategy.contentHash.slice(0,12)}…` : ""}</small></dd></div><div><dt>위험 정책</dt><dd>{snapshot ? `정책 v${snapshot.riskPolicy.version}` : "확인 중"}<small>{snapshot ? `주문당 ${krw(snapshot.riskPolicy.maxOrderKrw)}` : ""}</small></dd></div><div><dt>시장 표본</dt><dd>{snapshot?.marketData ? `${snapshot.marketData.candleCount}개 캔들` : "실행 전"}<small>{snapshot?.marketData ? `${snapshot.marketData.payloadHash.slice(0,12)}…` : ""}</small></dd></div><div><dt>백테스트 엔진</dt><dd>{snapshot?.backtest?.engineVersion ?? "실행 전"}<small>비용·슬리피지 포함</small></dd></div></dl></aside>
    </section>
    <section className="shadow-ledger-grid">
      <article className="panel shadow-position"><div className="panel-header"><div><h2>섀도 펀드 보유 현황</h2><p>실제 자산이 아닌 검증 전용 내부 장부</p></div><span>{snapshot?.deployment.status === "running" ? "운용 중" : "준비"}</span></div><dl><div><dt>현금</dt><dd>{snapshot ? krw(snapshot.deployment.cashMinor) : "—"}</dd></div><div><dt>{snapshot?.position.asset ?? "자산"} 수량</dt><dd>{snapshot ? Number(snapshot.position.quantity).toLocaleString("ko-KR",{maximumFractionDigits:8}) : "—"}</dd></div><div><dt>평가액</dt><dd>{snapshot ? krw(snapshot.position.marketValueMinor) : "—"}</dd></div><div><dt>미실현 손익</dt><dd className={(snapshot?.position.unrealizedPnlMinor ?? 0) >= 0 ? "positive" : "negative"}>{snapshot ? krw(snapshot.position.unrealizedPnlMinor) : "—"}</dd></div><div><dt>실현 손익</dt><dd className={(snapshot?.position.realizedPnlMinor ?? 0) >= 0 ? "positive" : "negative"}>{snapshot ? krw(snapshot.position.realizedPnlMinor) : "—"}</dd></div></dl></article>
      <article className="panel shadow-reconciliation"><div className="panel-header"><div><h2>주기 대사</h2><p>주문 의도·위험판정·주문·체결 수량 비교</p></div><span>{snapshot?.reconciliation?.status === "matched" ? "일치" : snapshot?.reconciliation ? "예외" : "실행 전"}</span></div>{snapshot?.reconciliation ? <><div className="recon-counts"><span>의도 <b>{snapshot.reconciliation.intentCount}</b></span><span>주문 <b>{snapshot.reconciliation.orderCount}</b></span><span>체결 <b>{snapshot.reconciliation.fillCount}</b></span><span>예외 <b>{snapshot.reconciliation.exceptionCount}</b></span></div><code>{snapshot.reconciliation.evidenceHash.slice(0,16)}…{snapshot.reconciliation.evidenceHash.slice(-8)}</code></> : <p>첫 섀도 주기 이후 대사 증적이 생성됩니다.</p>}</article>
    </section>
    <section className="panel shadow-orders"><div className="panel-header"><div><h2>내부 모의 체결 원장</h2><p>구매·판매 주문이 아니라 위험검사를 통과한 섀도 기록입니다</p></div><span>{snapshot?.recentOrders.length ?? 0}건</span></div>{snapshot?.recentOrders.length ? <div className="shadow-order-table"><div><b>주문 ID</b><b>구분</b><b>수량</b><b>체결가</b><b>비용</b><b>상태</b></div>{snapshot.recentOrders.map((order) => <div key={order.id}><code>{order.clientOrderId.slice(0,18)}</code><span>{order.side === "buy" ? "매수" : "매도"}</span><span>{Number(order.quantity).toLocaleString("ko-KR",{maximumFractionDigits:8})}</span><span>{krw(order.priceMinor)}</span><span>{krw(order.feeMinor)}</span><b>모의 체결</b></div>)}</div> : <div className="control-empty">현재 표본에서 체결 신호가 발생하면 이 원장에만 기록됩니다.</div>}</section>
  </div>;
}
