/**
 * ARIX — 최종 통합 결론 생성 API
 *
 * 앞단(자가진단 점수)과 뒷단(인터뷰 Pain Point 분석)을 결합해
 * Executive Summary · 투자 우선순위 · 로드맵을 생성한다.
 * ANTHROPIC_API_KEY가 없으면 규칙 기반으로 생성한다 (데모 가능).
 */
import Anthropic from "@anthropic-ai/sdk"
import { solutionById } from "@/lib/arix/solutions"
import type {
  AssessmentResult,
  FinalReport,
  InterviewAnalysis,
  InvestmentPriority,
  PainPoint,
  RespondentInfo,
  RoadmapPhase,
} from "@/lib/arix/types"

export const runtime = "nodejs"
export const maxDuration = 120

const MODEL = process.env.ANTHROPIC_MODEL || "claude-opus-5"

interface ReportRequest {
  respondent: RespondentInfo
  result: AssessmentResult
  interview: InterviewAnalysis | null
}

function allPainPoints(interview: InterviewAnalysis | null): { dept: string; proc: string; pp: PainPoint }[] {
  if (!interview) return []
  const out: { dept: string; proc: string; pp: PainPoint }[] = []
  for (const d of interview.departments)
    for (const p of d.processes)
      for (const pp of p.painPoints) out.push({ dept: d.name, proc: p.name, pp })
  return out
}

/** 규칙 기반: Pain Point의 impact×feasibility로 솔루션 우선순위 집계 */
function rulePriorities(result: AssessmentResult, interview: InterviewAnalysis | null): InvestmentPriority[] {
  const pps = allPainPoints(interview)
  const bySolution = new Map<string, { score: number; impact: number; feasibility: number; pains: string[]; count: number }>()

  for (const { dept, pp } of pps) {
    const score = pp.impact * 2 + pp.feasibility + (pp.severity === "상" ? 3 : pp.severity === "중" ? 1 : 0)
    for (const sid of pp.solutionIds) {
      const cur = bySolution.get(sid) ?? { score: 0, impact: 0, feasibility: 0, pains: [], count: 0 }
      cur.score += score
      cur.impact += pp.impact
      cur.feasibility += pp.feasibility
      cur.count += 1
      cur.pains.push(`[${dept}] ${pp.title}`)
      bySolution.set(sid, cur)
    }
  }

  // 진단 점수가 낮은 기반 영역은 Phase 1 솔루션을 상위로 보정
  const infraWeak = result.infraAxis > 0 && result.infraAxis < 3
  const priorities: InvestmentPriority[] = []
  for (const [sid, agg] of bySolution) {
    const sol = solutionById(sid)
    if (!sol) continue
    const baseBoost = sol.phase === 1 && infraWeak ? 6 : 0
    priorities.push({
      rank: 0,
      name: sol.name,
      phase: sol.phase,
      relatedPainPoints: agg.pains.slice(0, 5),
      rationale:
        sol.phase === 1
          ? "AI 활용의 전제가 되는 기반 과제로, 진단 결과 기반 영역 보강이 필요해 우선 추진 대상입니다."
          : `현업 Pain Point ${agg.count}건과 직결되며 영향도·실행 용이성이 높아 조기 성과가 기대됩니다.`,
      expectedEffect: sol.effect,
      impact: Math.round((agg.impact / agg.count) * 10) / 10,
      feasibility: Math.round((agg.feasibility / agg.count) * 10) / 10,
      // 내부 정렬용 점수를 rank 필드에 임시 보관
      ...({ _score: agg.score + baseBoost } as object),
    } as InvestmentPriority)
  }

  // 인터뷰가 없거나 매칭이 적으면 기반 과제를 기본 추가
  if (!priorities.some((p) => p.phase === 1)) {
    for (const sid of ["enterprise-ai", "data-hub", "ai-governance"]) {
      const sol = solutionById(sid)!
      priorities.push({
        rank: 0,
        name: sol.name,
        phase: 1,
        relatedPainPoints: [],
        rationale: "진단 결과 AI 활용 기반(인프라·데이터·거버넌스)이 초기 단계로, 모든 후속 과제의 전제가 되는 필수 기반 과제입니다.",
        expectedEffect: sol.effect,
        impact: 5,
        feasibility: 3,
        ...({ _score: 20 } as object),
      } as InvestmentPriority)
    }
  }

  priorities.sort((a, b) => ((b as unknown as { _score: number })._score ?? 0) - ((a as unknown as { _score: number })._score ?? 0))
  return priorities.slice(0, 8).map((p, i) => {
    const { _score, ...rest } = p as InvestmentPriority & { _score?: number }
    return { ...rest, rank: i + 1 }
  })
}

function ruleRoadmap(priorities: InvestmentPriority[]): RoadmapPhase[] {
  const names = (phase: number) => priorities.filter((p) => p.phase === phase).map((p) => p.name)
  return [
    {
      phase: 1,
      title: "Enterprise AI 도입 및 데이터 허브 구축",
      period: "0~6개월",
      goals: [
        ...new Set([
          ...names(1),
          "LLM 리소스 선정 및 사내 기본 챗 구축",
          "핵심 데이터 도메인 선정 → 데이터 마트 구축",
          "AI 거버넌스·보안 가이드라인 수립 (AX PMO)",
        ]),
      ].slice(0, 5),
    },
    {
      phase: 2,
      title: "부서별 특화 AI/Digital 솔루션 구축",
      period: "6~18개월",
      goals: [
        ...new Set([
          ...names(2),
          "부서별 Pain Point 기반 Agent 파일럿 및 KPI 성과 검증",
          "데이터 마트 연동(RAG)·업무 시스템(ERP 등) 내재적 결합",
        ]),
      ].slice(0, 6),
    },
    {
      phase: 3,
      title: "기업 Value Chain 전반 AI 적용",
      period: "18개월~",
      goals: [
        ...new Set([
          ...names(3),
          "Agentic AI 기반 지능형 자동화 ('AI 추천 + 관리자 승인' 표준화)",
          "전 Supply Chain 계획 통합 최적화 및 중장기 전략 의사결정 지원",
        ]),
      ].slice(0, 5),
    },
  ]
}

function ruleReport(body: ReportRequest): FinalReport {
  const { respondent, result, interview } = body
  const company = respondent.company || "귀사"
  const pps = allPainPoints(interview)
  const topPains = pps
    .filter(({ pp }) => pp.severity === "상")
    .slice(0, 3)
    .map(({ dept, pp }) => `${dept}의 '${pp.title}'`)
  const weakAreas = result.areaScores.filter((a) => a.answered > 0 && a.score < 2.5).map((a) => a.name)
  const strongAreas = result.areaScores.filter((a) => a.answered > 0 && a.score >= 3).map((a) => a.name)

  const priorities = rulePriorities(result, interview)

  return {
    executiveSummary: {
      overview: `본 진단은 ARIX(AI Readiness Index)를 기반으로 ${company}의 AX 준비 정도를 종합 평가하였습니다. 전사 AI 준비 수준(자가진단 ${result.answeredCount}개 문항)과 현업 부서 인터뷰(${interview ? interview.departments.length + "개 부서" : "미수행"})를 결합하여 분석하였습니다.`,
      result: `${company}의 전반적인 AX 도입 준비 수준은 '${result.maturity}' 단계로 판단됩니다 (종합 지수 ${result.index}/100, 전략 축 ${result.strategyAxis}/5.0, 인프라 축 ${result.infraAxis}/5.0). ${weakAreas.length ? weakAreas.join(", ") + " 영역의 보강이 우선 필요합니다." : ""} ${strongAreas.length ? strongAreas.join(", ") + " 영역은 상대적으로 준비도가 높아 확산의 발판이 될 수 있습니다." : ""}`,
      painPoints: interview
        ? `현업 인터뷰 결과 총 ${pps.length}건의 Pain Point가 도출되었습니다. ${topPains.length ? "특히 " + topPains.join(", ") + " 등이 시급한 개선 과제로 확인되었습니다." : ""} ${interview.crossCutting[0] ?? ""}`
        : "현업 인터뷰가 아직 수행되지 않았습니다. 인터뷰 분석을 수행하면 부서별 Pain Point 기반의 정밀한 우선순위를 제시할 수 있습니다.",
      recommendation: `단기적으로는 Enterprise AI 도입 및 데이터 마트 구축으로 AX 기초 체계 마련이 필요하며, 중기적으로는 부서별 핵심 Pain Point를 중심으로 AI 자동화·지능화를 추진해야 합니다. 단편적인 AI 도입이 아닌 Enterprise AI 중심의 체계적 접근을 통해 업무 생산성 향상, 의사결정 고도화, 기업 가치 제고가 기대됩니다.`,
    },
    investmentPriorities: priorities,
    roadmap: ruleRoadmap(priorities),
    generatedAt: new Date().toISOString(),
    source: "rule",
  }
}

const REPORT_FORMAT = {
  type: "json_schema" as const,
  schema: {
    type: "object",
    properties: {
      executiveSummary: {
        type: "object",
        properties: {
          overview: { type: "string", description: "1. 진단 개요 — 2~3문장" },
          result: { type: "string", description: "2. 진단 결과 — 성숙도 단계와 영역별 강약점, 3~4문장" },
          painPoints: { type: "string", description: "3. 현업의 주요 Pain Point 요약 — 3~4문장" },
          recommendation: { type: "string", description: "4. 핵심 제언 — 로드맵 방향성 포함 3~4문장" },
        },
        required: ["overview", "result", "painPoints", "recommendation"],
        additionalProperties: false,
      },
      investmentPriorities: {
        type: "array",
        description: "투자 우선순위 상위 5~8개 (rank 오름차순)",
        items: {
          type: "object",
          properties: {
            rank: { type: "integer" },
            name: { type: "string", description: "투자 과제명" },
            phase: { type: "integer", enum: [1, 2, 3], description: "로드맵 단계" },
            relatedPainPoints: { type: "array", items: { type: "string" }, description: "'[부서] Pain Point 제목' 형식" },
            rationale: { type: "string", description: "우선순위 선정 근거 1~2문장 (진단 점수·Pain Point 연계)" },
            expectedEffect: { type: "string", description: "기대 효과 1문장" },
            impact: { type: "number", description: "업무 영향도 1~5" },
            feasibility: { type: "number", description: "실행 용이성 1~5" },
          },
          required: ["rank", "name", "phase", "relatedPainPoints", "rationale", "expectedEffect", "impact", "feasibility"],
          additionalProperties: false,
        },
      },
      roadmap: {
        type: "array",
        description: "Phase 1~3 로드맵",
        items: {
          type: "object",
          properties: {
            phase: { type: "integer" },
            title: { type: "string" },
            period: { type: "string", description: "예: 0~6개월" },
            goals: { type: "array", items: { type: "string" }, description: "핵심 과제 3~5개" },
          },
          required: ["phase", "title", "period", "goals"],
          additionalProperties: false,
        },
      },
    },
    required: ["executiveSummary", "investmentPriorities", "roadmap"],
    additionalProperties: false,
  },
}

export async function POST(req: Request) {
  let body: ReportRequest
  try {
    body = (await req.json()) as ReportRequest
    if (!body?.result?.areaScores) throw new Error("진단 결과가 없습니다.")
  } catch (e) {
    return Response.json({ error: "bad_request", message: e instanceof Error ? e.message : "잘못된 요청입니다." }, { status: 400 })
  }

  // API 키가 없으면 규칙 기반 생성 (데모에서도 전체 흐름 동작)
  if (!process.env.ANTHROPIC_API_KEY) {
    return Response.json({ report: ruleReport(body), notice: "ANTHROPIC_API_KEY 미설정 — 규칙 기반으로 생성된 결론입니다. 키 설정 시 AI가 더 정교한 결론을 작성합니다." })
  }

  const { respondent, result, interview } = body
  const scoreTable = result.areaScores
    .map((a) => `- ${a.name}: ${a.answered ? a.score.toFixed(1) + "/5.0" : "미응답"} — ${a.comment}`)
    .join("\n")
  const painTable = allPainPoints(interview)
    .map(
      ({ dept, proc, pp }) =>
        `- [${dept} > ${proc}] ${pp.title} (심각도 ${pp.severity}, 영향도 ${pp.impact}, 용이성 ${pp.feasibility}) → 솔루션: ${pp.solutionIds.map((id) => solutionById(id)?.name ?? id).join(", ") || pp.customSolution || "미정"}`,
    )
    .join("\n")

  const prompt = `다음은 ${respondent.company || "고객사"}의 ARIX 진단 데이터입니다. 이를 결합·분석하여 최종 진단 결론을 작성해 주세요.

## 자가진단 결과 (앞단)
- 종합 지수: ${result.index}/100, 성숙도: ${result.maturity}
- 전략수립·성과도출 축: ${result.strategyAxis}/5.0, 데이터·인프라구축 축: ${result.infraAxis}/5.0
- 응답: ${result.answeredCount}/${result.totalCount} 문항
${scoreTable}

## 현업 인터뷰 Pain Point 분석 (뒷단)
${interview ? `회사 현황: ${interview.companyContext}\n전사 공통 이슈: ${interview.crossCutting.join(" / ")}\n${painTable}` : "(인터뷰 미수행 — 자가진단만으로 결론 작성)"}

## 작성 지침
- Executive Summary는 컨설팅 보고서 톤으로, 진단 개요 → 진단 결과 → Pain Point → 핵심 제언 순서.
- 투자 우선순위는 진단 취약 영역과 Pain Point의 영향도·실행 용이성을 근거로 순위를 매기고, 기반 과제(Enterprise AI·데이터 허브·거버넌스)가 필요하면 Phase 1로 우선 배치.
- 로드맵은 Phase 1(0~6개월, 기반 구축) → Phase 2(6~18개월, 부서별 특화 솔루션) → Phase 3(18개월~, Value Chain 확산) 구조.
- 모든 텍스트는 한국어, 마크다운 기호 없이.`

  try {
    const client = new Anthropic()
    const response = await client.messages.create({
      model: MODEL,
      max_tokens: 16000,
      system:
        "당신은 삼일PwC의 AX 컨설턴트입니다. ARIX(AI Readiness Index) 자가진단 점수와 현업 인터뷰 Pain Point 분석을 결합해 경영진 대상 최종 진단 결론을 작성합니다.",
      output_config: { format: REPORT_FORMAT },
      messages: [{ role: "user", content: prompt }],
    })

    const text = response.content
      .filter((b): b is Anthropic.TextBlock => b.type === "text")
      .map((b) => b.text)
      .join("")
      .trim()
    const parsed = JSON.parse(text) as Omit<FinalReport, "generatedAt" | "source">

    const report: FinalReport = {
      ...parsed,
      investmentPriorities: parsed.investmentPriorities
        .slice(0, 8)
        .map((p, i) => ({ ...p, rank: i + 1, phase: (p.phase >= 1 && p.phase <= 3 ? p.phase : 2) as 1 | 2 | 3 })),
      generatedAt: new Date().toISOString(),
      source: "llm",
    }
    return Response.json({ report })
  } catch (e) {
    console.error("[arix-report] error:", e)
    // LLM 실패 시에도 규칙 기반으로 결과 제공
    return Response.json({ report: ruleReport(body), notice: "AI 생성에 실패해 규칙 기반으로 결론을 생성했습니다." })
  }
}
