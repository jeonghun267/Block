import { useEffect, useMemo, useState } from "react";
import { sendControlPlaneCommand } from "../../lib/client/control-plane-api";
import { diagnoseStrategy, migrateLegacyStrategy } from "../../lib/strategy";
import { Icon } from "../shared/icons";
import { BlockConfigEditor } from "./block-editors";
import { copyBlockConfig, DEFAULT_NOTIFICATION_CONFIG, DEFAULT_PRICE_CONFIG, DEFAULT_RATIO_CONFIG, DEFAULT_REBALANCE_CONFIG, DEFAULT_RSI_CONFIG, DEFAULT_TIME_CONFIG, DEFAULT_TRADE_CONFIG, defaultConfigForBlock, type PriceConditionConfig, type StrategyBlock, type StrategyBlockConfig, strategyBlockLabel, validateBlockConfiguration } from "./strategy-blocks";
import { type Screen } from "./types";
import { PageTitle } from "./ui";

export function Builder({ go, blocks, setBlocks, notify }: { go: (screen: Screen) => void; blocks: StrategyBlock[]; setBlocks: React.Dispatch<React.SetStateAction<StrategyBlock[]>>; notify: (message: string) => void }) {
  const conditionLibrary: Omit<StrategyBlock,"id">[] = [
    { kind:"condition", label:"가격 변동 %", config:{ ...DEFAULT_PRICE_CONFIG, metric:"return" } },
    { kind:"condition", label:"고점 대비 낙폭 %", config:{ ...DEFAULT_PRICE_CONFIG, metric:"drawdown", direction:"down", reference:"rolling_high" } },
    { kind:"condition", label:"저점 대비 반등 %", config:{ ...DEFAULT_PRICE_CONFIG, metric:"rebound", direction:"up", reference:"rolling_low" } },
    { kind:"condition", label:"이동평균 괴리율 %", config:{ ...DEFAULT_PRICE_CONFIG, metric:"ma_deviation" } },
    { kind:"condition", label:"거래량 변화율 %", config:{ ...DEFAULT_PRICE_CONFIG, metric:"volume_change", threshold:150 } },
    { kind:"condition", label:"포지션 손익률 %", config:{ ...DEFAULT_PRICE_CONFIG, metric:"position_pnl", reference:"average_buy" } },
    { kind:"condition", label:"RSI 지표", config:{ ...DEFAULT_RSI_CONFIG } },
    { kind:"condition", label:"시간 조건", config:{ ...DEFAULT_TIME_CONFIG, days:[...DEFAULT_TIME_CONFIG.days] } },
  ];
  const actionLibrary: Omit<StrategyBlock,"id">[] = [
    { kind:"action", label:"전량 매수", config:{ ...DEFAULT_TRADE_CONFIG, side:"buy", sizeMode:"all" } },
    { kind:"action", label:"전량 매도", config:{ ...DEFAULT_TRADE_CONFIG, side:"sell", sizeMode:"all" } },
    { kind:"action", label:"금액 지정 매수", config:{ ...DEFAULT_TRADE_CONFIG, side:"buy", sizeMode:"fixed_krw" } },
    { kind:"action", label:"비율 매도", config:{ ...DEFAULT_RATIO_CONFIG } },
    { kind:"action", label:"리밸런싱", config:{ ...DEFAULT_REBALANCE_CONFIG } },
  ];
  const noticeLibrary: Omit<StrategyBlock,"id">[] = [
    { kind:"notice", label:"앱 알림", config:{ ...DEFAULT_NOTIFICATION_CONFIG, channel:"app" } },
    { kind:"notice", label:"이메일", config:{ ...DEFAULT_NOTIFICATION_CONFIG, channel:"email" } },
    { kind:"notice", label:"카카오톡", config:{ ...DEFAULT_NOTIFICATION_CONFIG, channel:"kakao" } },
  ];
  const [selectedBlockId, setSelectedBlockId] = useState<number | null>(blocks.find((block) => block.config)?.id || null);
  const [compactEditor, setCompactEditor] = useState(false);
  const [savedVersionId, setSavedVersionId] = useState("");
  const [registryBusy, setRegistryBusy] = useState<"" | "save" | "submit">("");
  const selectedBlock = blocks.find((block) => block.id === selectedBlockId);
  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const media = window.matchMedia("(max-width: 1100px)");
    const sync = () => setCompactEditor(media.matches);
    sync();
    media.addEventListener?.("change", sync);
    return () => media.removeEventListener?.("change", sync);
  }, []);
  const strategyDiagnostics = useMemo(() => {
    const references: Record<PriceConditionConfig["reference"], string> = {
      window_open:"window_open", previous_close:"previous_close", average_buy:"position_entry",
      rolling_high:"rolling_peak", rolling_low:"rolling_low", vwap:"window_open",
    };
    const conditions = blocks.flatMap((block) => {
      if (block.config?.type !== "price_change") return [];
      const confirmationBars = block.config.confirmation === "two_closes" ? 2 : 1;
      const cooldownBars = block.config.repeat === "cooldown_30m" ? 1 : block.config.repeat === "cooldown_4h" ? 4 : undefined;
      return [{
        id:`block-${block.id}`, label:block.label, metric:block.config.metric,
        reference:references[block.config.reference], threshold:block.config.threshold,
        timeframe:block.config.window, operator:block.config.direction === "up" ? "gte" : "lte",
        trigger:block.config.trigger, confirmationBars, cooldownBars,
      }];
    });
    return diagnoseStrategy(migrateLegacyStrategy({ id:"builder-draft", name:"DCA 비트코인 적립", timeZone:"Asia/Seoul", match:"all", conditions }));
  }, [blocks]);
  const configurationErrors = useMemo(() => blocks.flatMap((block) => validateBlockConfiguration(block).map((message) => `${block.label}: ${message}`)), [blocks]);
  const add = (item: Omit<StrategyBlock,"id">) => {
    const id = blocks.reduce((maximum, block) => Math.max(maximum, block.id), 0) + 1;
    const config = copyBlockConfig(item.config || defaultConfigForBlock(item));
    const label = strategyBlockLabel(config);
    setBlocks((state) => [...state,{ ...item, label, config, id }]);
    setSelectedBlockId(id);
    notify(`${item.label} 블록을 추가했습니다`);
  };
  const remove = (id: number) => {
    setBlocks((state) => state.filter((item) => item.id !== id));
    if (selectedBlockId === id) setSelectedBlockId(null);
    notify("블록을 삭제했습니다");
  };
  const selectBlock = (block: StrategyBlock) => {
    if (!block.config) {
      const config = defaultConfigForBlock(block);
      setBlocks((state) => state.map((item) => item.id === block.id ? { ...item, config, label:strategyBlockLabel(config) } : item));
    }
    setSelectedBlockId(block.id);
  };
  const updateSelectedConfig = (next: StrategyBlockConfig) => setBlocks((state) => state.map((block) => block.id === selectedBlockId ? { ...block, config:next, label:strategyBlockLabel(next) } : block));
  const saveInstitutionalDraft = async () => {
    setRegistryBusy("save");
    try {
      const response = await sendControlPlaneCommand({ action:"create_strategy_version", name:"DCA 비트코인 적립", source:blocks.some((block) => block.source === "ai") ? "ai" : "manual", definition:{ schemaVersion:1, match:"all", blocks:blocks.map((block) => ({ kind:block.kind, label:block.label, config:block.config ?? null, source:block.source ?? "manual" })) } });
      if (!response.createdVersionId) throw new Error("저장된 버전 식별자를 확인하지 못했습니다");
      setSavedVersionId(response.createdVersionId);
      notify("수정할 수 없는 기관 전략 초안 버전을 저장했습니다");
    } catch (error: unknown) {
      notify(error instanceof Error ? error.message : "기관 전략 초안을 저장하지 못했습니다");
    } finally { setRegistryBusy(""); }
  };
  const submitInstitutionalDraft = async () => {
    if (!savedVersionId) return;
    setRegistryBusy("submit");
    try {
      await sendControlPlaneCommand({ action:"submit_for_approval", strategyVersionId:savedVersionId, requiredRole:"risk_officer" });
      notify("독립 리스크 책임자에게 승인 검토를 요청했습니다");
      setSavedVersionId("");
      go("control");
    } catch (error: unknown) {
      notify(error instanceof Error ? error.message : "승인 요청을 제출하지 못했습니다");
    } finally { setRegistryBusy(""); }
  };
  const editor = selectedBlock?.config
    ? <BlockConfigEditor key={selectedBlock.id} block={selectedBlock} update={updateSelectedConfig} close={() => setSelectedBlockId(null)} />
    : <div className="inspector-empty"><span><Icon name="pointer" size={20} /></span><strong>블록을 선택하세요</strong><p>조건 블록을 누르면 3%·5% 같은 임계값과 기준 시간, 실행 비중을 여기서 설정할 수 있습니다.</p></div>;
  return <div className="product-page builder-page">
    <PageTitle title="블록 로직 생성기" subtitle="기준이 명확한 조건과 액션을 조립해 나만의 전략을 만드세요" action={<div className="inline-actions"><button type="button" className="btn secondary copilot-launch" onClick={() => go("copilot")}>AI로 전략 만들기</button><button type="button" className="btn secondary" onClick={() => go("library")}>전략 보관함</button><button type="button" className="btn secondary" onClick={() => go("market")}>전략 마켓</button><button type="button" className="btn primary" onClick={() => go("backtest")}>백테스팅 실행 →</button></div>} />
    <section className="builder-help-strip"><div><span>1</span><p><strong>블록 추가</strong>왼쪽 목록에서 조건·실행·알림을 고릅니다.</p></div><div><span>2</span><p><strong>블록 선택</strong>선택한 블록의 상세 설정이 열립니다.</p></div><div><span>3</span><p><strong>수치 입력</strong>3%·5%와 기준 시간·비중을 저장합니다.</p></div></section>
    <section className="builder-layout">
      <aside className="block-library"><h3>% 조건 블록</h3>{conditionLibrary.map((item) => <button key={item.label} onClick={() => add(item)}>＋ {item.label}</button>)}<h3>액션 블록</h3>{actionLibrary.map((item) => <button key={item.label} onClick={() => add(item)}>＋ {item.label}</button>)}<h3>알림 블록</h3>{noticeLibrary.map((item) => <button key={item.label} onClick={() => add(item)}>＋ {item.label}</button>)}</aside>
      <article className="builder-canvas">
        <header><div><h2>DCA 비트코인 적립</h2><p>블록을 누르면 상세 수치와 실행 기준을 수정할 수 있습니다</p></div><span>초안</span></header>
        <div className="logic-start">조건 시작</div>
        <div className="logic-flow">{blocks.map((block,index) => <div key={block.id}>
          <article className={`logic-block ${block.kind} ${selectedBlockId === block.id ? "selected" : ""}`}>
            <button type="button" className="logic-block-label" onClick={() => selectBlock(block)} aria-label={`${block.label} 설정`}>
              <span>{block.label}</span><small>{selectedBlockId === block.id ? "상세 설정 열림" : "눌러서 수치·기준 수정"}</small>
            </button>
            <button type="button" onClick={() => remove(block.id)} aria-label={`${block.label} 삭제`}>×</button>
          </article>
          {compactEditor && selectedBlockId === block.id && <div className="inline-block-editor">{editor}</div>}
          {index < blocks.length - 1 && <i>↓</i>}
        </div>)}</div>
        <button type="button" className="add-block" onClick={() => add(conditionLibrary[0])}>＋ 조건 블록 추가</button>
        <section className={`strategy-diagnostics ${strategyDiagnostics.length === 0 && configurationErrors.length === 0 ? "ready" : ""}`} aria-live="polite">
          <strong>{configurationErrors.length > 0 ? `설정 오류 ${configurationErrors.length}건` : strategyDiagnostics.length === 0 ? "조건 충돌 없음" : `조건 점검 ${strategyDiagnostics.length}건`}</strong>
          {configurationErrors.length > 0 ? <ul>{configurationErrors.map((message,index) => <li className="error" key={`${message}-${index}`}>차단 · {message}</li>)}</ul> : strategyDiagnostics.length === 0 ? <p>모든 블록에 세부 기준이 저장되어 기관 초안으로 만들 수 있습니다.</p> : <ul>{strategyDiagnostics.map((diagnostic,index) => <li className={diagnostic.severity} key={`${diagnostic.code}-${index}`}>{diagnostic.severity === "error" ? "차단" : "확인"} · {diagnostic.message}</li>)}</ul>}
        </section>
        <div className="builder-actions"><button type="button" className="btn primary" disabled={registryBusy !== "" || configurationErrors.length > 0 || strategyDiagnostics.some((item) => item.severity === "error") || blocks.length < 2} onClick={() => void saveInstitutionalDraft()}>{registryBusy === "save" ? "기관 버전 저장 중" : "기관 초안 저장"}</button>{savedVersionId && <button type="button" className="btn primary" disabled={registryBusy !== ""} onClick={() => void submitInstitutionalDraft()}>{registryBusy === "submit" ? "승인 요청 중" : "리스크 승인 요청"}</button>}<button type="button" className="btn secondary" disabled={configurationErrors.length > 0 || strategyDiagnostics.some((item) => item.severity === "error")} onClick={() => go("backtest")}>백테스팅 →</button><button type="button" className="btn secondary" onClick={() => go("creator")}>전략 판매하기</button><button type="button" className="btn danger" onClick={() => { setBlocks([]); setSelectedBlockId(null); setSavedVersionId(""); }}>전체 삭제</button></div>
        <div className="coach"><b>AI</b><div><strong>AI 전략 코파일럿 <em>초안 전용</em></strong><p>자연어 아이디어를 검증 가능한 블록으로 만들고 불명확한 조건을 질문합니다</p><small>AI는 주문 실행 권한이 없으며 독립 승인 전에는 운영할 수 없습니다</small></div><button type="button" onClick={() => go("copilot")}>대화로 만들기</button></div>
      </article>
      {!compactEditor && <aside className="builder-inspector" aria-label="선택 블록 상세 설정">{editor}</aside>}
    </section>
  </div>;
}
