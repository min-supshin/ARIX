"use client"

/**
 * ARIX — 프로세스 상세 페이지
 * 인터뷰 분석 결과에서 특정 부서의 프로세스를 클릭하면 진입.
 * key 형식: "{부서 인덱스}-{프로세스 인덱스}"
 */
import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CalendarClock,
  ChevronRight,
  TriangleAlert,
  Users,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { loadInterview } from "@/lib/arix/store"
import type { InterviewAnalysis } from "@/lib/arix/types"
import { PainPointDetailCard } from "../../components"

export default function ProcessDetailPage() {
  const params = useParams<{ key: string }>()
  const [analysis, setAnalysis] = useState<InterviewAnalysis | null>(null)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    setAnalysis(loadInterview())
    setLoaded(true)
  }, [])

  const { dept, proc, di, pi } = useMemo(() => {
    const [dStr, pStr] = (params?.key ?? "").split("-")
    const di = Number.parseInt(dStr, 10)
    const pi = Number.parseInt(pStr, 10)
    const dept = analysis?.departments[di] ?? null
    const proc = dept?.processes[pi] ?? null
    return { dept, proc, di, pi }
  }, [analysis, params])

  // 같은 부서 내 이전/다음 프로세스 내비게이션
  const prevHref = dept && pi > 0 ? `/arix/interview/process/${di}-${pi - 1}` : null
  const nextHref = dept && pi < (dept.processes.length ?? 0) - 1 ? `/arix/interview/process/${di}-${pi + 1}` : null

  if (!loaded) return null

  if (!dept || !proc) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center gap-3 p-10 text-center">
          <TriangleAlert className="size-8 text-amber-500" />
          <h1 className="text-lg font-bold">프로세스 정보를 찾을 수 없습니다</h1>
          <p className="text-sm text-muted-foreground">
            인터뷰 분석이 초기화되었거나 잘못된 주소입니다. 인터뷰 분석 페이지에서 다시 진입해 주세요.
          </p>
          <Button nativeButton={false} render={<Link href="/arix/interview" />}>
            <ArrowLeft className="size-4" /> 인터뷰 분석으로
          </Button>
        </CardContent>
      </Card>
    )
  }

  const high = proc.painPoints.filter((p) => p.severity === "상").length

  return (
    <div className="flex flex-col gap-5 pb-10">
      {/* 브레드크럼 */}
      <nav className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
        <Link href="/arix/interview" className="hover:text-foreground hover:underline">
          현업 Pain Point 청취
        </Link>
        <ChevronRight className="size-3.5" />
        <span className="font-medium text-foreground">{dept.name}</span>
        <ChevronRight className="size-3.5" />
        <span className="font-bold text-primary">{proc.name}</span>
      </nav>

      {/* 프로세스 헤더 (인터뷰 개요 정보 포함) */}
      <Card>
        <CardContent className="flex flex-col gap-3 p-5 md:p-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Building2 className="size-5" />
            </span>
            <div className="min-w-0">
              <div className="text-xs font-semibold text-muted-foreground">{dept.name}</div>
              <h1 className="text-xl font-bold tracking-tight">{proc.name}</h1>
            </div>
            <div className="ml-auto flex items-center gap-2">
              <Badge variant="secondary">Pain Point {proc.painPoints.length}건</Badge>
              {high > 0 && <Badge className="bg-red-600">심각도 상 {high}건</Badge>}
            </div>
          </div>
          <div className="flex flex-wrap gap-x-5 gap-y-1 rounded-xl bg-muted/50 px-4 py-2.5 text-xs text-muted-foreground">
            {dept.interviewees ? (
              <span className="flex items-center gap-1.5">
                <Users className="size-3.5" /> 인터뷰 대상자: <b className="text-foreground">{dept.interviewees}</b>
              </span>
            ) : null}
            {dept.interviewDate ? (
              <span className="flex items-center gap-1.5">
                <CalendarClock className="size-3.5" /> 일시:{" "}
                <b className="text-foreground">{dept.interviewDate.replace("T", " ")}</b>
                {dept.method ? ` (${dept.method})` : ""}
              </span>
            ) : null}
            <span className="text-muted-foreground">부서 요약: {dept.summary}</span>
          </div>
        </CardContent>
      </Card>

      {/* Pain Point 상세 카드 */}
      <div className="flex flex-col gap-3">
        {proc.painPoints.map((pp, i) => (
          <PainPointDetailCard key={pp.id} pp={pp} index={i + 1} />
        ))}
      </div>

      {/* 하단 내비게이션 */}
      <div className="flex items-center justify-between gap-2">
        {prevHref ? (
          <Button variant="outline" nativeButton={false} render={<Link href={prevHref} />}>
            <ArrowLeft className="size-4" /> 이전 프로세스
          </Button>
        ) : (
          <Button variant="outline" nativeButton={false} render={<Link href="/arix/interview" />}>
            <ArrowLeft className="size-4" /> 목록으로
          </Button>
        )}
        {nextHref ? (
          <Button nativeButton={false} render={<Link href={nextHref} />}>
            다음 프로세스 <ArrowRight className="size-4" />
          </Button>
        ) : (
          <Button nativeButton={false} render={<Link href="/arix/report" />}>
            통합 결과 보기 <ArrowRight className="size-4" />
          </Button>
        )}
      </div>
    </div>
  )
}
