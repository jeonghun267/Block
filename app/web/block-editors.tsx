import { useState } from "react";
import { type NotificationConfig, type PriceConditionConfig, type RatioActionConfig, type RebalanceActionConfig, type RiskActionConfig, type RsiConditionConfig, type StrategyBlock, type StrategyBlockConfig, type TimeConditionConfig, type TradeActionConfig } from "./strategy-blocks";

export function BlockConfigEditor({ block, update, close }: { block: StrategyBlock; update: (config: StrategyBlockConfig) => void; close: () => void }) {
  if (!block.config) return null;
  const typeLabel = block.kind === "condition" ? "조건 블록" : block.kind === "action" ? "실행 블록" : block.kind === "risk" ? "위험 통제 블록" : "알림 블록";
  return <div className="block-inspector-content">
    <header className="inspector-header"><div><span>{typeLabel}</span><strong>블록 상세 설정</strong><p>변경한 수치와 기준은 현재 초안에 즉시 반영됩니다.</p></div><button type="button" onClick={close} aria-label="상세 설정 닫기">×</button></header>
    {block.config.type === "price_change" && <PercentConditionEditor config={block.config} update={update} />}
    {block.config.type === "ratio_trade" && <RatioActionEditor config={block.config} update={update} />}
    {block.config.type === "rsi_condition" && <RsiConditionEditor config={block.config} update={update} />}
    {block.config.type === "time_condition" && <TimeConditionEditor config={block.config} update={update} />}
    {block.config.type === "trade_action" && <TradeActionEditor config={block.config} update={update} />}
    {block.config.type === "rebalance_action" && <RebalanceActionEditor config={block.config} update={update} />}
    {block.config.type === "notification" && <NotificationEditor config={block.config} update={update} />}
    {block.config.type === "risk_action" && <RiskActionEditor config={block.config} update={update} />}
    <footer className="inspector-footer"><i /><span><strong>자동 저장됨</strong><small>현재 초안에만 반영 · 승인 전 실행 차단</small></span></footer>
  </div>;
}

export function PercentPresets({ values, value, select }: { values: number[]; value: number; select: (value: number) => void }) {
  return <div className="percent-presets" aria-label="빠른 퍼센트 선택"><span>빠른 선택</span>{values.map((preset) => <button type="button" className={value === preset ? "selected" : ""} onClick={() => select(preset)} key={preset} aria-label={`${preset}%로 설정`}>{preset}%</button>)}</div>;
}

export function NumberInput({ ariaLabel, value, min, max, step = 1, commit }: { ariaLabel: string; value: number; min: number; max: number; step?: number; commit: (value: number) => void }) {
  const [draft, setDraft] = useState({ source:value, text:String(value) });
  if (draft.source !== value) setDraft({ source:value, text:String(value) });
  const finalize = () => {
    const number = Number(draft.text);
    const next = Math.min(max,Math.max(min,Number.isFinite(number) ? number : min));
    setDraft({ source:next, text:String(next) });
    commit(next);
  };
  const change = (nextText: string) => {
    setDraft({ source:value, text:nextText });
    const number = Number(nextText);
    if (nextText !== "" && Number.isFinite(number) && number >= min && number <= max) commit(number);
  };
  return <input aria-label={ariaLabel} type="number" min={min} max={max} step={step} value={draft.text} onChange={(event) => change(event.target.value)} onBlur={finalize} />;
}

export function PercentConditionEditor({ config, update }: { config: PriceConditionConfig; update: (config: PriceConditionConfig) => void }) {
  const [thresholdText, setThresholdText] = useState(String(config.threshold));
  const commitThreshold = () => {
    const maximum = config.metric === "volume_change" ? 1000 : 100;
    const threshold = Math.min(maximum, Math.max(.1, Number(thresholdText) || .1));
    setThresholdText(String(threshold));
    update({ ...config, threshold });
  };
  const metricLabel = { return:"가격 수익률", drawdown:"고점 대비 낙폭", rebound:"저점 대비 반등", ma_deviation:"이동평균 괴리율", volume_change:"거래량 변화율", position_pnl:"포지션 손익률" }[config.metric];
  const calculation = {
    return:"(평가 가격 − 기준 가격) ÷ 기준 가격 × 100",
    drawdown:"(평가 가격 − 구간 최고가) ÷ 구간 최고가 × 100",
    rebound:"(평가 가격 − 구간 최저가) ÷ 구간 최저가 × 100",
    ma_deviation:"(평가 가격 − 구간 이동평균) ÷ 구간 이동평균 × 100",
    volume_change:"(현재 거래량 − 구간 평균 거래량) ÷ 구간 평균 거래량 × 100",
    position_pnl:"(평가 가격 − 평균 매수가) ÷ 평균 매수가 × 100",
  }[config.metric];
  const changeMetric = (metric: PriceConditionConfig["metric"]) => {
    const metricDefaults: Partial<PriceConditionConfig> = metric === "drawdown" ? { direction:"down", reference:"rolling_high" } : metric === "rebound" ? { direction:"up", reference:"rolling_low" } : metric === "position_pnl" ? { reference:"average_buy" } : {};
    update({ ...config, metric, threshold:metric === "volume_change" && config.threshold < 10 ? 150 : config.threshold, ...metricDefaults });
    if (metric === "volume_change" && Number(thresholdText) < 10) setThresholdText("150");
  };
  const chooseThreshold = (threshold: number) => { setThresholdText(String(threshold)); update({ ...config, threshold }); };
  return <section className="block-config-panel" aria-label="세부 퍼센트 조건 설정"><header><div><span>조건 기준</span><h3>{metricLabel} % 설정</h3></div><b>{config.threshold}%</b></header><PercentPresets values={config.metric === "volume_change" ? [50,100,150,200] : [1,3,5,10]} value={config.threshold} select={chooseThreshold} /><div className="config-grid">
    <label>조건 종류<select value={config.metric} onChange={(event) => changeMetric(event.target.value as PriceConditionConfig["metric"])}><option value="return">가격 수익률</option><option value="drawdown">고점 대비 낙폭</option><option value="rebound">저점 대비 반등</option><option value="ma_deviation">이동평균 괴리율</option><option value="volume_change">거래량 변화율</option><option value="position_pnl">포지션 손익률</option></select></label>
    <label>대상 코인<select value={config.asset} onChange={(event) => update({ ...config, asset:event.target.value as PriceConditionConfig["asset"] })}>{["BTC","ETH","SOL","XRP"].map((asset) => <option key={asset}>{asset}</option>)}</select></label>
    <label>관찰 기간<select value={config.window} onChange={(event) => update({ ...config, window:event.target.value as PriceConditionConfig["window"] })}><option value="5m">최근 5분</option><option value="15m">최근 15분</option><option value="1h">최근 1시간</option><option value="4h">최근 4시간</option><option value="24h">최근 24시간</option><option value="7d">최근 7일</option></select></label>
    <label>비교 기준<select value={config.reference} onChange={(event) => update({ ...config, reference:event.target.value as PriceConditionConfig["reference"] })}><option value="window_open">해당 기간 시가</option><option value="previous_close">직전 캔들 종가</option><option value="average_buy">내 평균 매수가</option><option value="rolling_high">구간 최고가</option><option value="rolling_low">구간 최저가</option><option value="vwap">거래량 가중 평균가</option></select></label>
    <label>평가 가격<select value={config.priceSource} onChange={(event) => update({ ...config, priceSource:event.target.value as PriceConditionConfig["priceSource"] })}><option value="last_trade">실시간 최근 체결가</option><option value="candle_close">캔들 종가</option><option value="candle_high">캔들 고가</option><option value="candle_low">캔들 저가</option></select></label>
    <label>방향<select value={config.direction} onChange={(event) => update({ ...config, direction:event.target.value as PriceConditionConfig["direction"] })}><option value="up">상승·이상</option><option value="down">하락·이하</option></select></label>
    <label>판정 방식<select value={config.trigger} onChange={(event) => update({ ...config, trigger:event.target.value as PriceConditionConfig["trigger"] })}><option value="cross">기준선을 처음 돌파</option><option value="level">기준 이상·이하 상태 유지</option></select></label>
    <label>변화율<input aria-label="가격 변화율" type="number" min="0.1" max={config.metric === "volume_change" ? 1000 : 100} step="0.1" value={thresholdText} onChange={(event) => setThresholdText(event.target.value)} onBlur={commitThreshold} /><em>%</em></label>
    <label>신호 확정<select value={config.confirmation} onChange={(event) => update({ ...config, confirmation:event.target.value as PriceConditionConfig["confirmation"] })}><option value="realtime">실시간 즉시</option><option value="candle_close">캔들 종가 1회 확정</option><option value="two_closes">연속 2개 종가 확정</option></select></label>
    <label>빈 캔들 처리<select value={config.missingData} onChange={(event) => update({ ...config, missingData:event.target.value as PriceConditionConfig["missingData"] })}><option value="skip">신호 계산 건너뛰기</option><option value="carry_forward">직전 종가로 보정</option></select></label>
    <label>재실행 제한<select value={config.repeat} onChange={(event) => update({ ...config, repeat:event.target.value as PriceConditionConfig["repeat"] })}><option value="once_per_candle">캔들마다 1회</option><option value="cooldown_30m">실행 후 30분 대기</option><option value="cooldown_4h">실행 후 4시간 대기</option><option value="once">최초 1회만</option></select></label>
  </div><p><strong>계산식</strong> {calculation} · 기본값은 체결이 없는 빈 캔들을 건너뛰고 캔들 종가로 신호를 확정합니다.</p></section>;
}

export function RatioActionEditor({ config, update }: { config: RatioActionConfig; update: (config: RatioActionConfig) => void }) {
  const [ratioText, setRatioText] = useState(String(config.ratio));
  const commitRatio = () => {
    const ratio = Math.min(100, Math.max(1, Number(ratioText) || 1));
    setRatioText(String(ratio));
    update({ ...config, ratio });
  };
  const chooseRatio = (ratio: number) => { setRatioText(String(ratio)); update({ ...config, ratio }); };
  return <section className="block-config-panel ratio-config" aria-label="거래 비율 액션 설정"><header><div><span>실행 비율</span><h3>매수·매도 % 설정</h3></div><b>{config.ratio}%</b></header><PercentPresets values={[10,20,30,50,100]} value={config.ratio} select={chooseRatio} /><div className="config-grid compact">
    <label>거래 방향<select value={config.side} onChange={(event) => { const side = event.target.value as RatioActionConfig["side"]; update({ ...config, side, basis:side === "buy" ? "available_cash" : "holding_asset" }); }}><option value="buy">매수</option><option value="sell">매도</option></select></label>
    <label>비율 기준<select value={config.basis} onChange={(event) => update({ ...config, basis:event.target.value as RatioActionConfig["basis"] })}><option value="available_cash">사용 가능 원화</option><option value="holding_asset">현재 보유 수량</option></select></label>
    <label>실행 비율<input aria-label="거래 실행 비율" type="number" min="1" max="100" step="1" value={ratioText} onChange={(event) => setRatioText(event.target.value)} onBlur={commitRatio} /><em>%</em></label>
  </div><p><strong>안전 기준</strong> 주문 생성 시점의 사용 가능 잔액 또는 보유 수량을 기준으로 계산합니다.</p></section>;
}

export function RsiConditionEditor({ config, update }: { config: RsiConditionConfig; update: (config: RsiConditionConfig) => void }) {
  return <section className="block-config-panel" aria-label="RSI 조건 설정">
    <header><div><span>기술 지표</span><h3>RSI 임계값 설정</h3></div><b>{config.threshold}</b></header>
    <PercentPresets values={[20,30,50,70]} value={config.threshold} select={(threshold) => update({ ...config, threshold })} />
    <div className="config-grid">
      <label>대상 코인<select aria-label="RSI 대상 코인" value={config.asset} onChange={(event) => update({ ...config, asset:event.target.value as RsiConditionConfig["asset"] })}>{["BTC","ETH","SOL","XRP"].map((asset) => <option key={asset}>{asset}</option>)}</select></label>
      <label>캔들 주기<select value={config.timeframe} onChange={(event) => update({ ...config, timeframe:event.target.value as RsiConditionConfig["timeframe"] })}><option value="5m">5분</option><option value="15m">15분</option><option value="1h">1시간</option><option value="4h">4시간</option><option value="24h">24시간</option></select></label>
      <label>RSI 기간<NumberInput ariaLabel="RSI 계산 기간" value={config.period} min={2} max={200} commit={(period) => update({ ...config, period })} /></label>
      <label>판정 방향<select value={config.operator} onChange={(event) => update({ ...config, operator:event.target.value as RsiConditionConfig["operator"] })}><option value="lte">임계값 이하</option><option value="gte">임계값 이상</option></select></label>
      <label>RSI 임계값<NumberInput ariaLabel="RSI 임계값" value={config.threshold} min={1} max={99} commit={(threshold) => update({ ...config, threshold })} /></label>
      <label>신호 확정<select value={config.confirmation} onChange={(event) => update({ ...config, confirmation:event.target.value as RsiConditionConfig["confirmation"] })}><option value="realtime">실시간 즉시</option><option value="candle_close">캔들 종가 1회</option><option value="two_closes">연속 2개 종가</option></select></label>
    </div>
    <p><strong>기관 기본값</strong> RSI(14)를 캔들 종가로 확정하며, 같은 캔들 안의 일시적 움직임은 신호로 쓰지 않습니다.</p>
  </section>;
}

export function TimeConditionEditor({ config, update }: { config: TimeConditionConfig; update: (config: TimeConditionConfig) => void }) {
  const dayLabels: [TimeConditionConfig["days"][number],string][] = [["mon","월"],["tue","화"],["wed","수"],["thu","목"],["fri","금"],["sat","토"],["sun","일"]];
  const toggleDay = (day: TimeConditionConfig["days"][number]) => update({ ...config, days:config.days.includes(day) ? config.days.filter((item) => item !== day) : [...config.days,day] });
  return <section className="block-config-panel" aria-label="시간 조건 설정">
    <header><div><span>거래 시간</span><h3>허용 요일·시간 설정</h3></div><b>{config.startTime}</b></header>
    <fieldset className="day-selector"><legend>실행 요일</legend>{dayLabels.map(([day,label]) => <button type="button" aria-pressed={config.days.includes(day)} className={config.days.includes(day) ? "selected" : ""} onClick={() => toggleDay(day)} key={day}>{label}</button>)}</fieldset>
    <div className="config-grid compact">
      <label>시작 시간<input aria-label="실행 시작 시간" type="time" value={config.startTime} onChange={(event) => update({ ...config, startTime:event.target.value })} /></label>
      <label>종료 시간<input aria-label="실행 종료 시간" type="time" value={config.endTime} onChange={(event) => update({ ...config, endTime:event.target.value })} /></label>
      <label>기준 시간대<select value={config.timeZone} onChange={(event) => update({ ...config, timeZone:event.target.value as TimeConditionConfig["timeZone"] })}><option value="Asia/Seoul">한국 표준시</option><option value="UTC">UTC</option></select></label>
    </div>
    <p><strong>차단 규칙</strong> 선택하지 않은 요일과 허용 시간 밖에서는 조건이 맞아도 주문 의도를 만들지 않습니다.</p>
  </section>;
}

export function TradeActionEditor({ config, update }: { config: TradeActionConfig; update: (config: TradeActionConfig) => void }) {
  return <section className="block-config-panel" aria-label="주문 액션 설정">
    <header><div><span>주문 액션</span><h3>방향·금액·주문 방식</h3></div><b>{config.side === "buy" ? "매수" : "매도"}</b></header>
    {config.sizeMode === "ratio" && <PercentPresets values={[10,20,30,50,100]} value={config.ratio} select={(ratio) => update({ ...config, ratio })} />}
    <div className="config-grid">
      <label>거래 방향<select value={config.side} onChange={(event) => update({ ...config, side:event.target.value as TradeActionConfig["side"] })}><option value="buy">매수</option><option value="sell">매도</option></select></label>
      <label>수량 기준<select value={config.sizeMode} onChange={(event) => update({ ...config, sizeMode:event.target.value as TradeActionConfig["sizeMode"] })}><option value="all">사용 가능 수량 전부</option><option value="ratio">비율 지정</option><option value="fixed_krw">원화 금액 지정</option></select></label>
      {config.sizeMode === "ratio" && <label>주문 비율<NumberInput ariaLabel="주문 비율" value={config.ratio} min={1} max={100} commit={(ratio) => update({ ...config, ratio })} /><em>%</em></label>}
      {config.sizeMode === "fixed_krw" && <label>주문 금액<NumberInput ariaLabel="주문 원화 금액" value={config.amountKrw} min={0} max={10_000_000_000} step={1000} commit={(amountKrw) => update({ ...config, amountKrw })} /><em>원</em></label>}
      <label>주문 방식<select value={config.orderType} onChange={(event) => update({ ...config, orderType:event.target.value as TradeActionConfig["orderType"] })}><option value="market">시장가</option><option value="limit">기준가 대비 지정가</option></select></label>
      {config.orderType === "limit" && <label>지정가 오프셋<NumberInput ariaLabel="지정가 오프셋" value={config.limitOffsetPct} min={-10} max={10} step={.1} commit={(limitOffsetPct) => update({ ...config, limitOffsetPct })} /><em>%</em></label>}
    </div>
    <p><strong>주문 전 검사</strong> 저장된 수량 기준은 서버의 잔액·노출·슬리피지·최대 주문금액 한도를 다시 통과해야 합니다.</p>
  </section>;
}

export function RebalanceActionEditor({ config, update }: { config: RebalanceActionConfig; update: (config: RebalanceActionConfig) => void }) {
  const total = config.btcPct + config.ethPct + config.cashPct;
  return <section className="block-config-panel" aria-label="리밸런싱 설정">
    <header><div><span>목표 배분</span><h3>자산 비중 리밸런싱</h3></div><b className={total === 100 ? "" : "invalid"}>{total}%</b></header>
    <PercentPresets values={[3,5,10]} value={config.driftPct} select={(driftPct) => update({ ...config, driftPct })} />
    <div className="config-grid">
      <label>BTC 목표<NumberInput ariaLabel="BTC 목표 비중" value={config.btcPct} min={0} max={100} commit={(btcPct) => update({ ...config, btcPct })} /><em>%</em></label>
      <label>ETH 목표<NumberInput ariaLabel="ETH 목표 비중" value={config.ethPct} min={0} max={100} commit={(ethPct) => update({ ...config, ethPct })} /><em>%</em></label>
      <label>현금 목표<NumberInput ariaLabel="현금 목표 비중" value={config.cashPct} min={0} max={100} commit={(cashPct) => update({ ...config, cashPct })} /><em>%</em></label>
      <label>이탈 허용폭<NumberInput ariaLabel="리밸런싱 이탈 허용폭" value={config.driftPct} min={1} max={50} commit={(driftPct) => update({ ...config, driftPct })} /><em>%p</em></label>
      <label>정기 점검<select value={config.schedule} onChange={(event) => update({ ...config, schedule:event.target.value as RebalanceActionConfig["schedule"] })}><option value="daily">매일</option><option value="weekly">매주</option><option value="monthly">매월</option></select></label>
    </div>
    <p className={total === 100 ? "" : "config-error"}><strong>{total === 100 ? "검증 통과" : "저장 차단"}</strong> 목표 비중 합계는 정확히 100%여야 합니다. 현재 {total}%입니다.</p>
  </section>;
}

export function NotificationEditor({ config, update }: { config: NotificationConfig; update: (config: NotificationConfig) => void }) {
  return <section className="block-config-panel" aria-label="알림 블록 설정">
    <header><div><span>통지 정책</span><h3>채널·중요도·중복 제한</h3></div><b>{config.cooldownMinutes}분</b></header>
    <div className="config-grid">
      <label>알림 채널<select value={config.channel} onChange={(event) => update({ ...config, channel:event.target.value as NotificationConfig["channel"] })}><option value="app">앱 알림</option><option value="email">이메일</option><option value="kakao">카카오톡</option></select></label>
      <label>중요도<select value={config.priority} onChange={(event) => update({ ...config, priority:event.target.value as NotificationConfig["priority"] })}><option value="info">안내</option><option value="warning">경고</option><option value="critical">긴급</option></select></label>
      <label>중복 제한<NumberInput ariaLabel="알림 중복 제한 시간" value={config.cooldownMinutes} min={0} max={1440} step={5} commit={(cooldownMinutes) => update({ ...config, cooldownMinutes })} /><em>분</em></label>
      <label className="config-span">알림 문구<input aria-label="알림 문구" maxLength={120} value={config.message} onChange={(event) => update({ ...config, message:event.target.value })} /></label>
    </div>
    <p><strong>보안 원칙</strong> 알림에는 API 키·원본 전략 수치·민감 계정정보를 포함하지 않습니다.</p>
  </section>;
}

export function RiskActionEditor({ config, update }: { config: RiskActionConfig; update: (config: RiskActionConfig) => void }) {
  return <section className="block-config-panel" aria-label="위험 통제 설정">
    <header><div><span>위험 통제</span><h3>손절·익절·축소 기준</h3></div><b>{config.threshold}%</b></header>
    <PercentPresets values={[1,3,5,7,10]} value={config.threshold} select={(threshold) => update({ ...config, threshold })} />
    <div className="config-grid">
      <label>통제 종류<select value={config.rule} onChange={(event) => update({ ...config, rule:event.target.value as RiskActionConfig["rule"] })}><option value="stop_loss">손절</option><option value="take_profit">익절</option><option value="reduce_position">포지션 축소</option></select></label>
      <label>비교 기준<select value={config.reference} onChange={(event) => update({ ...config, reference:event.target.value as RiskActionConfig["reference"] })}><option value="average_buy">평균 매수가</option><option value="rolling_high">운용 중 최고가</option></select></label>
      <label>임계값<NumberInput ariaLabel="위험 통제 임계값" value={config.threshold} min={.1} max={100} step={.1} commit={(threshold) => update({ ...config, threshold })} /><em>%</em></label>
      <label>매도 비율<NumberInput ariaLabel="위험 통제 매도 비율" value={config.reduceRatio} min={1} max={100} commit={(reduceRatio) => update({ ...config, reduceRatio })} /><em>%</em></label>
      <label>재실행 대기<NumberInput ariaLabel="위험 통제 재실행 대기" value={config.cooldownMinutes} min={0} max={1440} step={10} commit={(cooldownMinutes) => update({ ...config, cooldownMinutes })} /><em>분</em></label>
    </div>
    <p><strong>우선순위</strong> 위험 통제는 일반 매수·매도 액션보다 먼저 평가되고, 전사 Kill Switch와 계정 한도보다 낮은 우선순위로 실행됩니다.</p>
  </section>;
}
