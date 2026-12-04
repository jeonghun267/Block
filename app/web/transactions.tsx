import { useState } from "react";
import { TRANSACTIONS } from "./data";
import { type Screen } from "./types";
import { PageTitle } from "./ui";

export function TransactionHistory({ go, notify }: { go: (screen: Screen) => void; notify: (message: string) => void }) {
  const [side, setSide] = useState("전체");
  const [range, setRange] = useState("30일");
  const [query, setQuery] = useState("");
  const visible = TRANSACTIONS.filter((item) => (side === "전체" || item.side === side) && `${item.asset} ${item.strategy} ${item.id}`.toLowerCase().includes(query.trim().toLowerCase()));
  const exportCsv = () => {
    const header = ["거래 ID","일시","구분","자산","전략","수량","체결금액","손익","상태"];
    const rows = visible.map((item) => [item.id,item.date,item.side,item.asset,item.strategy,item.amount,item.price,item.pnl,item.status]);
    const csv = [header, ...rows].map((row) => row.map((cell) => `"${cell.replaceAll('"','""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([`\uFEFF${csv}`], { type:"text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url; link.download = "blocktrade-transactions.csv"; link.click();
    URL.revokeObjectURL(url);
    notify(`${visible.length}건을 CSV로 내보냈습니다`);
  };
  return <div className="product-page transactions-page"><PageTitle title="체결 내역" subtitle="주문 결과와 실현 손익을 거래 단위로 확인하세요" action={<div className="inline-actions"><button type="button" className="btn secondary" onClick={() => go("dashboard")}>← 대시보드</button><button type="button" className="btn primary" onClick={exportCsv}>CSV 내보내기</button></div>} /><section className="summary-grid transaction-summary"><article className="summary-card"><label>선택 기간</label><strong>{range}</strong><p>총 {visible.length}건</p></article><article className="summary-card"><label>매수</label><strong>3건</strong><p>₩828,350</p></article><article className="summary-card"><label>매도</label><strong>3건</strong><p>₩1,322,100</p></article><article className="summary-card"><label>실현 손익</label><strong className="positive">+₩67,400</strong><p>수수료 반영 전</p></article></section><div className="table-filters panel"><div>{["전체","매수","매도"].map((item) => <button type="button" className={side === item ? "active" : ""} key={item} onClick={() => setSide(item)}>{item}</button>)}</div><label>조회 기간<select value={range} onChange={(event) => setRange(event.target.value)}><option>7일</option><option>30일</option><option>90일</option></select></label><input aria-label="체결 내역 검색" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="코인·전략·거래 ID 검색" /></div><section className="panel transaction-table-wrap"><table className="transaction-table"><thead><tr><th>일시 / ID</th><th>구분</th><th>자산</th><th>전략</th><th>수량</th><th>체결 금액</th><th>실현 손익</th><th>상태</th></tr></thead><tbody>{visible.map((item) => <tr key={item.id}><td><strong>{item.date}</strong><small>{item.id}</small></td><td><span className={`side-badge ${item.side === "매수" ? "buy" : "sell"}`}>{item.side}</span></td><td><b>{item.asset}</b></td><td>{item.strategy}</td><td>{item.amount}</td><td>{item.price}</td><td className={item.pnl.startsWith("+") ? "positive" : item.pnl.startsWith("-") ? "negative" : ""}>{item.pnl}</td><td><span className="status-badge">{item.status}</span></td></tr>)}</tbody></table>{visible.length === 0 && <div className="empty-table">검색 조건에 맞는 체결 내역이 없습니다.</div>}</section></div>;
}
