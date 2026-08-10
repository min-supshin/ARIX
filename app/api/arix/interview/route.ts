/**
 * ARIX — 현업 인터뷰 Pain Point 청취·분석 API
 *
 * 부서별 인터뷰 개요(대상자·일시·방식)와 함께 인터뷰 자료(txt/md/docx/pdf 또는
 * 붙여넣은 원문)를 받아, Claude가 부서별·프로세스별 Pain Point를 추출하고
 * 솔루션 카탈로그에 매칭한 구조화 결과(InterviewAnalysis)를 반환한다.
 *
 * FormData 형식:
 * - sessions: InterviewSessionMeta[] JSON (부서·대상자·일시·방식·붙여넣은 텍스트)
 * - files_<sessionId>: 해당 세션의 첨부 파일(복수 가능)
 * - (하위 호환) text / files: 세션 미지정 자료
 */
import Anthropic from "@anthropic-ai/sdk"
import mammoth from "mammoth"
import { catalogForPrompt, SOLUTIONS } from "@/lib/arix/solutions"
import type { InterviewAnalysis, InterviewSessionMeta } from "@/lib/arix/types"

export const runtime = "nodejs"
export const maxDuration = 120

const MODEL = process.env.ANTHROPIC_MODEL || "claude-opus-5"
const VALID_SOLUTION_IDS = new Set(SOLUTIONS.map((s) => s.id))

const PAIN_POINT_SCHEMA = {
  type: "object",
  properties: {
    title: { type: "string", description: "Pain Point 제목 (예: '고객사별 PO 수기 관리')" },
    detail: { type: "string", description: "구체적 내용 1~2문장" },
    quote: { type: "string", description: "근거가 되는 인터뷰 원문 발언 인용. 없으면 빈 문자열" },
    severity: { type: "string", enum: ["상", "중", "하"], description: "심각도" },
    solutionIds: {
      type: "array",
      items: { type: "string" },
      description: "매칭되는 솔루션 카탈로그 id (0~3개). 반드시 카탈로그에 있는 id만 사용",
    },
    customSolution: { type: "string", description: "카탈로그로 부족할 때 맞춤 제안. 없으면 빈 문자열" },
    expectedEffect: { type: "string", description: "솔루션 적용 시 기대 효과 1문장" },
    impact: { type: "integer", minimum: 1, maximum: 5, description: "업무 영향도 1~5" },
    feasibility: { type: "integer", minimum: 1, maximum: 5, description: "실행 용이성 1~5 (높을수록 빠른 도입 가능)" },
  },
  required: ["title", "detail", "quote", "severity", "solutionIds", "customSolution", "expectedEffect", "impact", "feasibility"],
  additionalProperties: false,
}

const ANALYSIS_FORMAT = {
  type: "json_schema" as const,
  schema: {
    type: "object",
    properties: {
      companyContext: {
        type: "string",
        description: "인터뷰 전반에서 파악된 회사의 업무·데이터 현황 요약 2~3문장",
      },
      departments: {
        type: "array",
        description: "인터뷰에 등장한 부서별 분석",
        items: {
          type: "object",
          properties: {
            name: { type: "string", description: "부서명 (예: 영업관리, SCM, 회계, 법무). 인터뷰 개요에 부서명이 주어졌으면 그대로 사용" },
            interviewees: { type: "string", description: "인터뷰 대상자 (개요 정보 그대로. 없으면 인터뷰 원문에서 파악, 그래도 없으면 빈 문자열)" },
            interviewDate: { type: "string", description: "인터뷰 일시 (개요 정보 그대로. 없으면 빈 문자열)" },
            method: { type: "string", description: "인터뷰 방식 (대면/화상/서면/전화. 개요 정보 그대로. 없으면 빈 문자열)" },
            summary: { type: "string", description: "부서 현황 요약 1~2문장" },
            processes: {
              type: "array",
              description: "부서 내 프로세스(업무) 단위 분석",
              items: {
                type: "object",
                properties: {
                  name: { type: "string", description: "프로세스명 (예: PO 접수·대사, 전표·결산)" },
                  painPoints: { type: "array", items: PAIN_POINT_SCHEMA },
                },
                required: ["name", "painPoints"],
                additionalProperties: false,
              },
            },
          },
          required: ["name", "interviewees", "interviewDate", "method", "summary", "processes"],
          additionalProperties: false,
        },
      },
      crossCutting: {
        type: "array",
        items: { type: "string" },
        description: "부서를 관통하는 전사 공통 이슈 2~5개",
      },
    },
    required: ["companyContext", "departments", "crossCutting"],
    additionalProperties: false,
  },
}

interface ParsedDoc {
  name: string
  kind: "text" | "pdf"
  text?: string
  base64?: string
}

async function parseFile(file: File): Promise<ParsedDoc> {
  const name = file.name
  const lower = name.toLowerCase()
  const buf = Buffer.from(await file.arrayBuffer())

  if (lower.endsWith(".docx")) {
    const { value } = await mammoth.extractRawText({ buffer: buf })
    return { name, kind: "text", text: value }
  }
  if (lower.endsWith(".pdf")) {
    return { name, kind: "pdf", base64: buf.toString("base64") }
  }
  // txt / md / csv 등 텍스트 계열
  return { name, kind: "text", text: buf.toString("utf-8") }
}

interface SessionDocs {
  meta: Partial<InterviewSessionMeta>
  docs: ParsedDoc[]
}

export async function POST(req: Request) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return Response.json(
      {
        error: "no_api_key",
        message:
          "AI 분석에는 ANTHROPIC_API_KEY 환경변수 설정이 필요합니다. 키 설정 전에는 '샘플 분석 결과 보기'로 전체 흐름을 확인할 수 있습니다.",
      },
      { status: 503 },
    )
  }

  const sessions: SessionDocs[] = []
  try {
    const form = await req.formData()

    // 개요(세션) 기반 입력
    const rawSessions = form.get("sessions")
    if (typeof rawSessions === "string" && rawSessions.trim()) {
      const metas = JSON.parse(rawSessions) as InterviewSessionMeta[]
      for (const meta of metas) {
        const docs: ParsedDoc[] = []
        if (meta.text?.trim()) docs.push({ name: "인터뷰 기록", kind: "text", text: meta.text.trim() })
        for (const entry of form.getAll(`files_${meta.id}`)) {
          if (entry instanceof File && entry.size > 0) {
            if (entry.size > 15 * 1024 * 1024) {
              return Response.json(
                { error: "file_too_large", message: `${entry.name}: 15MB 이하 파일만 업로드할 수 있습니다.` },
                { status: 400 },
              )
            }
            docs.push(await parseFile(entry))
          }
        }
        sessions.push({ meta, docs })
      }
    }

    // 하위 호환: 세션 없이 text/files만 온 경우
    const pasted = form.get("text")
    const looseDocs: ParsedDoc[] = []
    if (typeof pasted === "string" && pasted.trim()) {
      looseDocs.push({ name: "붙여넣은 인터뷰 내용", kind: "text", text: pasted.trim() })
    }
    for (const entry of form.getAll("files")) {
      if (entry instanceof File && entry.size > 0) looseDocs.push(await parseFile(entry))
    }
    if (looseDocs.length) sessions.push({ meta: {}, docs: looseDocs })
  } catch (e) {
    return Response.json(
      { error: "parse_failed", message: `파일을 읽지 못했습니다: ${e instanceof Error ? e.message : String(e)}` },
      { status: 400 },
    )
  }

  const withContent = sessions.filter((s) =>
    s.docs.some((d) => d.kind === "pdf" || (d.text && d.text.trim().length > 0)),
  )
  if (!withContent.length) {
    return Response.json(
      { error: "empty", message: "분석할 인터뷰 자료가 없습니다. 각 인터뷰에 파일을 업로드하거나 내용을 붙여넣어 주세요." },
      { status: 400 },
    )
  }

  const system = `당신은 삼일PwC의 AX(AI Transformation) 컨설턴트입니다.
기업 현업 부서 인터뷰 기록을 분석하여 ARIX(AI Readiness Index) 진단 보고서의 Pain Point 분석을 수행합니다.

## 분석 지침
- 인터뷰에 실제로 등장한 부서·업무만 분석하세요. 없는 내용을 지어내지 마세요.
- 각 인터뷰 자료에는 인터뷰 개요(부서·대상자·일시·방식)가 붙어 있습니다. 부서명·대상자·일시는 개요 정보를 그대로 사용하세요.
- 개요의 부서와 원문에 등장하는 다른 부서 이야기가 섞여 있으면, 실제 업무 주체 부서 기준으로 분류하세요.
- 부서 → 프로세스(업무 단위) → Pain Point 계층으로 구조화하세요.
- 각 Pain Point에는 근거가 되는 인터뷰 원문 발언을 quote로 인용하세요 (원문에 있는 표현 그대로).
- severity: 업무 중단·오류·리스크가 큰 것은 '상', 비효율 중심은 '중', 개선 여지 수준은 '하'.
- impact(업무 영향도)와 feasibility(실행 용이성)를 1~5로 평가하세요. 이는 투자 우선순위 산정에 사용됩니다.
- 솔루션 매칭: 아래 카탈로그의 id만 solutionIds에 사용하세요. 적합한 것이 없으면 customSolution에 맞춤 제안을 쓰세요.
- 모든 텍스트는 한국어, 마크다운 없이 작성하세요.

## 솔루션 카탈로그
${catalogForPrompt()}`

  const content: Anthropic.ContentBlockParam[] = []
  for (const s of withContent) {
    const header = s.meta.department
      ? `[인터뷰 개요] 부서: ${s.meta.department} / 대상자: ${s.meta.interviewees || "미기재"} / 일시: ${s.meta.date || "미기재"} / 방식: ${s.meta.method || "미기재"}`
      : `[인터뷰 개요] 부서 미지정 자료 — 원문에서 부서를 파악하세요.`
    content.push({ type: "text", text: header })
    for (const d of s.docs) {
      if (d.kind === "pdf" && d.base64) {
        content.push({
          type: "document",
          source: { type: "base64", media_type: "application/pdf", data: d.base64 },
        })
      } else if (d.text) {
        content.push({ type: "text", text: `[파일: ${d.name}]\n${d.text.slice(0, 120_000)}` })
      }
    }
  }
  content.push({
    type: "text",
    text: "위 인터뷰 기록을 분석하여 부서별·프로세스별 Pain Point와 매칭 솔루션을 도출해 주세요.",
  })

  try {
    const client = new Anthropic()
    const response = await client.messages.create({
      model: MODEL,
      max_tokens: 32000,
      system,
      output_config: { format: ANALYSIS_FORMAT },
      messages: [{ role: "user", content }],
    })

    if (response.stop_reason === "refusal") {
      return Response.json({ error: "refused", message: "해당 내용은 분석할 수 없습니다." }, { status: 400 })
    }

    const text = response.content
      .filter((b): b is Anthropic.TextBlock => b.type === "text")
      .map((b) => b.text)
      .join("")
      .trim()

    const parsed = JSON.parse(text) as Omit<InterviewAnalysis, "analyzedAt" | "source" | "sourceFiles">

    // 후처리: 유효하지 않은 솔루션 id 제거 + painpoint id 부여 + 개요 메타 보정
    let seq = 0
    for (const dept of parsed.departments) {
      const metaMatch = withContent.find(
        (s) => s.meta.department && dept.name.replace(/\s/g, "").includes(s.meta.department.replace(/\s/g, "")),
      )?.meta
      if (metaMatch) {
        dept.interviewees = dept.interviewees || metaMatch.interviewees || ""
        dept.interviewDate = dept.interviewDate || metaMatch.date || ""
        dept.method = dept.method || metaMatch.method || ""
      }
      for (const proc of dept.processes) {
        for (const pp of proc.painPoints) {
          pp.solutionIds = (pp.solutionIds ?? []).filter((id) => VALID_SOLUTION_IDS.has(id))
          pp.id = `pp-${++seq}`
          pp.impact = Math.min(5, Math.max(1, Math.round(pp.impact || 3)))
          pp.feasibility = Math.min(5, Math.max(1, Math.round(pp.feasibility || 3)))
        }
      }
    }

    const sourceFiles = withContent.flatMap((s) =>
      s.docs.map((d) => (s.meta.department ? `[${s.meta.department}] ${d.name}` : d.name)),
    )
    const analysis: InterviewAnalysis = {
      ...parsed,
      analyzedAt: new Date().toISOString(),
      source: "llm",
      sourceFiles,
    }
    return Response.json({ analysis })
  } catch (e) {
    console.error("[arix-interview] error:", e)
    let message = "인터뷰 분석에 실패했습니다. 잠시 후 다시 시도해 주세요."
    if (e instanceof Anthropic.APIError) {
      if (e.status === 401) message = "API 키가 유효하지 않습니다. ANTHROPIC_API_KEY 값을 확인해 주세요."
      else if (e.status === 429) message = "API 사용량 한도에 도달했습니다. 잠시 후 다시 시도해 주세요."
      else message = `AI 호출 오류 (HTTP ${e.status ?? "?"}). 잠시 후 다시 시도해 주세요.`
    }
    return Response.json({ error: "llm_failed", message }, { status: 502 })
  }
}
