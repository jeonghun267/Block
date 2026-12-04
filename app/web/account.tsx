import { useEffect, useState } from "react";
import { CREATOR_FEE_SPLIT_PCT, DEFAULT_PROFIT_SHARE_PCT, PLATFORM_FEE_SPLIT_PCT } from "../../lib/marketplace-license";
import { type CommerceReadiness, type Plan, PLAN_LABELS, type Profile, type Screen } from "./types";
import { PageTitle, Toggle } from "./ui";

export function ProfileEdit({ profile, setProfile, go, notify }: { profile: Profile; setProfile: (profile: Profile) => void; go: (screen: Screen) => void; notify: (message: string) => void }) {
  const [draft, setDraft] = useState(profile);
  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (draft.nickname.trim().length < 2 || !/^\S+@\S+\.\S+$/.test(draft.email)) { notify("닉네임과 이메일을 확인해주세요"); return; }
    setProfile(draft); notify("프로필을 저장했습니다"); go("settings");
  };
  return <div className="product-page profile-page"><PageTitle title="프로필 편집" subtitle="서비스에 표시되는 정보와 투자 성향을 관리하세요" action={<button type="button" className="btn secondary" onClick={() => go("settings")}>← 설정</button>} /><section className="profile-layout"><form className="panel profile-form" onSubmit={submit}><div className="profile-avatar">{draft.nickname.slice(0, 2) || "BT"}</div><label>닉네임<input value={draft.nickname} onChange={(event) => setDraft((state) => ({...state,nickname:event.target.value}))} autoComplete="nickname" /></label><label>이메일<input type="email" value={draft.email} onChange={(event) => setDraft((state) => ({...state,email:event.target.value}))} autoComplete="email" /></label><label>한 줄 소개<textarea value={draft.bio} maxLength={60} onChange={(event) => setDraft((state) => ({...state,bio:event.target.value}))} /><small>{draft.bio.length}/60</small></label><fieldset><legend>투자 성향</legend><div className="risk-style-row">{["보수형","중립형","적극형"].map((item) => <button type="button" aria-pressed={draft.riskStyle === item} className={draft.riskStyle === item ? "selected" : ""} key={item} onClick={() => setDraft((state) => ({...state,riskStyle:item}))}>{item}</button>)}</div></fieldset><button className="btn primary wide" type="submit">변경사항 저장</button></form><aside className="profile-side"><article className="panel"><h2>계정 상태</h2><dl><div><dt>본인 인증</dt><dd className="positive">완료</dd></div><div><dt>가입일</dt><dd>2024.09.28</dd></div><div><dt>최근 로그인</dt><dd>오늘 · 태블릿</dd></div></dl></article><article className="panel"><h2>개인정보 보호</h2><p>다른 기기에서 로그인된 세션을 종료하거나 내 데이터 사본을 요청할 수 있습니다.</p><button type="button" className="btn secondary wide" onClick={() => notify("다른 기기의 데모 세션을 종료했습니다")}>다른 기기 로그아웃</button><button type="button" className="text-link center" onClick={() => notify("데이터 사본 요청을 접수했습니다")}>내 데이터 사본 요청</button></article></aside></section></div>;
}

export function Billing({ plan, setPlan, go, notify }: { plan: Plan; setPlan: (plan: Plan) => void; go: (screen: Screen) => void; notify: (message: string) => void }) {
  const [commerce, setCommerce] = useState<CommerceReadiness | null>(null);
  const plans: { name: Plan; price: string; description: string; features: string[] }[] = [
    { name:"Free", price:"₩0", description:"전략을 둘러보고 직접 설계하는 사용자", features:["전략 마켓 비교","전략 2개","월 백테스트 10회","타인 전략 실행 불가"] },
    { name:"Pro", price:"₩9,900", description:"검증 전략을 사용하고 판매하는 사용자", features:["전략 마켓 사용권","원본 비공개 서버 실행","전략 게시·판매","백테스트 무제한"] },
    { name:"Gold", price:"₩24,900", description:"여러 전략과 위험 한도를 운영하는 사용자", features:["Pro 전체 기능","전략 무제한","고급 리스크 분석","우선 지원"] },
  ];
  useEffect(() => {
    if (typeof fetch !== "function") return;
    const controller = new AbortController();
    fetch("/api/marketplace/readiness", { headers:{ Accept:"application/json" }, cache:"no-store", signal:controller.signal })
      .then(async (response) => response.ok ? response.json() as Promise<{ readiness:CommerceReadiness }> : null)
      .then((payload) => { if (payload?.readiness) setCommerce(payload.readiness); })
      .catch(() => undefined);
    return () => controller.abort();
  }, []);
  const choose = (next: Plan) => { setPlan(next); notify(`데모 플랜을 ${PLAN_LABELS[next]}로 변경했습니다. 실제 결제는 발생하지 않습니다`); };
  const pendingBlockers = commerce?.blockers.filter((item) => !item.satisfied).length;
  return <div className="product-page billing-page">
    <PageTitle title="플랫폼 플랜 · 성과보수" subtitle="플랫폼 이용료와 타인 전략 사용 성과보수를 분리해 확인하세요" action={<div className="inline-actions"><button type="button" className="btn secondary" onClick={() => go("settings")}>← 설정</button><button type="button" className="btn secondary" onClick={() => go("market")}>전략 마켓</button></div>} />
    <div className="billing-notice">현재 플랜 변경은 화면 데모입니다. 결제 정보는 입력받지 않으며 실제 플랜 청구와 성과정산도 발생하지 않습니다.</div>
    <section className={`commerce-readiness ${commerce?.liveReady ? "live" : "demo"}`}><div><span>{commerce?.liveReady ? "준비" : "잠금"}</span><div><strong>{commerce?.liveReady ? "실정산 준비 완료" : "데모 결제 · 실정산 잠금"}</strong><p>{commerce?.liveReady ? `${commerce.payment.provider} 결제와 판매자 정산 검증이 완료됐습니다.` : "결제 어댑터·고객확인·규제 검토·세무 정보·정산 계좌가 모두 확인된 뒤에만 실정산을 엽니다."}</p></div></div><b>{commerce ? `${pendingBlockers}개 확인 필요` : "상태 확인 중"}</b></section>
    <section className="plan-grid">{plans.map((item) => <article className={plan === item.name ? "plan-card panel active" : "plan-card panel"} key={item.name}>{plan === item.name && <span className="current-plan">현재 플랜</span>}<h2>{PLAN_LABELS[item.name]}</h2><p>{item.description}</p><strong>{item.price}<small>/월</small></strong><ul>{item.features.map((feature) => <li key={feature}>{feature}</li>)}</ul><button type="button" className={plan === item.name ? "btn secondary wide" : "btn primary wide"} disabled={plan === item.name} onClick={() => choose(item.name)}>{plan === item.name ? "사용 중" : `${PLAN_LABELS[item.name]} 선택`}</button></article>)}</section>
    <section className="panel fee-policy"><header><div><h2>전략 마켓 비용 정책</h2><p>플랫폼 플랜, 전략 성과보수와 거래소 수수료는 서로 다른 비용입니다.</p></div><button type="button" className="text-link" onClick={() => notify("성과보수 정책은 출시 전 관할권별 법률 검토가 필요합니다")}>정책 전문</button></header><div className="fee-row"><span>플랫폼 이용료</span><strong>Pro·Gold 월 플랜</strong><small>전략 마켓 사용권에 필요</small></div><div className="fee-row"><span>타인 전략 성과보수</span><strong>{DEFAULT_PROFIT_SHARE_PCT}%</strong><small>최고수익기준선 초과 순신규 실현이익</small></div><div className="fee-row"><span>손실·회복 구간</span><strong>0원</strong><small>이전 최고 실현이익 회복 전 미부과</small></div><div className="fee-row"><span>성과보수 배분</span><strong>제작자 {CREATOR_FEE_SPLIT_PCT}%</strong><small>플랫폼 {PLATFORM_FEE_SPLIT_PCT}% · 실정산 잠금</small></div><div className="fee-row"><span>거래소 체결 수수료</span><strong>거래소별 상이</strong><small>사용자 거래소 계정에서 별도 부과</small></div></section>
  </div>;
}

export function Support({ go, notify }: { go: (screen: Screen) => void; notify: (message: string) => void }) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState("");
  const [form, setForm] = useState({ category:"거래소 연동", email:"", message:"" });
  const faqs = [
    ["API 키에 출금 권한이 필요한가요?","아니요. 자동매매에는 조회와 주문 권한만 필요합니다. 출금 권한이 포함된 키는 연결하지 않도록 서버에서도 차단해야 합니다."],
    ["백테스트 수익률을 믿어도 되나요?","백테스트는 과거 데이터 기반 시뮬레이션입니다. 수수료, 슬리피지, 거래소 장애를 반영해도 미래 성과를 보장하지 않습니다."],
    ["전략을 즉시 중단할 수 있나요?","실서비스에서는 대시보드의 일시정지와 긴급 중단을 분리하고, 미체결 주문 취소 상태까지 확인해야 합니다."],
    ["거래소 연결이 자꾸 끊겨요.","API 키 만료, IP 제한, 거래소 점검 여부를 먼저 확인하세요. 중복 주문 방지를 위해 재연결 중에는 새 주문을 만들지 않습니다."],
    ["계정을 삭제하면 데이터는 어떻게 되나요?","법적 보관 의무가 없는 전략·설정 데이터는 삭제하고, 거래 기록 등 보관 의무가 있는 항목은 기간을 안내한 뒤 분리 보관해야 합니다."],
  ];
  const visible = faqs.filter((item) => `${item[0]} ${item[1]}`.includes(query.trim()));
  const submit = (event: React.FormEvent) => { event.preventDefault(); if (!/^\S+@\S+\.\S+$/.test(form.email) || form.message.trim().length < 10) { notify("이메일과 문의 내용 10자 이상을 확인해주세요"); return; } notify("문의가 접수되었습니다. 데모 접수 번호 BT-2401"); setForm((state) => ({...state,message:""})); };
  return <div className="product-page support-page"><PageTitle title="고객지원" subtitle="문제를 빠르게 진단하고 필요한 도움을 요청하세요" action={<button type="button" className="btn secondary" onClick={() => go("settings")}>← 설정</button>} /><section className="support-hero"><div><h2>무엇을 도와드릴까요?</h2><p>질문을 검색하거나 아래에서 문의를 남겨주세요.</p></div><input aria-label="도움말 검색" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="예: API 키, 백테스트, 전략 중단" /></section><section className="support-grid"><article className="panel faq-panel"><h2>자주 묻는 질문</h2>{visible.map((item) => <div className="faq-item" key={item[0]}><button type="button" aria-expanded={open === item[0]} onClick={() => setOpen(open === item[0] ? "" : item[0])}><span>{item[0]}</span><b>{open === item[0] ? "−" : "+"}</b></button>{open === item[0] && <p>{item[1]}</p>}</div>)}{visible.length === 0 && <p className="empty-faq">검색 결과가 없습니다.</p>}</article><form className="panel support-form" onSubmit={submit}><h2>1:1 문의</h2><label>문의 유형<select value={form.category} onChange={(event) => setForm((state) => ({...state,category:event.target.value}))}><option>거래소 연동</option><option>전략·백테스트</option><option>결제·멤버십</option><option>계정·보안</option></select></label><label>답변 받을 이메일<input type="email" value={form.email} onChange={(event) => setForm((state) => ({...state,email:event.target.value}))} placeholder="name@example.com" /></label><label>문의 내용<textarea value={form.message} onChange={(event) => setForm((state) => ({...state,message:event.target.value}))} placeholder="오류가 발생한 화면과 상황을 적어주세요" /></label><div className="support-privacy">민감한 API 키·비밀번호·주민등록번호는 문의 내용에 입력하지 마세요.</div><button className="btn primary wide" type="submit">문의 접수</button></form></section></div>;
}

export function Settings({ dark, setDark, notify, connected, openApi, profile, plan, go }: { dark: boolean; setDark: (value: boolean) => void; notify: (message: string) => void; connected: boolean; openApi: (returnTo: Screen) => void; profile: Profile; plan: Plan; go: (screen: Screen) => void }) {
  const [alerts, setAlerts] = useState({ price:true, trade:true, error:true, marketing:false });
  const [language, setLanguage] = useState("한국어");
  return <div className="product-page settings-page">
    <PageTitle title="설정" subtitle="계정·보안·외부 연결 환경을 관리합니다" />
    <section className="settings-grid">
      <div className="settings-column">
        <article className="panel profile-settings">
          <h2>프로필</h2>
          <div className="profile-head"><i>{profile.nickname.slice(0, 2)}</i><div><strong>{profile.nickname}</strong><p>{connected ? "인증된 기관 세션" : profile.email}</p></div></div>
          <p className="settings-description">{profile.bio}</p>
          <button type="button" className="btn secondary wide" onClick={() => go("profile")}>프로필 상세 편집</button>
        </article>
        <article className="panel exchange-settings">
          <h2>법인 거래소 읽기 전용 연결</h2>
          <div className="empty-exchange"><strong>브라우저 키 입력 차단</strong><p>원시 키는 외부 KMS/Vault에 보관하고 이곳에는 참조값만 등록합니다. 계좌 조회·주문내역 대사 외 권한은 허용하지 않습니다.</p></div>
          <button type="button" className="btn secondary wide" onClick={() => openApi("settings")}>읽기 전용 연결 요청</button>
        </article>
        <article className="panel membership-settings">
          <div className="panel-header"><h2>멤버십 · 수수료 예시</h2><span>{PLAN_LABELS[plan]}</span></div>
          <p>{PLAN_LABELS[plan]} 플랜 화면 예시입니다. 실제 결제와 구독은 아직 연결되지 않았습니다.</p>
          <button type="button" className="btn secondary wide" onClick={() => go("billing")}>플랜 화면 보기</button>
        </article>
      </div>
      <div className="settings-column">
        <article className="panel alert-settings">
          <h2>알림 화면 미리보기</h2>
          <p className="settings-description">현재 선택은 이 기기의 화면 데모에만 반영됩니다.</p>
          {[["가격 알림","price"],["체결 알림","trade"],["전략 오류 알림","error"],["마케팅 알림","marketing"]].map(([label,key]) => <div key={key}><span>{label}</span><Toggle label={label} value={alerts[key as keyof typeof alerts]} onChange={(value) => setAlerts((state) => ({...state,[key]:value}))} /></div>)}
          <h3>화면 설정</h3>
          <div><span>다크 모드</span><Toggle label="다크 모드" value={dark} onChange={setDark} /></div>
          <div><label htmlFor="language">언어</label><select id="language" value={language} onChange={(event) => { setLanguage(event.target.value); notify(`${event.target.value} 설정을 저장했습니다`); }}><option>한국어</option></select></div>
        </article>
        <article className="panel security-settings">
          <div className="panel-header"><h2>기관 인증</h2><span>{connected ? "서버 인증" : "잠금"}</span></div>
          <p className="settings-description">{connected ? "운영 환경은 신뢰된 계정 서명을 서버에서 검증합니다. 비밀번호는 BlockTrade가 직접 받지 않습니다." : "기관 인증이 확인되기 전에는 운영 데이터와 변경 명령을 사용할 수 없습니다."}</p>
          <button type="button" className="btn secondary wide" disabled>비밀번호 변경 준비 중</button>
          <div className="security-tip"><strong>강한 재인증 · 패스키</strong><p>비밀번호는 외부 인증 제공자에서 관리합니다. 실거래 단계 전 별도의 IdP 정책과 최근 재인증 게이트를 연결합니다.</p><button type="button" disabled>연동 준비 중</button></div>
        </article>
        <article className="panel support-settings">
          <h2>고객지원</h2><p>자주 묻는 질문, 장애 대응 안내, 문의 접수를 한곳에서 확인하세요.</p>
          <button type="button" className="btn secondary wide" onClick={() => go("support")}>고객지원 열기</button>
        </article>
      </div>
    </section>
  </div>;
}
