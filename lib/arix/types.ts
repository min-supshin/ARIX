/**
 * ARIX (AI Readiness Index) — 공유 타입 정의
 *
 * 앞단(자가진단 설문) + 뒷단(현업 인터뷰 Pain Point 분석)을 결합해
 * 최종 진단 결론(성숙도·솔루션·투자 우선순위·로드맵)을 산출한다.
 */

/** 진단 5대 영역 */
export type AreaId = "leadership" | "tech" | "data" | "security" | "business"

export interface AreaMeta {
  id: AreaId
  no: string
  name: string
  short: string
  desc: string
}

/** 설문 응답값: 1~5 = Lv1~Lv5, 0 = 해당없음/모름, undefined = 미응답 */
export type AnswerValue = 0 | 1 | 2 | 3 | 4 | 5

export interface Question {
  id: string
  step: number
  area: AreaId
  category: string
  text: string
  /** Lv1~Lv5 수준 설명 (레벨 설명 보기) */
  levels?: [string, string, string, string, string]
}

export interface StepMeta {
  step: number
  title: string
  desc: string
}

export interface RespondentInfo {
  company: string
  name: string
  email: string
  industry: string
}

/** 자가진단 저장 상태 (localStorage) */
export interface AssessmentState {
  respondent: RespondentInfo
  answers: Record<string, AnswerValue>
  submittedAt?: string
}

export interface AreaScore {
  area: AreaId
  name: string
  score: number // 1.0 ~ 5.0 (응답 평균), 응답 없으면 0
  answered: number
  total: number
  comment: string
}

export type MaturityLevel = "Beginner" | "Rich Waiter" | "Agile Practitioner" | "Leader"

export interface AssessmentResult {
  areaScores: AreaScore[]
  /** 0~100 종합 지수 */
  index: number
  /** 전략수립·성과도출 축 (1~5) */
  strategyAxis: number
  /** 데이터·인프라구축 축 (1~5) */
  infraAxis: number
  maturity: MaturityLevel
  maturityDesc: string
  answeredCount: number
  totalCount: number
}

/** ─── 인터뷰 Pain Point 청취 ─── */

/** 인터뷰 개요 항목 — 부서별 인터뷰 등록 정보 */
export interface InterviewSessionMeta {
  id: string
  /** 인터뷰 대상 부서 */
  department: string
  /** 인터뷰 대상자 (예: "김OO 팀장, 박OO 과장") */
  interviewees: string
  /** 인터뷰 일시 (예: 2026-02-25 14:00) */
  date: string
  /** 인터뷰 방식 */
  method: "대면" | "화상" | "서면" | "전화"
  /** 붙여넣은 인터뷰 내용 (파일은 브라우저 저장이 불가하므로 텍스트만 보존) */
  text: string
  /** 업로드된 파일명 목록 (표시용) */
  fileNames: string[]
}

export interface PainPoint {
  id: string
  title: string
  detail: string
  /** 근거 발언 인용 (인터뷰 원문에서) */
  quote?: string
  severity: "상" | "중" | "하"
  /** 매칭된 솔루션 카탈로그 id 목록 */
  solutionIds: string[]
  /** 카탈로그 외 맞춤 제안 */
  customSolution?: string
  /** 기대 효과 */
  expectedEffect: string
  /** 업무 영향도 1~5 */
  impact: number
  /** 실행 용이성 1~5 (높을수록 빠르게 도입 가능) */
  feasibility: number
}

export interface ProcessAnalysis {
  name: string
  painPoints: PainPoint[]
}

export interface DepartmentAnalysis {
  name: string
  summary: string
  processes: ProcessAnalysis[]
  /** 인터뷰 대상자 (인터뷰 개요 정보) */
  interviewees?: string
  /** 인터뷰 일시 (인터뷰 개요 정보) */
  interviewDate?: string
  /** 인터뷰 방식 (인터뷰 개요 정보) */
  method?: string
}

export interface InterviewAnalysis {
  companyContext: string
  departments: DepartmentAnalysis[]
  /** 부서 공통(전사) 이슈 */
  crossCutting: string[]
  analyzedAt: string
  source: "llm" | "sample"
  sourceFiles: string[]
}

/** ─── 최종 통합 결론 ─── */

export interface InvestmentPriority {
  rank: number
  name: string
  phase: 1 | 2 | 3
  relatedPainPoints: string[]
  rationale: string
  expectedEffect: string
  impact: number
  feasibility: number
}

export interface RoadmapPhase {
  phase: number
  title: string
  period: string
  goals: string[]
}

export interface FinalReport {
  executiveSummary: {
    overview: string
    result: string
    painPoints: string
    recommendation: string
  }
  investmentPriorities: InvestmentPriority[]
  roadmap: RoadmapPhase[]
  generatedAt: string
  source: "llm" | "rule"
}
