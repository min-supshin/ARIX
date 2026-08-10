"use client"

/**
 * ARIX 통합 진단 결과
 * 앞단(자가진단 점수) × 뒷단(인터뷰 Pain Point 분석)을 결합한 최종 결론:
 * 성숙도 매트릭스 · 영역별 점수 · Pain Point-솔루션 매핑 · 투자 우선순위 · 로드맵 · Executive Summary
 */
import { useCallback, useEffect, useMemo, useState } from "react"
import Link from "next/link"
import {
  Loader2,
  Printer,
  RefreshCcw,
  Sparkles,
  TriangleAlert,
} from "lucide-react"
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
} from "recharts"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { computeResult } from "@/lib/arix/scoring"
import { solutionById } from "@/lib/arix/solutions"
import { loadAssessment, loadInterview, loadReport, saveReport } from "@/lib/arix/store"
import type { AssessmentState, FinalReport, InterviewAnalysis, PainPoint } from "@/lib/arix/types"
import { cn } from "@/lib/utils"

const MATURITY_STYLE: Record<string, string> = {
  Beginner: "bg-red-100 text-red-700",
  "Rich Waiter": "bg-amber-100 text-amber-700",
  "Agile Practitioner": "bg-blue-100 text-blue-700",
  Leader: "bg-emerald-100 text-emerald-700",
}

const SEVERITY_STYLE: Record<PainPoint["severity"], string> = {
  상: "bg-red-100 text-red-700",
  중: "bg-amber-100 text-amber-700",
  하: "bg-slate-100 text-slate-600",
}

function MaturityMatrix({ strategy, infra, maturity }: { strategy: number; infra: number; maturity: string }) {
  // x: 데이터·인프라구축(1~5), y: 전략수립·성과도출(1~5)
  const x = infra > 0 ? ((infra - 1) / 4) * 100 : 4
  const y = strategy > 0 ? 100 - ((strategy - 1) / 4) * 100 : 96
  const cells = [
    { name: "Agile Practitioner", cls: "bg-blue-50 text-blue-600" },
    { name: "Leader", cls: "bg-emerald-50 text-emerald-600" },
    { name: "Beginner", cls: "bg-red-50 text-red-500" },
    { name: "Rich Waiter", cls: "bg-amber-50 text-amber-600" },
  ]
  return (
    <div className="flex flex-col gap-1.5">
      <div className="relative aspect-square w-full max-w-72 self-center">
        <div className="grid h-full w-full grid-cols-2 grid-rows-2 gap-1 rounded-xl border border-border p-1">
          {cells.map((c) => (
            <div
              key={c.name}
              className={cn(
                "flex items-center justify-center rounded-lg text-xs font-bold",
                c.cls,
                maturity === c.name && "ring-2 ring-primary",
              )}
            >
              {c.name}
            </div>
          ))}
        </div>
        <span
          className="absolute z-10 flex size-4 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-primary shadow-md"
          style={{ left: `${x}%`, top: `${y}%` }}
          title={`전략 ${strategy} / 인프라 ${infra}`}
        />
      </div>
      <div className="flex justify-between text-[10px] text-muted-foreground">
        <span>← 데이터·인프라구축 (가로축) →</span>
        <span>↑ 전략수립·성과도출 (세로축)</span>
      </div>
    </div>
  )
}

export default function ReportPage() {
  const [assessment, setAssessment] = useState<AssessmentState | null>(null)
  const [interview, setInterview] = useState<InterviewAnalysis | null>(null)
  const [report, setReport] = useState<FinalReport | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setAssessment(loadAssessment())
    setInterview(loadInterview())
    setReport(loadReport())
  }, [])

  const result = useMemo(() => (assessment ? computeResult(assessment.answers) : null), [assessment])

  const painRows = useMemo(() => {
    if (!interview) return []
    const rows: { dept: string; proc: string; pp: PainPoint; href: string }[] = []
    interview.departments.forEach((d, di) =>
      d.processes.forEach((p, pi) => {
        for (const pp of p.painPoints)
          rows.push({ dept: d.name, proc: p.name, pp, href: `/arix/interview/process/${di}-${pi}` })
      }),
    )
    return rows
  }, [interview])

  const generate = useCallback(async () => {
    if (!assessment || !result) return
    setBusy(true)
    setError(null)
    try {
      const res = await fetch("/api/arix/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ respondent: assessment.respondent, result, interview }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.message ?? "결론 생성에 실패했습니다.")
        return
      }
      saveReport(data.report)
      setReport(data.report)
      setNotice(data.notice ?? null)
    } catch (e) {
      setError(e instanceof Error ? e.message : "네트워크 오류가 발생했습니다.")
    } finally {
      setBusy(false)
    }
  }, [assessment, result, interview])

  // 최초 진입 시 자동 생성
  useEffect(() => {
    if (assessment && result && !report && !busy) void generate()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [assessment, result])

  if (!assessment || !result || result.answeredCount === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center gap-3 p-10 text-center">
          <TriangleAlert className="size-8 text-amber-500" />
          <h1 className="text-lg font-bold">아직 진단 데이터가 없습니다</h1>
          <p className="text-sm text-muted-foreground">
            통합 결과를 보려면 먼저 자가진단을 진행해 주세요. 인터뷰 분석까지 결합하면 더 정밀한 결론이 생성됩니다.
          </p>
          <div className="flex gap-2">
            <Button nativeButton={false} render={<Link href="/arix/assessment" />}>
              1. 자가진단 시작
            </Button>
            <Button variant="outline" nativeButton={false} render={<Link href="/arix/interview" />}>
              2. 인터뷰 분석
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  const radarData = result.areaScores.map((a) => ({ area: a.name.split("·")[0].replace(" 및", ""), score: a.score }))
  const company = assessment.respondent.company || "회사"

  return (
    <div className="flex flex-col gap-5 pb-10">
      {/* 헤더 */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{company} — ARIX 통합 진단 결과</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            자가진단 {result.answeredCount}문항 응답
            {interview ? ` + 인터뷰 분석 ${interview.departments.length}개 부서 (Pain Point ${painRows.length}건)` : " (인터뷰 분석 미수행)"}
          </p>
        </div>
        <div className="flex gap-2 print:hidden">
          <Button variant="outline" onClick={() => window.print()}>
            <Printer className="size-4" /> 인쇄 / PDF 저장
          </Button>
          <Button onClick={generate} disabled={busy}>
            {busy ? <Loader2 className="size-4 animate-spin" /> : <RefreshCcw className="size-4" />} AI 결론 재생성
          </Button>
        </div>
      </div>

      {notice && (
        <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">{notice}</p>
      )}
      {error && (
        <p className="flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          <TriangleAlert className="size-4 shrink-0" /> {error}
        </p>
      )}

      {/* 종합 지수 + 매트릭스 + 레이더 */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <CardContent className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
            <span className="text-xs font-semibold tracking-wide text-muted-foreground">AI READINESS INDEX</span>
            <div className="text-5xl font-black text-primary">
              {result.index}
              <span className="text-xl font-bold text-muted-foreground">/100</span>
            </div>
            <span className={cn("rounded-full px-3 py-1 text-sm font-bold", MATURITY_STYLE[result.maturity])}>
              {result.maturity}
            </span>
            <p className="text-xs leading-relaxed text-muted-foreground">{result.maturityDesc}</p>
            <div className="flex w-full justify-around border-t border-border pt-3 text-center text-xs">
              <div>
                <div className="font-bold">{result.strategyAxis || "-"}/5.0</div>
                <div className="text-muted-foreground">전략·성과 축</div>
              </div>
              <div>
                <div className="font-bold">{result.infraAxis || "-"}/5.0</div>
                <div className="text-muted-foreground">데이터·인프라 축</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex h-full flex-col gap-2 p-5">
            <h2 className="text-sm font-bold">ARIX 성숙도 매트릭스</h2>
            <MaturityMatrix strategy={result.strategyAxis} infra={result.infraAxis} maturity={result.maturity} />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex h-full flex-col gap-1 p-5">
            <h2 className="text-sm font-bold">영역별 준비도</h2>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData} outerRadius="72%">
                  <PolarGrid stroke="var(--border)" />
                  <PolarAngleAxis dataKey="area" tick={{ fontSize: 10 }} />
                  <PolarRadiusAxis domain={[0, 5]} tickCount={6} tick={{ fontSize: 9 }} />
                  <Radar dataKey="score" stroke="var(--primary)" fill="var(--primary)" fillOpacity={0.25} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 영역별 상세 */}
      <Card>
        <CardContent className="p-5">
          <h2 className="mb-3 text-base font-bold">정량적 진단 결과 — 영역별 상세</h2>
          <div className="flex flex-col gap-2">
            {result.areaScores.map((a, i) => (
              <div key={a.area} className="flex flex-col gap-2 rounded-xl border border-border p-3 md:flex-row md:items-center">
                <div className="flex min-w-52 items-center gap-3">
                  <span className="text-lg font-black text-primary/40">{String(i + 1).padStart(2, "0")}</span>
                  <div>
                    <div className="text-sm font-bold">{a.name}</div>
                    <div className="text-xs text-muted-foreground">
                      응답 {a.answered}/{a.total}
                    </div>
                  </div>
                </div>
                <div className="flex w-40 shrink-0 items-center gap-2">
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                    <div
                      className={cn(
                        "h-full rounded-full",
                        a.score < 2 ? "bg-red-400" : a.score < 3 ? "bg-amber-400" : a.score < 4 ? "bg-blue-500" : "bg-emerald-500",
                      )}
                      style={{ width: `${(a.score / 5) * 100}%` }}
                    />
                  </div>
                  <span className="text-sm font-bold">{a.answered ? `${a.score.toFixed(1)}/5` : "-"}</span>
                </div>
                <p className="flex-1 text-xs leading-relaxed text-muted-foreground">{a.comment}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Pain Point ↔ 솔루션 매핑 */}
      <Card>
        <CardContent className="p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-bold">현업 Pain Point × 대응 솔루션 매핑</h2>
            {!interview && (
              <Button size="sm" variant="outline" className="print:hidden" nativeButton={false} render={<Link href="/arix/interview" />}>
                인터뷰 분석 하러 가기
              </Button>
            )}
          </div>
          {interview ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-xs text-muted-foreground">
                    <th className="py-2 pr-3 font-semibold">부서</th>
                    <th className="py-2 pr-3 font-semibold">프로세스</th>
                    <th className="py-2 pr-3 font-semibold">Pain Point</th>
                    <th className="py-2 pr-3 font-semibold">심각도</th>
                    <th className="py-2 font-semibold">대응 솔루션</th>
                  </tr>
                </thead>
                <tbody>
                  {painRows.map(({ dept, proc, pp, href }) => (
                    <tr key={pp.id} className="border-b border-border/60 align-top">
                      <td className="py-2.5 pr-3 font-medium">{dept}</td>
                      <td className="py-2.5 pr-3">
                        <Link href={href} className="text-primary hover:underline">
                          {proc}
                        </Link>
                      </td>
                      <td className="py-2.5 pr-3">
                        <div className="font-medium">{pp.title}</div>
                        <div className="text-xs text-muted-foreground">{pp.detail}</div>
                      </td>
                      <td className="py-2.5 pr-3">
                        <span className={cn("rounded-full px-2 py-0.5 text-xs font-bold", SEVERITY_STYLE[pp.severity])}>
                          {pp.severity}
                        </span>
                      </td>
                      <td className="py-2.5">
                        <div className="flex flex-col gap-1">
                          {pp.solutionIds.map((sid) => {
                            const sol = solutionById(sid)
                            return sol ? (
                              <span key={sid} className="text-xs">
                                <Badge variant="outline" className="mr-1 text-[10px]">
                                  P{sol.phase}
                                </Badge>
                                {sol.name}
                              </span>
                            ) : null
                          })}
                          {pp.customSolution ? <span className="text-xs text-muted-foreground">{pp.customSolution}</span> : null}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              인터뷰 분석이 아직 수행되지 않았습니다. 인터뷰 파일을 분석하면 부서별 Pain Point와 솔루션 매핑이 이곳에
              표시됩니다.
            </p>
          )}
        </CardContent>
      </Card>

      {/* 투자 우선순위 */}
      {report && (
        <Card>
          <CardContent className="p-5">
            <h2 className="mb-1 text-base font-bold">투자 우선순위</h2>
            <p className="mb-3 text-xs text-muted-foreground">
              진단 취약 영역과 Pain Point의 영향도·실행 용이성을 결합해 산정한 우선순위입니다.
            </p>
            <div className="flex flex-col gap-2">
              {report.investmentPriorities.map((p) => (
                <div key={p.rank} className="flex flex-col gap-1.5 rounded-xl border border-border p-3 md:flex-row md:items-start md:gap-4">
                  <div className="flex items-center gap-3 md:w-80 md:shrink-0">
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-black text-primary-foreground">
                      {p.rank}
                    </span>
                    <div>
                      <div className="text-sm font-bold">{p.name}</div>
                      <div className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Badge variant="secondary" className="text-[10px]">
                          Phase {p.phase}
                        </Badge>
                        영향도 {p.impact} · 용이성 {p.feasibility}
                      </div>
                    </div>
                  </div>
                  <div className="flex-1 text-xs leading-relaxed text-muted-foreground">
                    <p>{p.rationale}</p>
                    <p className="mt-0.5">
                      <b className="text-foreground">기대효과</b> {p.expectedEffect}
                    </p>
                    {p.relatedPainPoints.length > 0 && (
                      <p className="mt-0.5 text-[11px]">연계 Pain Point: {p.relatedPainPoints.join(" · ")}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* 로드맵 */}
      {report && (
        <Card>
          <CardContent className="p-5">
            <h2 className="mb-3 text-base font-bold">AX 전환 로드맵</h2>
            <div className="grid gap-3 md:grid-cols-3">
              {report.roadmap.map((ph) => (
                <div key={ph.phase} className="flex flex-col gap-2 rounded-xl border border-border bg-muted/30 p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black tracking-wide text-primary">PHASE {ph.phase}</span>
                    <Badge variant="outline" className="text-[10px]">
                      {ph.period}
                    </Badge>
                  </div>
                  <h3 className="text-sm font-bold">{ph.title}</h3>
                  <ul className="flex flex-col gap-1.5">
                    {ph.goals.map((g, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
                        <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-accent" /> {g}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Executive Summary */}
      <Card>
        <CardContent className="p-5 md:p-6">
          <div className="mb-3 flex items-center gap-2">
            <Sparkles className="size-4 text-primary" />
            <h2 className="text-base font-bold">Executive Summary</h2>
            {report && (
              <Badge variant={report.source === "llm" ? "default" : "outline"} className="text-[10px]">
                {report.source === "llm" ? "AI 생성" : "규칙 기반 생성"}
              </Badge>
            )}
          </div>
          {busy && !report ? (
            <p className="flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="size-4 animate-spin" /> 진단 점수와 Pain Point 분석을 결합해 최종 결론을 생성하고
              있습니다…
            </p>
          ) : report ? (
            <div className="grid gap-4 md:grid-cols-2">
              {(
                [
                  ["1. 진단 개요", report.executiveSummary.overview],
                  ["2. 진단 결과", report.executiveSummary.result],
                  ["3. 현업의 주요 Pain Point", report.executiveSummary.painPoints],
                  ["4. 핵심 제언", report.executiveSummary.recommendation],
                ] as const
              ).map(([title, body]) => (
                <div key={title}>
                  <h3 className="text-sm font-bold text-primary">{title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{body}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">결론이 아직 생성되지 않았습니다. 상단의 'AI 결론 재생성'을 눌러주세요.</p>
          )}
          {report && (
            <p className="mt-4 border-t border-border pt-3 text-[11px] text-muted-foreground">
              생성 시각: {new Date(report.generatedAt).toLocaleString("ko-KR")} · 본 결과는 자가진단 응답과 인터뷰
              분석을 기반으로 자동 생성된 참고 자료입니다.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
