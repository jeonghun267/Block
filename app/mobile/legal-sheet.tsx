"use client";

import { createPortal } from "react-dom";
import { LEGAL_DOCUMENTS, LEGAL_STATUS, findLegalDocument } from "../shared/legal";
import { Icon } from "../shared/icons";
import styles from "./legal-sheet.module.css";

// 아래에서 올라오는 약관·정책 문서 시트. 가입의 약관 단계와 설정 탭에서 같이 쓴다.
// 화면 전환 애니메이션 안에 갇히면 하단 탭에 가려지므로 body 바로 아래에 그린다.
// documentId 가 "list" 이면 문서 목록을, 문서 id 이면 그 문서를 보여 준다.
export function LegalSheet({ documentId, select, close }: { documentId: string; select: (id: string) => void; close: () => void }) {
  const current = findLegalDocument(documentId);
  return createPortal(<div className={styles.backdrop} role="presentation" onClick={(event) => { if (event.target === event.currentTarget) close(); }}>
    <section className={styles.sheet} role="dialog" aria-modal="true" aria-label={current ? `${current.title} 상세` : "약관·정책"}>
      <i className={styles.grabber} aria-hidden="true" />
      <header>
        {current && <button type="button" className={styles.iconButton} aria-label="문서 목록으로" onClick={() => select("list")}><Icon name="chevronLeft" size={20} /></button>}
        <div><small>{LEGAL_STATUS}</small><h2>{current ? current.title : "약관·정책"}</h2></div>
        <button type="button" className={styles.iconButton} aria-label="약관 창 닫기" onClick={close}><Icon name="x" size={20} /></button>
      </header>
      {current
        ? <div className={styles.body}><p className={styles.summary}>{current.summary}</p>{current.sections.map((section) => <section key={section.heading}><h3>{section.heading}</h3>{section.body.map((line) => <p key={line}>{line}</p>)}</section>)}</div>
        : <div className={styles.list}>{LEGAL_DOCUMENTS.map((item) => <button type="button" key={item.id} onClick={() => select(item.id)}><span><strong>{item.title}</strong><small>{item.summary}</small></span><Icon name="chevronRight" size={18} /></button>)}</div>}
      <button type="button" className={styles.confirm} onClick={close}>확인</button>
    </section>
  </div>, document.body);
}
