import { useState } from "react";
import { Icon } from "../shared/icons";
import { DEFAULT_RISK_CONFIG, riskActionLabel, type StrategyBlock } from "./strategy-blocks";
import { type Screen } from "./types";
import { Check, PageTitle } from "./ui";

export function Backtest({ go, setBlocks, notify }: { go: (screen: Screen) => void; setBlocks: React.Dispatch<React.SetStateAction<StrategyBlock[]>>; notify: (message: string) => void }) {
  const addRiskBlock = () => {
    const config = { ...DEFAULT_RISK_CONFIG };
    setBlocks((state) => state.some((item) => item.config?.type === "risk_action" && item.config.rule === "stop_loss") ? state : [...state, { id: Date.now(), kind:"risk", label:riskActionLabel(config), config }]);
    notify("손절 5% 블록을 전략에 추가했습니다");
    go("builder");
  };
  return <div className="product-page backtest-page"><PageTitle title="예시 백테스트 결과" subtitle="검증되지 않은 UI 샘플 · 현재 전략 및 실제 시장 데이터와 미연결" action={<div className="inline-actions"><button type="button" className="btn secondary" onClick={() => go("builder")}>← 전략 수정</button><button type="button" className="btn primary validation-locked" disabled aria-describedby="backtest-gate-help" title="전략 버전, 시장 데이터, 비용 모델과 표본 외 검증이 필요합니다">검증 완료 후 모의 운영 가능</button></div>} />
    <div className="complete-bar blocked"><b>차단</b><strong>UI 예시 · 의사결정 금지</strong><span>실제 시세 데이터·현재 블록·수수료·슬리피지·주문 실행과 연결되지 않았습니다</span></div>
    <section className="backtest-gate panel" aria-labelledby="backtest-gate-title">
      <header><div><span>운영 전환 게이트</span><h2 id="backtest-gate-title">검증 5개 항목 미충족</h2></div><b>전환 차단</b></header>
      <div>{[
        ["전략 버전·콘텐츠 해시","미생성"],
        ["시장 데이터 출처·기준 시각","미연결"],
        ["수수료·슬리피지 모델","예시만 존재"],
        ["표본 외·워크포워드 검증","미실행"],
        ["벤치마크·용량·스트레스 검증","미실행"],
      ].map(([label,status]) => <article key={label}><span>{label}</span><b>{status}</b></article>)}</div>
      <p id="backtest-gate-help">모든 항목이 서버 검증을 통과하고 결과 버전이 고정되기 전에는 모의 운영 검토로 이동할 수 없습니다.</p>
    </section>
    <section className="summary-grid backtest-summary">{[["총 수익률","+18.4%","UI 샘플 · 비교 기준 미연결","green"],["최대 낙폭","-7.3%","UI 샘플 · 계산 근거 미연결","red"],["승률","72.4%","UI 샘플 · 29전 21승 8패",""],["샤프 비율","1.83","UI 샘플 · 무위험수익률 미설정",""]].map((item) => <article className="summary-card" key={item[0]}><label>{item[0]} <em>예시</em></label><strong className={item[3]}>{item[1]}</strong><p>{item[2]}</p></article>)}</section>
    <section className="backtest-grid"><article className="panel chart-panel"><div className="panel-header"><div><h2>예시 자본금 변화 (90일)</h2><p>샘플 시작 ₩3,000,000 → ₩3,552,000</p></div><span>SAMPLE-90D · 합성 데이터</span></div><div className="line-chart" role="img" aria-label="감사나 투자 판단에 사용할 수 없는 예시 자본금 변화 차트"><div className="chart-grid" /><div className="area-shape" />{[24,31,28,42,38,48,44,59,54,68,64,78,73,88].map((point,index) => <i key={index} style={{ left:`${index*7.65}%`, bottom:`${point}%` }} />)}<strong>예시 ₩3,552,000</strong><small>샘플 시작　　　　　　　　　　　　　　　　　　　　　　　　　　　　90일</small></div><p className="chart-provenance">데이터 ID: SAMPLE-90D · 생성 규칙: 고정 UI fixture · 실제 캔들/호가/체결 미사용</p></article><article className="panel monthly-panel"><h2>예시 월별 성과</h2>{[["1월","+6.2%"],["2월","-3.1%"],["3월","+15.3%"]].map((item) => <div key={item[0]}><span>{item[0]}</span><i><b style={{width:item[1].startsWith("-")?"22%":"72%"}} /></i><strong className={item[1].startsWith("-")?"negative":"positive"}>{item[1]}</strong></div>)}<footer><strong>+18.4%</strong><span>+12.2%p<br /><small>가상 벤치마크 대비</small></span></footer></article></section>
    <section className="backtest-validation-grid">
      <article className="panel backtest-methodology"><div className="panel-header"><div><h2>검증 메타데이터</h2><p>결과를 재현하고 승인하려면 반드시 채워져야 합니다.</p></div><span>0 / 6 연결</span></div><dl><div><dt>전략 버전</dt><dd>미연결</dd></div><div><dt>데이터셋 ID</dt><dd>UI-SAMPLE</dd></div><div><dt>거래 비용</dt><dd>미적용</dd></div><div><dt>슬리피지</dt><dd>미적용</dd></div><div><dt>표본 외 구간</dt><dd>미지정</dd></div><div><dt>재현 실행 ID</dt><dd>미생성</dd></div></dl></article>
      <article className="panel validation-next-steps"><div className="panel-header"><div><h2>다음 검증 작업</h2><p>운영 전환 전에 서버가 통과시켜야 하는 순서입니다.</p></div><span>필수</span></div><ol>{["전략 버전 고정과 콘텐츠 해시 생성","시세 원천·결측·이상치 품질 검사","수수료·슬리피지·체결 가능성 재계산","표본 외·워크포워드·스트레스 검증","독립 검토자 승인과 결과 봉인"].map((item) => <li key={item}><b><Icon name="circleCheck" size={16} /></b><span>{item}</span></li>)}</ol></article>
    </section>
    <section className="panel trades sample-trades"><div className="panel-header"><div><h2>예시 체결 내역 (최근 4건)</h2><p>실제 거래소 체결이 아닌 고정 UI 샘플입니다.</p></div><span>PAPER</span></div>{[["03/14","ETH +2.5% 조건","₩3,182,000","+₩48,200","매도"],["03/11","ETH +2.5% 조건","₩2,950,000","+₩31,500","매도"],["03/09","리밸런싱 매수","₩2,880,000","—","매수"],["03/06","ETH +2.5% 조건","₩2,920,000","-₩12,300","매도"]].map((row) => <div key={row[0]}><time data-label="일자">{row[0]}</time><span data-label="신호">{row[1]}</span><b data-label="예시 자산">{row[2]}</b><em data-label="예시 손익" className={row[3].startsWith("-")?"negative":"positive"}>{row[3]}</em><i data-label="구분">{row[4]}</i></div>)}</section>
    <div className="weakness"><div><strong>이 전략의 약점</strong><p>하락장(`24.10 ~ `25.02) 구간에서 -8% 손실 · 리스크 회피형 손절 5% 추가 권장</p></div><div className="weakness-actions"><button type="button" onClick={() => go("postmortem")}>실패 구간 분석</button><button type="button" onClick={addRiskBlock}>손절 블록 적용 →</button></div></div>
  </div>;
}

export function ExecutionReview({ go, notify }: { go: (screen: Screen) => void; notify: (message: string) => void }) {
  const [dailyLoss, setDailyLoss] = useState("3");
  const [confirmed, setConfirmed] = useState(false);
  const start = () => {
    if (!confirmed) return;
    notify("모의 운영 전략을 시작했습니다. 실제 주문은 전송되지 않습니다");
    go("operations");
  };
  return <div className="product-page execution-page"><PageTitle title="모의 운영 시작 전 검토" subtitle="예시 백테스트와 손실 한도를 확인한 뒤 모의 전략을 실행합니다" action={<button type="button" className="btn secondary" onClick={() => go("backtest")}>← 백테스트 결과</button>} /><section className="execution-grid"><article className="panel review-panel"><h2>전략 요약</h2><dl><div><dt>전략</dt><dd>ETH 급등 익절 전략 · 예시</dd></div><div><dt>백테스트</dt><dd>예시 결과 +18.4% · MDD -7.3%</dd></div><div><dt>거래 방식</dt><dd>조건 충족 시 모의 지정 비율 매도</dd></div><div><dt>거래소 API</dt><dd>사용하지 않음 · 외부 주문 차단</dd></div></dl></article><article className="panel risk-controls"><h2>모의 위험 한도</h2><label>일일 최대 손실률<select value={dailyLoss} onChange={(event) => setDailyLoss(event.target.value)}><option value="1">1%</option><option value="3">3%</option><option value="5">5%</option></select></label><p>모의 손실률이 {dailyLoss}%에 도달하면 전략 상태를 중단합니다.</p><button type="button" className="execution-confirm" aria-pressed={confirmed} onClick={() => setConfirmed(!confirmed)}><Check checked={confirmed} /><span><strong>예시 결과와 모의 운영임을 확인했습니다</strong><small>실제 주문·결제·수익 보장은 없습니다.</small></span></button><button type="button" className="btn primary wide" disabled={!confirmed} onClick={start}>모의 운영 시작</button><small className="execution-help">운영센터에서 데모 상태를 일시정지할 수 있습니다.</small></article></section></div>;
}

export function StrategyLibrary({ go, setBlocks, notify }: { go: (screen: Screen) => void; setBlocks: React.Dispatch<React.SetStateAction<StrategyBlock[]>>; notify: (message: string) => void }) {
  const [filter, setFilter] = useState("전체");
  const [saved, setSaved] = useState<Set<string>>(new Set(["DCA 적립식"]));
  const templates = [
    { name:"DCA 적립식", type:"초보", description:"정해진 시간에 일정 금액을 분할 매수해 변동성을 낮춰요.", return:"+8.7%", risk:"낮음", blocks:[{kind:"condition" as const,label:"매일 오전 9시"},{kind:"action" as const,label:"BTC 30,000원 매수"},{kind:"notice" as const,label:"체결 알림"}] },
    { name:"RSI 역추세", type:"중급", description:"RSI 과매도 구간에서 진입하고 회복 구간에서 분할 청산해요.", return:"+14.2%", risk:"중간", blocks:[{kind:"condition" as const,label:"RSI 30 이하"},{kind:"action" as const,label:"보유 현금 20% 매수"},{kind:"action" as const,label:"손절 5% 실행"}] },
    { name:"변동성 돌파", type:"고급", description:"전일 변동폭을 돌파할 때 진입하고 일일 손실 한도로 보호해요.", return:"+18.1%", risk:"높음", blocks:[{kind:"condition" as const,label:"전일 변동폭 0.5배 돌파"},{kind:"action" as const,label:"BTC 비율 매수 25%"},{kind:"action" as const,label:"일일 손실 3% 중단"}] },
    { name:"주간 리밸런싱", type:"중급", description:"BTC·ETH 목표 비중을 매주 다시 맞춰 쏠림을 관리해요.", return:"+11.4%", risk:"중간", blocks:[{kind:"condition" as const,label:"매주 월요일 10시"},{kind:"action" as const,label:"BTC 60% · ETH 40%"},{kind:"notice" as const,label:"리밸런싱 결과 이메일"}] },
  ];
  const visible = filter === "전체" ? templates : templates.filter((item) => item.type === filter);
  const applyTemplate = (template: typeof templates[number]) => {
    setBlocks(template.blocks.map((block, index) => ({ ...block, id: Date.now() + index })));
    notify(`${template.name} 템플릿을 불러왔습니다`);
    go("builder");
  };
  return <div className="product-page library-page"><PageTitle title="전략 보관함" subtitle="검증용 템플릿을 내 전략의 출발점으로 활용하세요" action={<button type="button" className="btn secondary" onClick={() => go("builder")}>← 전략 빌더</button>} /><div className="library-toolbar"><div>{["전체","초보","중급","고급"].map((item) => <button type="button" className={filter === item ? "active" : ""} key={item} onClick={() => setFilter(item)}>{item}</button>)}</div><span>수익률은 예시 백테스트이며 미래 성과를 보장하지 않습니다.</span></div><section className="template-grid">{visible.map((template) => <article className="panel template-card" key={template.name}><header><div><span>{template.type}</span><h2>{template.name}</h2></div><button type="button" aria-label={`${template.name} 즐겨찾기`} aria-pressed={saved.has(template.name)} onClick={() => setSaved((state) => { const next = new Set(state); if (next.has(template.name)) next.delete(template.name); else next.add(template.name); return next; })}>{saved.has(template.name) ? "저장됨" : "즐겨찾기"}</button></header><p>{template.description}</p><div className="template-metrics"><span>90일 예시 <b className="positive">{template.return}</b></span><span>위험도 <b>{template.risk}</b></span><span>블록 <b>{template.blocks.length}개</b></span></div><ul>{template.blocks.map((block) => <li key={block.label}>{block.label}</li>)}</ul><button type="button" className="btn primary wide" onClick={() => applyTemplate(template)}>이 전략으로 편집</button></article>)}</section></div>;
}

export function Postmortem({ go, setBlocks, notify }: { go: (screen: Screen) => void; setBlocks: React.Dispatch<React.SetStateAction<StrategyBlock[]>>; notify: (message: string) => void }) {
  const [selected, setSelected] = useState<Set<string>>(new Set(["손절 5%"]));
  const fixes = ["손절 5%","거래 시간 제한","진입 비중 20% 축소"];
  const createNext = () => {
    const additions: StrategyBlock[] = [];
    if (selected.has("손절 5%")) additions.push({ id:Date.now(), kind:"action", label:"손절 5% 실행" });
    if (selected.has("거래 시간 제한")) additions.push({ id:Date.now()+1, kind:"condition", label:"09:00~18:00에만 실행" });
    if (selected.has("진입 비중 20% 축소")) additions.push({ id:Date.now()+2, kind:"action", label:"진입 비중 20% 축소" });
    setBlocks((state) => [...state, ...additions]);
    notify(`${additions.length}개 개선 블록을 추가했습니다`);
    go("builder");
  };
  return <div className="product-page postmortem-page"><PageTitle title="실패 구간 분석" subtitle="손실을 원인별로 나누고 다음 전략에 반영합니다" action={<button type="button" className="btn secondary" onClick={() => go("backtest")}>← 백테스트 결과</button>} /><section className="postmortem-hero"><div><span>분석 구간</span><strong>2024.10.03 — 2025.02.12</strong><p>장기 하락과 짧은 반등이 반복된 구간</p></div><div><span>구간 손익</span><strong className="negative">-8.0%</strong><p>전체 MDD의 71% 발생</p></div><div><span>실패 거래</span><strong>8건</strong><p>평균 보유 19시간</p></div></section><section className="postmortem-grid"><article className="panel cause-panel"><h2>무슨 일이 있었나요?</h2><div className="cause-timeline"><article><b>1</b><div><strong>늦은 추세 감지</strong><p>가격 상승 조건만 사용해 하락 추세 전환을 걸러내지 못했습니다.</p></div></article><article><b>2</b><div><strong>손절 조건 부재</strong><p>반등을 기다리는 동안 한 거래의 손실이 -5.8%까지 확대됐습니다.</p></div></article><article><b>3</b><div><strong>야간 유동성 감소</strong><p>03:00~05:00 체결에서 평균 슬리피지가 평소보다 2.1배 높았습니다.</p></div></article></div></article><article className="panel lesson-panel"><h2>다음 시도에 반영</h2><p>적용할 개선안을 선택하면 전략 빌더에 블록으로 추가합니다.</p>{fixes.map((item) => <button type="button" className="fix-option" aria-pressed={selected.has(item)} key={item} onClick={() => setSelected((state) => { const next = new Set(state); if (next.has(item)) next.delete(item); else next.add(item); return next; })}><Check checked={selected.has(item)} /><span><strong>{item}</strong><small>{item === "손절 5%" ? "단일 거래 최대 손실 제한" : item === "거래 시간 제한" ? "유동성이 낮은 야간 제외" : "초기 노출 금액 축소"}</small></span></button>)}<button type="button" className="btn primary wide" disabled={selected.size === 0} onClick={createNext}>다음 시도 만들기 →</button></article></section></div>;
}
