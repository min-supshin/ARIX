"use client"

/**
 * ARIX — 인터뷰 분석 Summary
 * 현업 Pain Point 청취 결과를 한 장으로 요약한 대시보드:
 * KPI · 심각도 분포 · 부서별 현황 · Top Pain Points · 솔루션 매칭 현황 · 전사 공통 이슈
 */
import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CalendarClock,
  ChevronRight,
  Printer,
  Sparkles,
  TriangleAlert,
  Users,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { solutionById } from "@/lib/arix/solutions"
import { loadInterview } from "@/lib/arix/store"
import type { InterviewAnalysis, PainPoint } from "@/lib/arix/types"
import { SeverityBadge } from "../components"
import { cn } from "@/lib/utils"

const SEV_WEIGHT = { 상: 3, 중: 2, 하: 1 } as const
const SEV_COLOR = { 상: "bg-red-500", 중: "bg-amber-400", 하: "bg-slate-300" } as const

interface FlatPain {
  dept: string
  proc: string
  pp: PainPoint
  href: string
}

function SeverityBar({ counts, className }: { counts: Record<"상" | "중" | "하", number>; className?: string }) {
  const total = counts.상 + counts.중 + counts.하
  if (!total) return null
  return (
    <div className={cn("flex h-2.5 w-full overflow-hidden rounded-full bg-muted", className)}>
      {(["상", "중", "하"] as const).map((s) =>
        counts[s] > 0 ? (
          <div key={s} className={SEV_COLOR[s]} style={{ width: `${(counts[s] / total) * 100}%` }} title={`${s} ${counts[s]}건`} />
        ) : null,
      )}
    </div>
  )
}

export default function InterviewSummaryPage() {
  const [analysis, setAnalysis] = useState<InterviewAnalysis | null>(null)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    setAnalysis(loadInterview())
    setLoaded(true)
  }, [])

  const data = useMemo(() => {
    if (!analysis) return null
    const flat: FlatPain[] = []
    const severity = { 상: 0, 중: 0, 하: 0 }
    const bySolution = new Map<string, number>()
    const deptRows = analysis.departments.map((d, di) => {
      const counts = { 상: 0, 중: 0, 하: 0 }
      let painCount = 0
      let top: { pp: PainPoint; href: string } | null = null
      d.processes.forEach((p, pi) => {
        const href = `/arix/interview/process/${di}-${pi}`
        for (const pp of p.painPoints) {
          flat.push({ dept: d.name, proc: p.name, pp, href })
          counts[pp.severity]++
          severity[pp.severity]++
          painCount++
          for (const sid of pp.solutionIds) bySolution.set(sid, (bySolution.get(sid) ?? 0) + 1)
          if (!top || SEV_WEIGHT[pp.severity] * 10 + pp.impact > SEV_WEIGHT[top.pp.severity] * 10 + top.pp.impact)
            top = { pp, href }
        }
      })
      return { dept: d, di, counts, painCount, top: top as { pp: PainPoint; href: string } | null }
    })

    const topPains = [...flat]
      .sort((a, b) => SEV_WEIGHT[b.pp.severity] * 10 + b.pp.impact - (SEV_WEIGHT[a.pp.severity] * 10 + a.pp.impact))
      .slice(0, 5)

    const solutions = [...bySolution.entries()]
      .map(([sid, count]) => ({ sol: solutionById(sid)!, count }))
      .filter((s) => s.sol)
      .sort((a, b) => b.count - a.count)

    return {
      flat,
      severity,
      deptRows,
      topPains,
      solutions,
      maxSolutionCount: solutions[0]?.count ?? 1,
      processCount: analysis.departments.reduce((n, d) => n + d.processes.length, 0),
    }
  }, [analysis])

  if (!loaded) return null

  if (!analysis || !data) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center gap-3 p-10 text-center">
          <TriangleAlert className="size-8 text-amber-500" />
          <h1 className="text-lg font-bold">아직 인터뷰 분석 결과가 없습니다</h1>
          <p className="text-sm text-muted-foreground">인터뷰를 등록하고 AI 분석을 실행하면 Summary가 생성됩니다.</p>
          <Button nativeButton={false} render={<Link href="/arix/interview" />}>
            <ArrowLeft className="size-4" /> 인터뷰 분석으로
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="flex flex-col gap-5 pb-10">
      {/* 헤더 */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <nav className="mb-1 flex items-center gap-1.5 text-sm text-muted-foreground">
            <Link href="/arix/interview" className="hover:text-foreground hover:underline">
              현업 Pain Point 청취
            </Link>
            <ChevronRight className="size-3.5" />
            <span className="font-bold text-primary">분석 Summary</span>
          </nav>
          <h1 className="text-2xl font-bold tracking-tight">인터뷰 분석 Summary</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {analysis.analyzedAt ? `분석 시각: ${new Date(analysis.analyzedAt).toLocaleString("ko-KR")} · ` : ""}
            {analysis.source === "llm" ? "AI 분석" : "샘플 데이터"}
          </p>
        </div>
        <div className="flex gap-2 print:hidden">
          <Button variant="outline" onClick={() => window.print()}>
            <Printer className="size-4" /> 인쇄 / PDF 저장
          </Button>
          <Button nativeButton={false} render={<Link href="/arix/report" />}>
            통합 결과 보기 <ArrowRight className="size-4" />
          </Button>
        </div>
      </div>

      {/* 회사 현황 밴드 */}
      <Card className="border-primary/20 bg-primary/[0.04]">
        <CardContent className="p-5 md:p-6">
          <h2 className="text-sm font-bold text-primary">회사 현황 요약</h2>
          <p className="mt-1.5 text-sm leading-relaxed">{analysis.companyContext}</p>
        </CardContent>
      </Card>

      {/* KPI + 심각도 분포 */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardContent className="grid grid-cols-2 gap-3 p-5 sm:grid-cols-4">
            {[
              { label: "인터뷰 부서", value: analysis.departments.length, unit: "개" },
              { label: "분석 프로세스", value: data.processCount, unit: "개" },
              { label: "Pain Point", value: data.flat.length, unit: "건" },
              { label: "매칭 솔루션", value: data.solutions.length, unit: "종" },
            ].map((k) => (
              <div key={k.label} className="rounded-xl bg-muted/40 px-4 py-4 text-center">
                <div className="text-3xl font-black text-primary">
                  {k.value}
                  <span className="text-sm font-bold text-muted-foreground">{k.unit}</span>
                </div>
                <div className="mt-0.5 text-xs text-muted-foreground">{k.label}</div>
              </div>
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex h-full flex-col justify-center gap-3 p-5">
            <h2 className="text-sm font-bold">심각도 분포</h2>
            <SeverityBar counts={data.severity} className="h-3.5" />
            <div className="flex justify-between text-xs">
              {(["상", "중", "하"] as const).map((s) => (
                <span key={s} className="flex items-center gap-1.5 text-muted-foreground">
                  <span className={cn("size-2.5 rounded-full", SEV_COLOR[s])} /> {s} <b className="text-foreground">{data.severity[s]}건</b>
                </span>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 부서별 현황 */}
      <div>
        <h2 className="mb-3 text-lg font-bold">부서별 현황</h2>
        <div className="grid gap-3 md:grid-cols-2">
          {data.deptRows.map(({ dept, di, counts, painCount, top }) => (
            <Card key={dept.name} className="transition-shadow hover:shadow-md">
              <CardContent className="flex h-full flex-col gap-3 p-5">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <Building2 className="size-4.5" />
                    </span>
                    <div>
                      <h3 className="text-base font-bold">{dept.name}</h3>
                      <div className="flex flex-wrap gap-x-3 text-[11px] text-muted-foreground">
                        {dept.interviewees ? (
                          <span className="flex items-center gap-1">
                            <Users className="size-3" /> {dept.interviewees}
                          </span>
                        ) : null}
                        {dept.interviewDate ? (
                          <span className="flex items-center gap-1">
                            <CalendarClock className="size-3" /> {dept.interviewDate.replace("T", " ")}
                          </span>
                        ) : null}
                      </div>
                    </div>
                  </div>
                  <Badge variant="secondary" className="shrink-0">
                    {painCount}건
                  </Badge>
                </div>
                <SeverityBar counts={counts} />
                <p className="flex-1 text-xs leading-relaxed text-muted-foreground">{dept.summary}</p>
                {top ? (
                  <Link
                    href={top.href}
                    className="group flex items-center gap-2 rounded-lg bg-muted/50 px-3 py-2 transition-colors hover:bg-primary/5"
                  >
                    <SeverityBadge severity={top.pp.severity} prefix="" />
                    <span className="min-w-0 flex-1 truncate text-xs font-medium group-hover:text-primary">
                      대표 Pain Point: {top.pp.title}
                    </span>
                    <ChevronRight className="size-3.5 shrink-0 text-muted-foreground" />
                  </Link>
                ) : null}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Top Pain Points */}
      <Card>
        <CardContent className="p-5">
          <h2 className="mb-1 text-base font-bold">Top Pain Points</h2>
          <p className="mb-3 text-xs text-muted-foreground">심각도와 업무 영향도 기준 상위 5건입니다. 클릭하면 상세로 이동합니다.</p>
          <div className="flex flex-col gap-1.5">
            {data.topPains.map(({ dept, proc, pp, href }, i) => (
              <Link
                key={pp.id}
                href={href}
                className="group flex items-center gap-3 rounded-xl border border-border px-4 py-2.5 transition-colors hover:border-primary/40 hover:bg-primary/[0.03]"
              >
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-black text-primary-foreground">
                  {i + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-bold group-hover:text-primary">{pp.title}</div>
                  <div className="text-[11px] text-muted-foreground">
                    {dept} · {proc}
                  </div>
                </div>
                <SeverityBadge severity={pp.severity} />
                <span className="hidden shrink-0 text-xs text-muted-foreground sm:inline">영향도 {pp.impact}/5</span>
                <ChevronRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
              </Link>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* 솔루션 매칭 현황 + 전사 공통 이슈 */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardContent className="p-5">
            <h2 className="mb-1 text-base font-bold">솔루션 매칭 현황</h2>
            <p className="mb-3 text-xs text-muted-foreground">연계된 Pain Point가 많은 솔루션일수록 우선 검토 대상입니다.</p>
            <div className="flex flex-col gap-2.5">
              {data.solutions.map(({ sol, count }) => (
                <div key={sol.id}>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="flex min-w-0 items-center gap-1.5 font-medium">
                      <Sparkles className="size-3.5 shrink-0 text-primary" />
                      <span className="truncate">{sol.name}</span>
                      <Badge variant="outline" className="shrink-0 text-[10px]">
                        P{sol.phase}
                      </Badge>
                    </span>
                    <b className="shrink-0">{count}건</b>
                  </div>
                  <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className={cn("h-full rounded-full", sol.phase === 1 ? "bg-primary" : sol.phase === 2 ? "bg-accent" : "bg-slate-400")}
                      style={{ width: `${(count / data.maxSolutionCount) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-3 flex gap-4 border-t border-border pt-2.5 text-[11px] text-muted-foreground">
              <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-primary" /> Phase 1 기반 구축</span>
              <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-accent" /> Phase 2 부서 특화</span>
              <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-slate-400" /> Phase 3 확산</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex h-full flex-col p-5">
            <h2 className="mb-1 text-base font-bold">전사 공통 이슈</h2>
            <p className="mb-3 text-xs text-muted-foreground">부서를 관통하는 구조적 이슈 — 기반 과제(Phase 1)의 근거입니다.</p>
            <ul className="flex flex-1 flex-col gap-2">
              {analysis.crossCutting.map((c, i) => (
                <li key={i} className="flex items-start gap-2.5 rounded-xl bg-muted/40 px-3.5 py-2.5 text-sm leading-relaxed">
                  <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-accent/30 text-[11px] font-black text-accent-foreground">
                    {i + 1}
                  </span>
                  {c}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>

      {/* 하단 CTA */}
      <div className="flex items-center justify-between gap-2 print:hidden">
        <Button variant="outline" nativeButton={false} render={<Link href="/arix/interview" />}>
          <ArrowLeft className="size-4" /> 인터뷰 분석으로
        </Button>
        <Button size="lg" nativeButton={false} render={<Link href="/arix/report" />}>
          자가진단과 결합해 통합 결과 보기 <ArrowRight className="size-4" />
        </Button>
      </div>
    </div>
  )
}
