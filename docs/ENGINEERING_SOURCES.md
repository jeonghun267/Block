# 개발 참고 저장소 적용 원칙

Notion에 정리한 네 가지 저장소는 코드를 무조건 복사하는 의존성이 아니라 아래 역할로 사용합니다.

| 참고 프로젝트 | BlockTrade 적용 방식 |
| --- | --- |
| awesome-design-md | `DESIGN.md` 기반 시각 기준과 금지 패턴 관리 |
| agent-skills | 반복 가능한 구현·검사·인계 절차 설계 |
| Strix | 승인된 Staging 보안 검증과 출시 차단 기준 |
| OfficeCLI | 향후 NAV·리스크·감사 보고서의 기관 문서 내보내기 |

외부 저장소의 코드·프롬프트·워크플로는 라이선스, 유지보수 상태, 공급망 위험과 최소권한을 검토한 뒤 고정 버전으로 도입합니다. 운영 비밀정보나 고객 데이터는 외부 도구에 전달하지 않습니다.

## 공식 설계 참고자료

- [NIST SP 800-53 Rev. 5 — 직무 분리·최소권한·감사](https://csrc.nist.gov/pubs/sp/800/53/r5/upd1/final)
- [NIST SP 800-63B-4 — 인증과 MFA](https://pages.nist.gov/800-63-4/sp800-63b.html)
- [NIST CSF 2.0 — 보안 거버넌스와 사고 대응](https://nvlpubs.nist.gov/nistpubs/CSWP/NIST.CSWP.29.pdf)
- [SEC Rule 15c3-5 — 주문 전 시장접근 위험통제](https://www.sec.gov/files/rules/final/2010/34-63241fr.pdf)
- [FINRA 15-09 — 알고리즘 거래 통제](https://www.finra.org/sites/default/files/notice_doc_file_ref/Notice_Regulatory_15-09.pdf)
- [OWASP Secrets Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html)
- [Upbit 분 캔들 조회 API](https://docs.upbit.com/kr/reference/list-candles-minutes)
- [Upbit Open API 요청 수 제한](https://docs.upbit.com/kr/reference/rate-limits)
- [Upbit 계좌 잔고 조회](https://global-docs.upbit.com/reference/get-balance)
- [Upbit 미체결 주문 조회](https://global-docs.upbit.com/reference/list-open-orders)
- [Upbit 종결 주문 조회](https://global-docs.upbit.com/th/reference/list-closed-orders)
- [KoFIU 고객확인 CDD·EDD 안내](https://www.kofiu.go.kr/kor/policy/amls05.do)
- [KoFIU 가상자산사업자 신고 매뉴얼](https://www.kofiu.go.kr/cmn/file/downloadBoard.do?fileNm=202472010340328g.pdf&fileOrdrNo=2&ordrNo=209&seCd=0007)
- [금융위원회 가상자산이용자보호법 안내](https://www.fsc.go.kr/no010101/82682)
- [국가법령정보센터 가상자산 이용자 보호 등에 관한 법률](https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=261099)
