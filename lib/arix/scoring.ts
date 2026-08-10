/**
 * ARIX 점수 산정 로직
 *
 * - 영역별 점수: 응답(1~5) 평균, '해당없음/모름(0)'과 미응답은 제외
 * - 종합 지수: 5개 영역 평균을 0~100으로 환산
 * - 성숙도 매트릭스: 전략수립·성과도출 축 × 데이터·인프라구축 축
 *   → Beginner / Rich Waiter / Agile Practitioner / Leader
 */
import type { AnswerValue, AreaId, AreaScore, AssessmentResult, MaturityLevel } from "./types"
import { AREAS, QUESTIONS } from "./questions"

const AREA_COMMENTS: Record<AreaId, [string, string, string, string, string]> = {
  leadership: [
    "AI 전략·전담 조직이 부재하여 전사 방향 정렬이 시급합니다.",
    "전사 전략보다는 개별 부서 단위로 AI 도입이 진행되고 있어 우선순위 정렬이 필요합니다. AX를 리딩할 조직과 권한, 역할 정의·교육 체계 마련이 필요합니다.",
    "전담 체계가 형성 중입니다. KPI 기반 성과 관리와 부서별 챔피언 체계로 실행력을 높일 단계입니다.",
    "리더십 체계가 전사에 정착되어 있습니다. 성과 검증·확산 사이클을 고도화하세요.",
    "AI 거버넌스가 지속 개선 단계에 있으며 전사 AX를 선도하고 있습니다.",
  ],
  tech: [
    "AI 인프라가 없어 외부 서비스 의존이 불가피한 상태입니다. 클라우드·SaaS 기반 경량 환경부터 시작하세요.",
    "별도 AI 인프라 없이 기존 시스템 또는 외부 서비스에 의존하는 구조입니다. 초기에는 클라우드·SaaS 기반 경량 환경 구축이 현실적으로 적합합니다.",
    "부분적 인프라가 구축되어 있습니다. 데이터 파이프라인·API 연동 구조 표준화가 다음 과제입니다.",
    "전사 AI 인프라가 안정적으로 운영되고 있습니다. Multi-Agent·연동 고도화를 추진하세요.",
    "지능형 인프라가 구축되어 있으며 지속 최적화되고 있습니다.",
  ],
  data: [
    "데이터가 개인·부서 파일로 흩어져 있어 활용이 어렵습니다. 핵심 데이터 식별부터 시작하세요.",
    "데이터가 부서별로 분산 관리되고 있어 활용 시 수작업 의존도가 높습니다. 핵심 데이터 중심으로 표준화 및 관리 기준부터 단계적으로 정립이 필요합니다.",
    "일부 데이터 통합이 진행되었습니다. 주제별 데이터 마트 구축과 리포트 자동화가 다음 단계입니다.",
    "통합 데이터 기반이 정착되어 있습니다. RAG·AI 분석 연계로 활용도를 높이세요.",
    "데이터가 전사 자산으로 관리되며 AI와 유기적으로 결합되어 있습니다.",
  ],
  security: [
    "AI 활용 관련 보안·윤리 기준이 마련되어 있지 않은 초기 단계입니다. 과도한 체계 구축보다 최소한의 가이드라인(데이터 사용, 외부 API 활용 기준)부터 수립하세요.",
    "보안 필요성은 인식하고 있으나 체계가 미흡합니다. AI 사용 정책(AUP)과 데이터 사용 기준 수립이 필요합니다.",
    "기본 가이드라인이 운영 중입니다. 접근통제·로그 관리 등 기술적 통제 장치를 보강하세요.",
    "AI 보안·컴플라이언스 체계가 전사에 적용되고 있습니다. 모니터링 자동화를 고도화하세요.",
    "실시간 리스크 관리와 지속 개선 체계(PDCA)가 정착되어 있습니다.",
  ],
  business: [
    "AI의 업무 적용 사례가 아직 없습니다. 단기 성과가 가능한 반복 업무부터 PoC를 시작하세요.",
    "일부 현업팀에서 AI 활용이 이루어지고 있으나 조직 전반 확산은 제한적입니다. 단기 성과가 가능한 영역 중심으로 PoC를 확대하고 성공 사례 기반 확산 전략 수립이 필요합니다.",
    "복수 부서에서 AI 활용 성과가 확인됩니다. Use Case 표준화·재사용 체계로 확산 속도를 높이세요.",
    "AI가 전사 업무에 폭넓게 적용되어 있습니다. Value Chain 전반의 지능화로 확장하세요.",
    "AI가 비즈니스 가치 창출의 핵심 동력으로 작동하고 있습니다.",
  ],
}

function commentFor(area: AreaId, score: number): string {
  const idx = score <= 0 ? 0 : Math.min(4, Math.max(0, Math.round(score) - 1))
  return AREA_COMMENTS[area][idx]
}

export const MATURITY_DESC: Record<MaturityLevel, string> = {
  Beginner:
    "AX 도입 준비가 초기 단계입니다. Enterprise AI 도입과 데이터 기반 구축 등 기초 체계 마련이 우선입니다.",
  "Rich Waiter":
    "데이터·인프라 기반은 갖추어져 있으나 전략과 활용이 이를 따라가지 못하고 있습니다. 활용 전략 수립과 현업 확산이 필요합니다.",
  "Agile Practitioner":
    "전략과 현업 활용 의지는 앞서 있으나 데이터·인프라 기반이 부족합니다. 데이터 허브·플랫폼 구축으로 기반을 보강해야 합니다.",
  Leader:
    "전략과 인프라가 균형 있게 성숙한 선도 단계입니다. Value Chain 전반의 지능화·최적화로 확장할 수 있습니다.",
}

export function computeResult(answers: Record<string, AnswerValue>): AssessmentResult {
  const areaScores: AreaScore[] = AREAS.map((meta) => {
    const qs = QUESTIONS.filter((q) => q.area === meta.id)
    const vals: number[] = qs
      .map((q) => answers[q.id])
      .filter((v): v is AnswerValue => typeof v === "number" && v >= 1)
    const score = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 0
    return {
      area: meta.id,
      name: meta.name,
      score: Math.round(score * 10) / 10,
      answered: vals.length,
      total: qs.length,
      comment: commentFor(meta.id, score),
    }
  })

  const scored = areaScores.filter((a) => a.answered > 0)
  const avg = scored.length ? scored.reduce((a, b) => a + b.score, 0) / scored.length : 0
  const index = Math.round(((avg - 1) / 4) * 100)

  const pick = (ids: AreaId[]) => {
    const list = areaScores.filter((a) => ids.includes(a.area) && a.answered > 0)
    return list.length ? list.reduce((a, b) => a + b.score, 0) / list.length : 0
  }
  const strategyAxis = Math.round(pick(["leadership", "business"]) * 10) / 10
  const infraAxis = Math.round(pick(["tech", "data", "security"]) * 10) / 10

  const TH = 3.0
  let maturity: MaturityLevel
  if (strategyAxis >= TH && infraAxis >= TH) maturity = "Leader"
  else if (strategyAxis >= TH) maturity = "Agile Practitioner"
  else if (infraAxis >= TH) maturity = "Rich Waiter"
  else maturity = "Beginner"

  const answeredCount = Object.values(answers).filter((v) => typeof v === "number").length

  return {
    areaScores,
    index: Math.max(0, index),
    strategyAxis,
    infraAxis,
    maturity,
    maturityDesc: MATURITY_DESC[maturity],
    answeredCount,
    totalCount: QUESTIONS.length,
  }
}
