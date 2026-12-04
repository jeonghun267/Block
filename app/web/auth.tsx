import { useState } from "react";
import { Icon, type IconName } from "../shared/icons";
import { LegalDialog } from "./legal";
import { type Screen } from "./types";
import { Check, Logo } from "./ui";

export const SIGNUP_STEPS = ["약관 동의", "회원가입", "본인 인증", "투자 위험 고지"] as const;

export function AuthLayout({ children, step }: { children: React.ReactNode; step?: number }) {
  return <main className="auth-screen auth-split">
    <aside className="auth-brand-panel">
      <Logo />
      <div className="auth-brand-copy">
        <span>기관용 가상자산 운용 인프라</span>
        <h2>{step ? "4단계로 계정을 엽니다" : "승인된 계정으로 접속"}</h2>
        <p>{step ? "약관 동의와 계정 생성, 본인 인증을 마친 뒤 투자 위험 고지를 직접 확인해야 콘솔이 열립니다." : "승인·위험 통제·감사 기록이 하나의 운영 흐름으로 연결됩니다. 실거래 권한은 통제 충족 전까지 잠겨 있습니다."}</p>
        {step && <ol className="auth-steps" aria-label="가입 단계">{SIGNUP_STEPS.map((label, index) => <li key={label} className={index + 1 < step ? "done" : index + 1 === step ? "current" : ""} aria-current={index + 1 === step ? "step" : undefined}><i aria-hidden="true">{index + 1 < step && <Icon name="check" size={14} />}</i><span>{label}</span></li>)}</ol>}
      </div>
      <footer>현재 공개 버전은 실제 주문 권한이 없는 모의 운영 환경입니다.</footer>
    </aside>
    <section className="auth-form-area">
      {step && <div className="auth-progress"><div aria-hidden="true">{SIGNUP_STEPS.map((label, index) => <i key={label} className={index + 1 < step ? "done" : index + 1 === step ? "current" : ""} />)}</div><p className="auth-step-label">{SIGNUP_STEPS[step - 1]}</p></div>}
      {children}
    </section>
  </main>;
}

export function Login({ go, notify, enterDemo }: { go: (screen: Screen) => void; notify: (message: string) => void; enterDemo: () => void }) {
  if (process.env.NODE_ENV === "production") {
    return <InstitutionalSignIn go={go} />;
  }
  return <DevelopmentLogin go={go} notify={notify} enterDemo={enterDemo} />;
}

export function InstitutionalSignIn({ go }: { go: (screen: Screen) => void }) {
  return <AuthLayout><section className="auth-card compact institutional-signin">
      <Logo large />
      <span className="auth-security-label">기관 인증</span>
      <h1>승인된 계정으로 접속</h1>
      <p>BlockTrade는 비밀번호를 직접 수집하지 않습니다. ChatGPT 계정 인증이 완료된 사용자만 기관 콘솔과 서버 원장에 접근할 수 있습니다.</p>
      <a className="btn primary wide" href="/signin-with-chatgpt?return_to=/?console=1">ChatGPT 계정으로 계속</a>
      <dl><div><dt>브라우저 비밀번호 저장</dt><dd>사용하지 않음</dd></div><div><dt>기관 데이터 접근</dt><dd>서버 권한 검사</dd></div><div><dt>실거래 권한</dt><dd>차단 유지</dd></div></dl>
      <button type="button" className="btn secondary wide" onClick={() => go("landing")}>공개 화면으로 돌아가기</button>
    </section></AuthLayout>;
}

export function DevelopmentLogin({ go, notify, enterDemo }: { go: (screen: Screen) => void; notify: (message: string) => void; enterDemo: () => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email) || password.length < 8) {
      notify("이메일과 8자 이상 비밀번호를 확인해주세요");
      return;
    }
    setPassword("");
    notify("데모 계정으로 로그인했습니다");
    enterDemo();
  };
  return <AuthLayout><form className="auth-card compact" onSubmit={submit}>
    <Logo large />
    <h1>다시 오셨군요!</h1><p>계정에 로그인하세요</p>
    <label>이메일<input type="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" autoComplete="email" /></label>
    <label>비밀번호<button type="button" className="label-action" aria-label="비밀번호 찾기" onClick={() => go("reset")}>비밀번호 찾기</button><input aria-label="비밀번호" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••••" autoComplete="current-password" /></label>
    <button className="btn primary wide" type="submit">로그인</button>
    <div className="divider"><span>또는</span></div>
    <div className="social-row"><button type="button" className="btn secondary" onClick={() => { notify("카카오 데모 로그인 완료"); enterDemo(); }}>K　카카오로 로그인</button><button type="button" className="btn secondary" onClick={() => { notify("구글 데모 로그인 완료"); enterDemo(); }}>G　구글로 로그인</button></div>
    <p className="auth-switch">계정이 없으신가요? <button type="button" onClick={() => go("terms")}>회원가입</button></p>
  </form></AuthLayout>;
}

// 비밀번호 재설정. 지금은 메일 발송 서버가 없어서 안내 화면까지만 보여 주고, 실제 메일은 보내지 않는다.
// 운영 환경은 비밀번호를 받지 않으므로(외부 계정 인증) 이 화면 대신 기관 인증 화면을 연다.
export function PasswordReset({ go, notify }: { go: (screen: Screen) => void; notify: (message: string) => void }) {
  const [email, setEmail] = useState("");
  const [sentTo, setSentTo] = useState("");
  if (process.env.NODE_ENV === "production") return <InstitutionalSignIn go={go} />;
  const valid = /^\S+@\S+\.\S+$/.test(email);
  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!valid) { notify("이메일 주소를 확인해주세요"); return; }
    setSentTo(email.trim());
    notify("비밀번호 재설정 안내를 준비했습니다 (데모)");
  };
  if (sentTo) return <AuthLayout><section className="auth-card compact">
    <Logo large />
    <h1>메일함을 확인해주세요</h1><p><strong>{sentTo}</strong> 주소로 재설정 링크를 보내는 단계입니다.</p>
    <div className="secure-note"><b>데모</b><span><strong>실제 메일은 발송되지 않습니다</strong>이 버전에는 메일 발송 서버가 연결되어 있지 않습니다. 링크는 30분 동안만 유효하도록 설계되어 있습니다.</span></div>
    <button type="button" className="btn primary wide" onClick={() => go("login")}>로그인으로 돌아가기</button>
    <p className="auth-switch">주소를 잘못 입력하셨나요? <button type="button" onClick={() => setSentTo("")}>다시 입력</button></p>
  </section></AuthLayout>;
  return <AuthLayout><form className="auth-card compact" onSubmit={submit}>
    <Logo large />
    <h1>비밀번호 재설정</h1><p>가입한 이메일로 재설정 링크를 보내드립니다</p>
    <label>이메일<input type="email" inputMode="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="name@example.com" autoComplete="email" /></label>
    <button className="btn primary wide" type="submit" disabled={!valid}>재설정 링크 받기</button>
    <p className="auth-switch">비밀번호가 기억나셨나요? <button type="button" onClick={() => go("login")}>로그인</button></p>
  </form></AuthLayout>;
}

export function Terms({ go }: { go: (screen: Screen) => void }) {
  const required = ["서비스 이용약관", "개인정보 처리방침", "전자금융거래 이용약관"];
  const optional = ["마케팅 정보 수신 동의", "제3자 정보 제공"];
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [detail, setDetail] = useState("");
  const allRequired = required.every((item) => checked[item]);
  const toggleAll = () => {
    const next = ![...required, ...optional].every((item) => checked[item]);
    setChecked(Object.fromEntries([...required, ...optional].map((item) => [item, next])));
  };
  return <AuthLayout step={1}><section className="terms-card">
    <Logo large /><h1>시작하기 전 약관에 동의해주세요</h1><p>BlockTrade는 사용자 자산을 직접 보관하지 않으며,<br />거래소 API를 통해 매매를 자동화합니다</p>
    <button type="button" className="agreement all" aria-pressed={[...required, ...optional].every((item) => checked[item])} onClick={toggleAll}><Check checked={[...required, ...optional].every((item) => checked[item])} /><strong>전체 동의 (선택 항목 포함)</strong></button>
    <div className="agreement-list">
      {required.map((item) => <div className="agreement" key={item}><button type="button" className="agreement-check" aria-pressed={!!checked[item]} onClick={() => setChecked((state) => ({ ...state, [item]: !state[item] }))}><Check checked={!!checked[item]} /><span><strong>[필수] {item}</strong><small>필수</small></span></button><button type="button" className="agreement-view" onClick={() => setDetail(item)}>보기 ›</button></div>)}
      {optional.map((item) => <div className="agreement" key={item}><button type="button" className="agreement-check" aria-pressed={!!checked[item]} onClick={() => setChecked((state) => ({ ...state, [item]: !state[item] }))}><Check checked={!!checked[item]} /><span><strong>[선택] {item}</strong><small>선택</small></span></button><button type="button" className="agreement-view" onClick={() => setDetail(item)}>보기 ›</button></div>)}
    </div>
    <p className="terms-risk-note">투자 위험 고지는 본인 인증을 마친 뒤 별도 단계에서 직접 확인합니다.</p>
    {detail && <LegalDialog documentId={detail} select={setDetail} close={() => setDetail("")} />}
    <button type="button" className="btn primary wide" disabled={!allRequired} onClick={() => go("signup")}>동의하고 시작하기 →</button>
  </section></AuthLayout>;
}

export function RiskDisclosure({ go }: { go: (screen: Screen) => void }) {
  const [understood, setUnderstood] = useState(false);
  const [phrase, setPhrase] = useState("");
  const risks = [
    ["trendingUp", "원금 손실 가능성", "가상자산은 가격 변동성이 매우 크며, 자동매매 결과 손실이 발생할 수 있어요."],
    ["activity", "알고리즘 한계", "백테스팅은 과거 데이터 기반 시뮬레이션이며 미래 수익률을 보장하지 않아요."],
    ["alert", "시스템 / 거래소 리스크", "API 응답 지연, 거래소 점검 등으로 의도치 않은 체결이 발생할 수 있어요."],
  ] as [IconName, string, string][];
  return <AuthLayout step={4}><section className="risk-card">
    <header><span><Icon name="alert" size={24} /></span><div><b>반드시 읽어주세요</b><h1>투자 손실 가능성 고지</h1></div></header>
    <div className="risk-list">{risks.map(([icon, title, body]) => <article key={title}><i aria-hidden="true"><Icon name={icon} size={20} /></i><div><strong>{title}</strong><p>{body}</p></div></article>)}</div>
    <button type="button" className="understand" aria-pressed={understood} onClick={() => setUnderstood(!understood)}><Check checked={understood} /><span><strong>위 내용을 모두 이해했습니다</strong><small>(자필 입력 권장: ‘이해했습니다’)</small></span></button>
    <input className="risk-input" value={phrase} onChange={(e) => setPhrase(e.target.value)} placeholder="이해했습니다" aria-label="위험 고지 확인 문구" />
    <button type="button" className="btn primary wide" disabled={!understood || phrase.trim() !== "이해했습니다"} onClick={() => go("dashboard")}>동의하고 계속</button>
  </section></AuthLayout>;
}

export function Signup({ go, notify }: { go: (screen: Screen) => void; notify: (message: string) => void }) {
  const [form, setForm] = useState({ nickname: "", email: "", password: "", confirm: "" });
  const set = (field: keyof typeof form) => (event: React.ChangeEvent<HTMLInputElement>) => setForm((state) => ({ ...state, [field]: event.target.value }));
  const valid = form.nickname.trim().length >= 2 && /^\S+@\S+\.\S+$/.test(form.email) && form.password.length >= 8 && form.password === form.confirm;
  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!valid) { notify("입력 내용을 다시 확인해주세요"); return; }
    setForm((state) => ({ ...state, password: "", confirm: "" }));
    go("verify");
  };
  return <AuthLayout step={2}><form className="auth-card signup-card" onSubmit={submit}>
    <Logo large /><h1>계정 만들기</h1><p>무료로 시작하세요</p>
    <label>닉네임<input value={form.nickname} onChange={set("nickname")} placeholder="트레이더 닉네임" autoComplete="nickname" /></label>
    <label>이메일<input type="email" value={form.email} onChange={set("email")} placeholder="name@example.com" autoComplete="email" /></label>
    <label>비밀번호<input aria-label="비밀번호" type="password" value={form.password} onChange={set("password")} placeholder="8자 이상 입력" autoComplete="new-password" /><small className={form.password.length >= 8 ? "valid-text" : ""}>{form.password.length}/8자 · 영문/숫자 조합 권장</small></label>
    <label>비밀번호 확인<input aria-label="비밀번호 확인" type="password" value={form.confirm} onChange={set("confirm")} placeholder="비밀번호를 다시 입력" autoComplete="new-password" /></label>
    <button className="btn primary wide" type="submit" disabled={!valid}>회원가입</button>
    <p className="auth-switch">이미 계정이 있으신가요? <button type="button" onClick={() => go("login")}>로그인</button></p>
  </form></AuthLayout>;
}

export function Verify({ go, notify }: { go: (screen: Screen) => void; notify: (message: string) => void }) {
  const [name, setName] = useState("");
  const [birth, setBirth] = useState("");
  const [carrier, setCarrier] = useState("SKT");
  const [phone, setPhone] = useState("");
  const [sent, setSent] = useState(false);
  const [code, setCode] = useState("");
  const canSend = name.trim().length >= 2 && /^\d{8}$/.test(birth) && phone.replace(/\D/g, "").length >= 10;
  const sendCode = () => {
    if (!canSend) return;
    setSent(true);
    notify("데모 인증번호 123456을 발송했습니다");
  };
  const complete = () => {
    if (code !== "123456") { notify("인증번호를 확인해주세요"); return; }
    setCode("");
    notify("본인 인증을 완료했습니다");
    go("risk");
  };
  return <AuthLayout step={3}><section className="verify-card">
    <h1>본인 인증</h1><p>금융 서비스 이용을 위해 실명 확인이 필요합니다</p>
    <div className="steps"><b>1 <span>기본 정보</span></b><i /><span>2　휴대폰 인증</span></div>
    <label>성명<input value={name} onChange={(event) => setName(event.target.value)} placeholder="이름 입력" autoComplete="name" /></label>
    <label>생년월일<input inputMode="numeric" value={birth} onChange={(event) => setBirth(event.target.value.replace(/\D/g, "").slice(0, 8))} placeholder="생년월일 8자리" autoComplete="bday" /></label>
    <div className="secure-note"><b>보안</b><span><strong>민감정보 최소 수집</strong>이 화면은 주민등록번호를 받지 않습니다. 실서비스 KYC는 인증기관의 보안 화면에서 처리해야 합니다.</span></div>
    <label>통신사 선택<div className="carrier-row">{["SKT", "KT", "LG U+", "알뜰폰"].map((item) => <button type="button" className={carrier === item ? "selected" : ""} aria-pressed={carrier === item} key={item} onClick={() => setCarrier(item)}>{item}</button>)}</div></label>
    <label>휴대폰 번호<input inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value.replace(/[^0-9-]/g, ""))} placeholder="010-1234-5678" autoComplete="tel" /></label>
    {!sent && <button type="button" className="btn primary wide" disabled={!canSend} onClick={sendCode}>인증번호 받기</button>}
    {sent && <><label>인증번호<input inputMode="numeric" value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))} placeholder="데모 번호 123456" autoComplete="one-time-code" /></label><div className="verify-actions"><button type="button" className="btn secondary" onClick={sendCode}>재전송</button><button type="button" className="btn primary" disabled={code.length !== 6} onClick={complete}>인증 완료</button></div></>}
  </section></AuthLayout>;
}
