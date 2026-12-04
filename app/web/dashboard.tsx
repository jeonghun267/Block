import { CountUp } from "../shared/count-up";
import { type Screen } from "./types";
import { PageTitle } from "./ui";

export function Dashboard({ go, connected, demoMode, enterDemo, openApi }: { go: (screen: Screen) => void; connected: boolean; demoMode: boolean; enterDemo: () => void; openApi: (returnTo: Screen) => void }) {
  if (!connected && !demoMode) return <div className="product-page dashboard-page empty-dashboard">
    <PageTitle title="모의 운영을 시작할 준비가 됐어요" subtitle="전략을 만들고 예시 결과와 데모 상태 변화를 먼저 확인하세요" />
    <section className="onboarding-panel panel"><div className="onboarding-icon">BT</div><h2>안전한 순서로 시작해볼까요?</h2><p>전략 생성 → 예시 백테스트 → 모의 위험 설정 → 데모 운영 순서로 진행합니다.</p><ol><li><b>1</b><span><strong>전략 만들기</strong>코딩 없이 조건과 액션을 조립해요</span></li><li><b>2</b><span><strong>예시 결과 확인</strong>현재는 실제 시세 백테스트가 아닌 설계 화면이에요</span></li><li><b>3</b><span><strong>모의 운영</strong>실제 주문 없이 상태 변경과 안전 제어를 확인해요</span></li></ol><div className="onboarding-actions"><button type="button" className="btn primary" onClick={() => go("builder")}>첫 전략 만들기</button><button type="button" className="btn secondary" onClick={enterDemo}>예시 데이터 둘러보기</button><button type="button" className="text-link" onClick={() => openApi("dashboard")}>거래소 연결 준비 확인</button></div></section>
  </div>;
  return <div className="product-page dashboard-page institutional-dashboard">
    <PageTitle title="펀드 현황" subtitle="PAPER 펀드 · 실제 운용 판단에 사용할 수 없는 예시 데이터" action={<div className="inline-actions"><span className="asof-chip">샘플 기준 2026-07-25 11:32 UTC</span>{demoMode && <button type="button" className="btn secondary" onClick={() => openApi("dashboard")}>연동 준비도</button>}</div>} />
    <section className="data-provenance-strip" aria-label="모의 데이터 출처">
      <strong>PAPER · 의사결정 금지</strong>
      <dl><div><dt>출처</dt><dd>고정 샘플 스냅샷</dd></div><div><dt>계산</dt><dd>UI 검증용 모의 원장</dd></div><div><dt>대사</dt><dd>샘플 체결 11:30 UTC</dd></div></dl>
      <b>외부 주문 0건 · 실거래 전송 차단</b>
    </section>
    <section className="institutional-status-strip"><span><i /> 모의 환경 정상</span><p>샘플 지연 218ms</p><p>모의 위험검사 활성</p><p>최근 샘플 대사 11:30</p><b>실거래 게이트 잠금</b></section>
    <section className="institutional-kpis">
      <article><label>순자산가치 <em>PAPER</em></label><strong><CountUp value={48.23} digits={2} prefix="₩" suffix="억" /></strong><p className="positive">샘플 금일 +0.78%</p></article>
      <article><label>일일 손익 <em>PAPER</em></label><strong className="positive"><CountUp value={3742} prefix="+₩" suffix="만" /></strong><p>샘플 월 누계 +4.32%</p></article>
      <article><label>총 / 순 익스포저 <em>PAPER</em></label><strong><CountUp value={62.4} digits={1} suffix="%" /> <small>/ 18.7%</small></strong><p>모의 총 한도 80%</p></article>
      <article><label>사용 가능 위험자본 <em>PAPER</em></label><strong><CountUp value={14.38} digits={2} prefix="₩" suffix="억" /></strong><p>샘플 순자산가치의 29.8%</p></article>
      <article><label>현금성 자산 <em>PAPER</em></label><strong><CountUp value={12.46} digits={2} prefix="₩" suffix="억" /></strong><p>샘플 순자산가치의 25.8%</p></article>
      <article className="attention"><label>미해결 대사 <em>예시</em></label><strong>1건</strong><p>모의 SLA 18분 남음</p></article>
    </section>
    <section className="institutional-dashboard-grid">
      <article className="panel institutional-positions">
        <div className="panel-header"><div><h2>PAPER 펀드 보유 현황</h2><p>고정 샘플 원장에 있는 PAPER 보유분만 표시합니다</p></div><button type="button" className="table-action" aria-label="모의 주문 7건 보기" onClick={() => go("transactions")}>모의 주문 7건 보기</button></div>
        <div className="institutional-table-wrap"><table><thead><tr><th>상품</th><th>전략</th><th>포지션</th><th>평가금액</th><th>24시간 손익</th><th>총 비중</th><th>상태</th></tr></thead><tbody>{[
          ["BTC / KRW","시스템 캐리 v12","0.182 BTC","₩21.2억","+₩2,430만","31.2%","ACTIVE"],
          ["ETH / KRW","평균회귀 v7","1.93 ETH","₩15.4억","-₩810만","18.6%","ACTIVE"],
          ["SOL / KRW","모멘텀 바스켓 v4","12.5 SOL","₩6.43억","+₩680만","8.9%","REVIEW"],
          ["XRP / KRW","유동성 슬리브 v3","820 XRP","₩5.20억","+₩140만","3.7%","ACTIVE"],
        ].map((row) => <tr key={row[0]}>{row.map((cell,index) => <td data-label={["상품","전략","포지션","평가금액","24시간 손익","총 비중","상태"][index]} className={index === 4 ? (cell.startsWith("+") ? "positive" : "negative") : ""} key={cell}>{index === 0 ? <b>{cell}</b> : index === 6 ? <span className={`institutional-state ${cell.toLowerCase()}`}>{cell === "ACTIVE" ? "PAPER 운용" : "PAPER 검토"}</span> : cell}</td>)}</tr>)}</tbody></table></div>
      </article>
      <aside className="institutional-side-stack">
        <section className="panel approval-panel"><header><div><h2>모의 승인 대기열</h2><p>작성·승인 분리 통제 예시</p></div><span>대기 2건</span></header><button type="button" onClick={() => go("control")}><i>전략</i><div><strong>시스템 캐리 v12</strong><small>박지훈 제출 · 리스크팀 담당 · SLA 27분</small></div><em>검토</em></button><button type="button" onClick={() => go("control")}><i>운영</i><div><strong>ETH 평균회귀 v7</strong><small>김서윤 제출 · 운용통제 담당 · SLA 42분</small></div><em>검토</em></button><footer><button type="button" onClick={() => go("control")}>통제센터 열기 →</button></footer></section>
        <section className="panel reconciliation-panel"><header><div><h2>샘플 원장 대사</h2><p>모의 원장과 고정 샘플 체결 비교</p></div><b>예외 1건</b></header><dl><div><dt>모의 주문 일치</dt><dd>124 / 124</dd></div><div><dt>모의 체결 일치</dt><dd>121 / 122</dd></div><div><dt>샘플 잔고 점검</dt><dd>4 / 4</dd></div></dl><button type="button" onClick={() => go("control")}><span><i>예외</i>ETH 샘플 체결 시각 불일치</span><b>조사하기 →</b></button></section>
      </aside>
    </section>
    <section className="institutional-bottom-grid">
      <article className="panel risk-utilization"><div className="panel-header"><div><h2>리스크 한도 사용률</h2><p>승인 한도 대비 현재 사용량</p></div><button type="button" onClick={() => go("control")}>정책 BT-RISK-04</button></div>{[["총 익스포저","62.4%","80.0%",78],["단일 자산 집중도","31.2%","40.0%",78],["일일 손실","0.7%","3.0%",23],["거래소 집중도","58.0%","65.0%",89]].map((item) => <div className="risk-utilization-row" key={item[0]}><span>{item[0]}</span><b>{item[1]} <small>/ {item[2]}</small></b><i><b className={Number(item[3]) > 85 ? "warning" : ""} style={{width:`${item[3]}%`}} /></i></div>)}</article>
      <article className="panel institutional-activity"><div className="panel-header"><div><h2>통제 활동</h2><p>변경 불가능한 증적 미리보기</p></div><button type="button" onClick={() => go("notifications")}>전체 알림</button></div>{[
        ["11:31:44","위험검사","주문 의도가 사전 통제 12개를 모두 통과했습니다","OK"],
        ["11:28:09","승인","전략 v12가 독립 검토에 제출됐습니다","PENDING"],
        ["11:24:17","대사","ETH 체결 시각 예외가 생성됐습니다","REVIEW"],
        ["11:20:02","시스템","모의 비상중단 장치의 상태 신호를 확인했습니다","OK"],
      ].map((row) => <div key={row[0]}><time>{row[0]}</time><span>{row[1]}</span><p>{row[2]}</p><b className={row[3].toLowerCase()}>{row[3] === "OK" ? "정상" : row[3] === "PENDING" ? "대기" : "검토"}</b></div>)}</article>
    </section>
  </div>;
}
