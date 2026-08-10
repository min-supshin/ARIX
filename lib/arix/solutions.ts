/**
 * ARIX 솔루션 카탈로그
 *
 * 인터뷰에서 도출된 Pain Point에 매칭할 수 있는 표준 솔루션 목록.
 * (ARIX 결과보고서의 Phase 1~3 솔루션 체계 기반)
 */

export interface Solution {
  id: string
  name: string
  category: "기반 구축" | "업무 자동화 Agent" | "데이터 플랫폼" | "분석·의사결정" | "리스크 관리"
  phase: 1 | 2 | 3
  desc: string
  effect: string
  departments: string[]
}

export const SOLUTIONS: Solution[] = [
  {
    id: "enterprise-ai",
    name: "Enterprise AI 플랫폼 (사내 챗 · Multi-LLM)",
    category: "기반 구축",
    phase: 1,
    desc: "회사에 적합한 LLM을 선정하고 전 임직원이 안전하게 사용할 수 있는 사내 챗 서비스와 Multi-LLM 통합 플랫폼을 구축. 보안 통제·사용량 모니터링 포함.",
    effect: "보안 리스크 없는 AI 활용 기반 확보, 전사 AI 활용도 측정 가능",
    departments: ["전사"],
  },
  {
    id: "data-hub",
    name: "데이터 허브 · 데이터 마트 구축",
    category: "기반 구축",
    phase: 1,
    desc: "ERP·SCM·이메일·엑셀 등에 분산된 데이터를 추출·정제하여 주제별 데이터 마트로 통합. Daily/Weekly 리포트 자동 생성.",
    effect: "엑셀 수기 가공 제거, 실시간 현황 파악, AI 활용을 위한 데이터 기반 확보",
    departments: ["전사", "경영관리"],
  },
  {
    id: "ai-governance",
    name: "AI 거버넌스 · 정책 체계 수립 (AX PMO)",
    category: "기반 구축",
    phase: 1,
    desc: "AI 사용 정책(AUP)·데이터 사용 기준·승인 워크플로우·모니터링 체계를 수립하고 AX PMO가 전사 전환을 통합 관리.",
    effect: "통제 가능한 AI 확산, 규제 대응력 확보, 지속 가능한 전환 체계",
    departments: ["전사", "경영지원"],
  },
  {
    id: "doc-gen-agent",
    name: "서류 자동 생성 Agent (Invoice·출하증 등)",
    category: "업무 자동화 Agent",
    phase: 2,
    desc: "내부 데이터 허브와 외부 API를 활용해 Invoice·출하증·B/L 등 반복 서류를 사용자 요청에 따라 자동 생성.",
    effect: "수작업 제거, 휴먼 에러(오타·누락) 차단, 업무 시간 단축",
    departments: ["영업관리", "SCM"],
  },
  {
    id: "po-recon-agent",
    name: "PO 대사 관리 Agent",
    category: "업무 자동화 Agent",
    phase: 2,
    desc: "고객사별 상이한 이메일·첨부파일 형식의 PO를 AI가 가공·정형화하고 대사 로직으로 실시간 관리.",
    effect: "PO 정리 시간 제거, 완전성 검증 자동화, 고객사 관리 용이",
    departments: ["영업관리"],
  },
  {
    id: "doc-extract",
    name: "외부 서류 AI 분류·데이터 추출 (OCR·IDP)",
    category: "업무 자동화 Agent",
    phase: 2,
    desc: "수출신고필증·B/L·선적서류 등 외부 문서를 AI가 자동 분류하고 핵심 필드를 추출하여 시스템에 입력.",
    effect: "수기 입력 제거, 외부 데이터 체계적 관리, ERP 자동 입력",
    departments: ["영업관리", "SCM", "회계"],
  },
  {
    id: "logistics-auto",
    name: "물류 문서 End-to-End 자동화 (B/L 생성 등)",
    category: "업무 자동화 Agent",
    phase: 2,
    desc: "메일 파싱·API 연동 공통 모듈 기반으로 B/L 생성 등 반복 물류 업무를 사람 개입 없이 처리. 검증된 사례의 템플릿화·확산 포함.",
    effect: "연 640건 기준 213시간 → 5시간 수준 단축 사례, 리드타임 대폭 절감",
    departments: ["SCM"],
  },
  {
    id: "forecast-platform",
    name: "Forecast 관리 대시보드 · 통합 데이터 플랫폼",
    category: "데이터 플랫폼",
    phase: 2,
    desc: "생산·영업 Forecast를 관련 부서가 모두 참여하는 플랫폼으로 관리. 정보 변동 실시간 반영, manual 작업 제거.",
    effect: "부서 간 유기적 협업, 수작업 반영 제거, 계획 정확도 향상",
    departments: ["영업관리", "SCM", "생산"],
  },
  {
    id: "report-agent",
    name: "데이터 분석 · 보고서 작성 Agent",
    category: "분석·의사결정",
    phase: 2,
    desc: "과거 데이터를 DB화하여 분석 가능한 데이터를 확보하고, AI가 수주·출하·백로그 등을 분석해 인사이트 제공 및 정기보고서 자동 발행.",
    effect: "경험 의존 의사결정 → 데이터 기반 의사결정 전환, 보고서 작성 시간 제거",
    departments: ["영업관리", "경영관리"],
  },
  {
    id: "contract-ai",
    name: "계약서 검토 AI · 계약 이행 스케줄러",
    category: "리스크 관리",
    phase: 2,
    desc: "계약서 업로드 시 AI가 필요 정보·주의사항·독소조항을 추출해 정리하고, 권리·의무를 기간별로 스케줄링하여 리마인드.",
    effect: "계약 리스크 사전 차단, 검토 시간 단축, 이행 누락 방지",
    departments: ["법무"],
  },
  {
    id: "email-monitor",
    name: "외부 이메일 모니터링 시스템",
    category: "리스크 관리",
    phase: 2,
    desc: "외부 전송 이메일에 대한 검증 로직을 구축하고 AI로 검증 시간을 단축, 분석 리포트 자동 생성.",
    effect: "기밀 유출·소송 리스크 사전 차단",
    departments: ["법무", "보안"],
  },
  {
    id: "voucher-agent",
    name: "전표 생성·검증·승인 자동화 Agent",
    category: "업무 자동화 Agent",
    phase: 2,
    desc: "증빙 업로드 시 전표를 자동 생성하고, 규정·승인 규칙 검증 → 리스크 분석 → 승인 실행까지 Multi-Agent가 협업 처리.",
    effect: "반복 작업 제거, 전표 승인 시간 감축, 일관된 품질 유지",
    departments: ["회계"],
  },
  {
    id: "lease-ai",
    name: "Lease AI (리스 회계처리 자동화)",
    category: "업무 자동화 Agent",
    phase: 2,
    desc: "임대차 계약서를 AI가 자동 분석해 기초 정보를 정리하고 시점별 금액·증감표·분개를 자동 생성.",
    effect: "복잡한 리스 회계처리 효율화, 결산 시간 단축",
    departments: ["회계"],
  },
  {
    id: "hr-screening",
    name: "채용 스크리닝 · HR 문서 AI",
    category: "업무 자동화 Agent",
    phase: 2,
    desc: "이력서 자동 스크리닝, 자기소개서 요약 등 인사 행정 업무에 AI 적용.",
    effect: "채용 리드타임 단축, 검토 품질 표준화",
    departments: ["인사"],
  },
  {
    id: "quality-vision",
    name: "AI 비전검사 · 불량 분류",
    category: "분석·의사결정",
    phase: 3,
    desc: "컴퓨터 비전 기반 불량 분류 모델로 미세 결함을 자동 식별·분류하고, 분석 결과를 공정 운영 시스템에 반영하는 Closed-loop 구축.",
    effect: "검사 정확도·속도 향상, 검사 인력 부담 감축",
    departments: ["품질", "생산"],
  },
  {
    id: "predictive-scm",
    name: "수요예측 · 공급망 최적화 AI",
    category: "분석·의사결정",
    phase: 3,
    desc: "수요 전망 데이터를 활용한 설계·생산 스케줄 전략 수립, 공급사 리스크 Scoring, 전 Supply Chain 계획 통합 최적화.",
    effect: "재고·납기 최적화, 의사결정 고도화",
    departments: ["SCM", "생산", "구매"],
  },
  {
    id: "agentic-ai",
    name: "Agentic AI 기반 지능형 자동화 (LAM)",
    category: "분석·의사결정",
    phase: 3,
    desc: "높은 자율성을 가진 AI 에이전트를 도입해 'AI 추천 + 관리자 승인' 구조를 표준화하고 주요 의사결정 프로세스를 지능화.",
    effect: "완전한 지능형 자동화, 전사 Value Chain AI 적용",
    departments: ["전사"],
  },
]

export function solutionById(id: string): Solution | undefined {
  return SOLUTIONS.find((s) => s.id === id)
}

/** LLM 프롬프트에 넣을 카탈로그 요약 */
export function catalogForPrompt(): string {
  return SOLUTIONS.map((s) => `- ${s.id}: ${s.name} [Phase ${s.phase} · ${s.category}] — ${s.desc}`).join("\n")
}
