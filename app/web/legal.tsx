import { useEffect } from "react";
import { createPortal } from "react-dom";
import { LEGAL_DOCUMENTS, LEGAL_STATUS, findLegalDocument } from "../shared/legal";
import { Icon } from "../shared/icons";

// 약관·정책 문서를 읽는 창. 가입 화면의 전환 애니메이션 안에 갇히지 않도록 body 바로 아래에 그린다.
// 가입 화면의 "보기", 공개 화면 바닥글, 고객지원에서 같이 쓴다.
export function LegalDialog({ documentId, select, close }: { documentId: string; select: (id: string) => void; close: () => void }) {
  const current = findLegalDocument(documentId) ?? LEGAL_DOCUMENTS[0];
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") close(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [close]);
  return createPortal(<div className="legal-backdrop" role="presentation" onClick={(event) => { if (event.target === event.currentTarget) close(); }}>
    <section className="legal-dialog" role="dialog" aria-modal="true" aria-label={`${current.title} 상세`}>
      <header>
        <div><small>{LEGAL_STATUS}</small><h2>{current.title}</h2><p>{current.summary}</p></div>
        <button type="button" className="legal-close" aria-label="약관 창 닫기" onClick={close}><Icon name="x" size={18} /></button>
      </header>
      <nav aria-label="약관·정책 문서 선택">{LEGAL_DOCUMENTS.map((item) => <button type="button" key={item.id} className={item.id === current.id ? "active" : ""} aria-pressed={item.id === current.id} onClick={() => select(item.id)}>{item.title}</button>)}</nav>
      <div className="legal-body">{current.sections.map((section) => <section key={section.heading}><h3>{section.heading}</h3>{section.body.map((line) => <p key={line}>{line}</p>)}</section>)}</div>
      <footer><button type="button" className="btn primary" onClick={close}>확인</button></footer>
    </section>
  </div>, document.body);
}
