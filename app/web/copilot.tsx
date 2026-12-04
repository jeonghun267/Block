import { useState } from "react";
import { requestStrategyDraft } from "../../lib/client/strategy-copilot-api";
import { type StrategyCopilotResponse } from "../../lib/strategy-copilot";
import { Icon } from "../shared/icons";
import { defaultConfigForBlock, type StrategyBlock, type StrategyBlockConfig, strategyBlockLabel } from "./strategy-blocks";
import { type Screen } from "./types";
import { PageTitle } from "./ui";

export function StrategyCopilot({ go, setBlocks, notify }: { go: (screen: Screen) => void; setBlocks: React.Dispatch<React.SetStateAction<StrategyBlock[]>>; notify: (message: string) => void }) {
  const examples = [
    "BTC가 최근 4시간 고점에서 5% 하락하면 현금 10%를 매수하고 일일 손실 3%에서 중단해줘",
    "ETH가 1시간 시가보다 3% 상승하면 보유 수량 20%를 매도하고 앱으로 알려줘",
    "SOL 거래량이 4시간 평균보다 150% 증가하고 가격이 상승하면 현금 8%를 매수해줘",
  ];
  const [message, setMessage] = useState(examples[0]);
  const [history, setHistory] = useState<Array<{ role:"user" | "assistant"; text:string }>>([
    { role:"assistant", text:"전략 아이디어를 한국어로 설명해주세요. 조건·실행·손실 한도를 구조화된 블록 초안으로 바꾸겠습니다." },
  ]);
  const [result, setResult] = useState<StrategyCopilotResponse | null>(null);
  const [busy, setBusy] = useState(false);
  const blocked = result?.draft.findings.some((item) => item.severity === "blocker") ?? false;
  const generate = async () => {
    const prompt = message.trim();
    if (prompt.length < 8 || busy) return;
    setBusy(true);
    setHistory((state) => [...state, { role:"user", text:prompt }]);
    try {
      const next = await requestStrategyDraft(prompt);
      setResult(next);
      setHistory((state) => [...state, { role:"assistant", text:`${next.draft.title} 초안을 만들었습니다. ${next.draft.blocks.length}개 블록과 ${next.draft.findings.length}개 검토 항목을 확인해주세요.` }]);
    } catch (error: unknown) {
      const text = error instanceof Error ? error.message : "전략 초안을 생성하지 못했습니다";
      setHistory((state) => [...state, { role:"assistant", text }]);
      notify(text);
    } finally {
      setBusy(false);
    }
  };
  const applyDraft = () => {
    if (!result || blocked) return;
    const base = Date.now();
    setBlocks(result.draft.blocks.map((block,index) => {
      const draftBlock = { id:base + index, kind:block.kind, label:block.label, source:"ai" as const };
      const config = block.config ? block.config as StrategyBlockConfig : defaultConfigForBlock(draftBlock);
      return { ...draftBlock, config, label:strategyBlockLabel(config) };
    }));
    notify("검토 가능한 AI 전략 초안을 블록 빌더에 적용했습니다");
    go("builder");
  };
  return <div className="product-page copilot-page">
    <PageTitle title="AI 전략 코파일럿" subtitle="자연어 아이디어를 주문 권한이 없는 검증용 블록 초안으로 변환합니다" action={<button type="button" className="btn secondary" onClick={() => go("builder")}>← 전략 등록부</button>} />
    <section className="copilot-safety-strip"><span>AI 실행 권한 없음</span><p>생성된 결과는 초안이며 서버 검증, 백테스트, 독립 승인 전에는 모의 주문에도 연결되지 않습니다.</p><b>실거래 차단</b></section>
    <section className="copilot-layout">
      <article className="panel copilot-chat">
        <header><div><span>대화형 전략 설계</span><h2>운용 아이디어를 설명하세요</h2></div><b>{result?.generationMode === "openai" ? "AI 구조화 모드" : "안전 규칙 모드"}</b></header>
        <div className="copilot-messages" aria-live="polite">{history.map((item,index) => <div className={item.role} key={`${item.role}-${index}`}><small>{item.role === "user" ? "운용역" : "BlockTrade"}</small><p>{item.text}</p></div>)}{busy && <div className="assistant pending"><small>BlockTrade</small><p>조건과 위험 한도를 검증하고 있습니다…</p></div>}</div>
        <div className="copilot-examples"><span>예시</span>{examples.map((example,index) => <button type="button" key={example} onClick={() => setMessage(example)}>예시 {index+1}</button>)}</div>
        <label className="copilot-input">전략 설명<textarea value={message} onChange={(event) => setMessage(event.target.value)} maxLength={2000} placeholder="예: BTC가 최근 4시간 고점에서…" /><span>{message.length}/2,000</span></label>
        <button type="button" className="btn primary wide" disabled={busy || message.trim().length < 8} onClick={() => void generate()}>{busy ? "초안 생성 중" : "블록 초안 생성"}</button>
      </article>
      <aside className="panel copilot-draft">
        {!result ? <div className="copilot-empty"><span>AI</span><strong>아직 생성된 초안이 없습니다</strong><p>왼쪽에 조건, 실행 비중과 손실 한도를 함께 적어주세요.</p></div> : <>
          <header><div><span>{result.generationMode === "openai" ? "AI 구조화 초안" : "규칙 기반 안전 초안"}</span><h2>{result.draft.title}</h2><p>{result.draft.summary}</p></div><b className={`confidence ${result.draft.confidence}`}>신뢰도 {result.draft.confidence === "high" ? "높음" : result.draft.confidence === "medium" ? "중간" : "낮음"}</b></header>
          <div className="copilot-blocks">{result.draft.blocks.map((block) => <article className={block.kind} key={block.id}><i><Icon name={block.kind === "condition" ? "activity" : block.kind === "action" ? "play" : block.kind === "risk" ? "shield" : "bell"} size={16} /></i><div><small>{block.kind === "condition" ? "조건" : block.kind === "action" ? "실행" : block.kind === "risk" ? "위험 통제" : "알림"}</small><strong>{block.label}</strong></div></article>)}</div>
          {result.draft.findings.length > 0 && <section className="copilot-findings"><h3>검토 항목</h3>{result.draft.findings.map((item) => <div className={item.severity} key={item.code}><b>{item.severity === "blocker" ? "차단" : item.severity === "warning" ? "확인" : "안내"}</b><span>{item.message}</span></div>)}</section>}
          {(result.draft.assumptions.length > 0 || result.draft.questions.length > 0) && <section className="copilot-assumptions"><h3>가정·확인 질문</h3>{[...result.draft.assumptions, ...result.draft.questions].map((item,index) => <p key={`${item}-${index}`}>{item}</p>)}</section>}
          <div className="copilot-provider-note"><span>{result.auditRecorded ? "감사 식별자 기록됨" : "감사 저장 확인 필요"}</span><p>{result.notice}</p></div>
          <button type="button" className="btn primary wide" disabled={blocked} onClick={applyDraft}>{blocked ? "차단 항목을 먼저 수정하세요" : "블록 빌더에 초안 적용"}</button>
        </>}
      </aside>
    </section>
  </div>;
}
