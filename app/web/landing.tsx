import { useState } from "react";
import { Icon, type IconName } from "../shared/icons";
import { LegalDialog } from "./legal";
import { type Screen } from "./types";
import { Logo } from "./ui";

export function Landing({ go, connected }: { go: (screen: Screen) => void; connected: boolean }) {
  const [section, setSection] = useState<"platform" | "controls" | "security">("platform");
  const [explorerOpen, setExplorerOpen] = useState(false);
  const [legal, setLegal] = useState("");
  const publicTabs = [["platform", "플랫폼"], ["controls", "통제 체계"], ["security", "보안"]] as const;
  const sectionCopy = {
    platform: { eyebrow:"전략 수명주기", title:"대화에서 검증 가능한 전략 명세까지", description:"AI 대화, 구조화 블록과 전략 등록부를 하나의 통제된 작업 흐름으로 연결합니다." },
    controls: { eyebrow:"리스크·승인", title:"승인과 주문 전 위험검사를 한 화면에서", description:"작성자와 승인자를 분리하고 서버의 위험 정책으로 모든 운용 변경을 통제합니다." },
    security: { eyebrow:"보안·감사", title:"비밀정보 경계와 감사 증적을 함께 확인", description:"거래소 키, 실행 권한과 변경 불가능한 감사 기록의 경계를 명확하게 보여줍니다." },
  }[section];
  const openSection = (next: typeof section) => {
    setSection(next);
    setExplorerOpen(true);
    if (typeof window !== "undefined") window.setTimeout(() => document.getElementById("product-explorer")?.scrollIntoView?.({ behavior:"smooth", block:"start" }), 0);
  };
  return <main className="institutional-landing bt-public-site">
    <header className="bt-public-header">
      <Logo />
      <nav aria-label="공개 홈페이지 메뉴">
        {publicTabs.map(([id, label]) => <button type="button" aria-pressed={explorerOpen && section === id} className={explorerOpen && section === id ? "active" : ""} key={id} onClick={() => openSection(id)}>{label}</button>)}
      </nav>
      <button type="button" className="bt-public-login" onClick={() => go(connected ? "dashboard" : "login")}>{connected ? "기관 콘솔 열기" : "기관 전용 접속"}</button>
    </header>
    <section className="bt-public-hero bt-public-hero-minimal">
      <div className="bt-hero-copy">
        <span className="bt-kicker">기관용 가상자산 운용 인프라</span>
        <h1>전략부터 주문까지,<br />통제 가능한 하나의 시스템.</h1>
        <p>전략 설계, 독립 승인, 주문 전 위험검사와 체결 대사를 하나의 운영 흐름으로 연결합니다. 모든 변경과 실행은 검토 가능한 기록으로 남습니다.</p>
        <div className="bt-hero-actions">
          <button type="button" className="bt-primary-action" onClick={() => openSection("platform")}>제품 기능 보기 <span aria-hidden="true">→</span></button>
          <button type="button" className="bt-secondary-action" onClick={() => go("terms")}>기관용 콘솔 체험</button>
        </div>
        <p className="bt-hero-note">현재 공개 버전은 실제 주문 권한이 없는 모의 운영 환경입니다.</p>
      </div>
    </section>
    {explorerOpen && <section className="landing-product-explorer bt-product-stage" id="product-explorer">
      <header><div><span className="eyebrow">{sectionCopy.eyebrow}</span><h2>{sectionCopy.title}</h2><p>{sectionCopy.description}</p></div><div className="bt-product-header-actions"><nav aria-label="제품 화면 선택">{publicTabs.map(([id, label]) => <button type="button" aria-pressed={section === id} className={section === id ? "active" : ""} key={id} onClick={() => setSection(id)}>{label}</button>)}</nav><button type="button" className="bt-product-close" aria-label="제품 화면 닫기" onClick={() => setExplorerOpen(false)}>닫기</button></div></header>
      {section === "platform" && <div className="landing-tab-panel platform-tab" role="tabpanel" aria-label="플랫폼 화면">
        <section className="landing-chat-demo"><header><span>AI 전략 코파일럿</span><b>주문 실행 불가</b></header><div className="chat-request"><small>운용역</small><p>BTC가 최근 4시간 고점에서 5% 하락하면 현금 10%를 매수하고, 일일 손실 3%에서 중단해줘.</p></div><div className="chat-response"><small>구조화된 전략 초안</small>{([["activity","조건 · BTC 4시간 고점 대비 낙폭 5%"],["play","실행 · 사용 가능 원화의 10% 매수"],["shield","위험 · 일일 손실 3%에서 전략 중단"]] as [IconName,string][]).map(([icon,item]) => <div key={item}><i><Icon name={icon} size={14} /></i><span>{item}</span></div>)}<footer><span>서버 검증 통과</span><b>사람의 승인 필요</b></footer></div></section>
        <aside className="landing-version-demo"><header><div><span>전략 등록부</span><strong>BTC 낙폭 매수 전략</strong></div><b>초안 v1</b></header><dl><div><dt>생성 방식</dt><dd>자연어 → 블록</dd></div><div><dt>조건 충돌</dt><dd className="good">없음</dd></div><div><dt>주문 권한</dt><dd className="blocked">차단</dd></div><div><dt>다음 단계</dt><dd>리스크 승인 요청</dd></div></dl><button type="button" onClick={() => go("terms")}>기관용 콘솔에서 만들기 →</button></aside>
      </div>}
      {section === "controls" && <div className="landing-tab-panel controls-tab" role="tabpanel" aria-label="통제 체계 화면">
        <section><header><div><span>2인 승인 대기열</span><strong>자기 승인 차단</strong></div><b>2건 대기</b></header>{[["시스템 캐리 v12","박지훈 제출","리스크 책임자"],["ETH 평균회귀 v7","김서윤 제출","준법 책임자"]].map((item) => <article key={item[0]}><i><Icon name="clipboard" size={16} /></i><div><strong>{item[0]}</strong><small>{item[1]}</small></div><span>{item[2]}</span><b>검토 대기</b></article>)}</section>
        <aside><header><span>주문 전 위험검사</span><b>정책 v6</b></header>{[["총 익스포저","62.4 / 80%","통과"],["단일 자산 집중도","31.2 / 40%","통과"],["거래소 집중도","58.0 / 65%","주의"],["일일 손실","0.7 / 3%","통과"]].map((item) => <div key={item[0]}><span>{item[0]}</span><strong>{item[1]}</strong><b className={item[2] === "주의" ? "watch" : "pass"}>{item[2]}</b></div>)}</aside>
      </div>}
      {section === "security" && <div className="landing-tab-panel security-tab" role="tabpanel" aria-label="보안 화면">
        <section><header><span>비밀정보 경계</span><b>비수탁형</b></header>{([["key","거래소 키","브라우저 저장 금지","KMS 연결 전 잠금"],["circleX","출금 권한","허용하지 않음","서버 차단"],["receipt","주문 실행","공개 화면 접근 금지","내부 큐 전용"],["fingerprint","재인증","민감 변경 전 필수","연동 대기"]] as [IconName,string,string,string][]).map(([icon,...item]) => <article key={item[0]}><i><Icon name={icon} size={16} /></i><div><strong>{item[0]}</strong><small>{item[1]}</small></div><b>{item[2]}</b></article>)}</section>
        <aside><header><span>감사 원장</span><b>해시 체인</b></header>{[["11:31:44","위험검사","주문 의도 통과","9d1c…4af2"],["11:28:09","승인 요청","전략 v12 제출","46ac…83b0"],["11:24:17","대사 예외","ETH 시각 불일치","203f…fa12"]].map((item) => <div key={item[0]}><time>{item[0]}</time><span><strong>{item[1]}</strong><small>{item[2]}</small></span><code>{item[3]}</code></div>)}</aside>
      </div>}
    </section>}
    <section className="bt-control-principle">
      <div><span>운영 원칙</span><h2>실거래는 API 키가 아니라<br />통제 충족으로 열립니다.</h2></div>
      <ol>{["승인된 계정과 전략 버전","운용·리스크 담당자 독립 승인","모의·섀도 운용과 정상 대사","비상 중단과 재인증 검증"].map((item) => <li key={item}><b><Icon name="circleCheck" size={16} /></b>{item}</li>)}</ol>
    </section>
    <footer className="institutional-footer bt-public-footer"><Logo /><p>현재 공개 버전은 기관 워크플로를 검증하는 모의 환경이며 실제 거래·수탁·수익 보장을 제공하지 않습니다.</p><nav aria-label="약관·정책"><button type="button" onClick={() => setLegal("service")}>이용약관</button><button type="button" onClick={() => setLegal("privacy")}>개인정보 처리방침</button><a href="/mobile">모바일 통제 앱 →</a></nav></footer>
    {legal && <LegalDialog documentId={legal} select={setLegal} close={() => setLegal("")} />}
  </main>;
}
