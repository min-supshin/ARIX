"use client"

/**
 * ARIX 진단 홈 — 3단계 프로세스 안내 + 진행 상태
 */
import { useEffect, useState } from "react"
import Link from "next/link"
import { ArrowRight, CheckCircle2, ClipboardList, FileAudio, FileChartColumn, RotateCcw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { LEVEL_LABELS, TOTAL_QUESTIONS } from "@/lib/arix/questions"
import { clearAll, loadAssessment, loadInterview } from "@/lib/arix/store"
import { cn } from "@/lib/utils"

const LV_STYLES = [
  "border-red-300 bg-red-50 text-red-600",
  "border-orange-300 bg-orange-50 text-orange-600",
  "border-yellow-300 bg-yellow-50 text-yellow-700",
  "border-blue-300 bg-blue-50 text-blue-600",
  "border-emerald-300 bg-emerald-50 text-emerald-600",
]

export default function ArixHome() {
  const [answered, setAnswered] = useState(0)
  const [submitted, setSubmitted] = useState(false)
  const [hasInterview, setHasInterview] = useState(false)

  const refresh = () => {
    const a = loadAssessment()
    setAnswered(a ? Object.keys(a.answers).length : 0)
    setSubmitted(Boolean(a?.submittedAt))
    setHasInterview(Boolean(loadInterview()))
  }
  useEffect(refresh, [])

  const steps = [
    {
      no: "STEP 1",
      title: "AI 준비도 자가진단",
      desc: `5점 성숙도 척도 기반 ${TOTAL_QUESTIONS}개 문항으로 리더십·기술·데이터·보안·비즈니스 5대 영역을 진단합니다.`,
      href: "/arix/assessment",
      icon: ClipboardList,
      status: submitted ? "완료" : answered > 0 ? `진행 중 (${answered}/${TOTAL_QUESTIONS})` : "시작 전",
      done: submitted,
    },
    {
      no: "STEP 2",
      title: "현업 인터뷰 Pain Point 분석",
      desc: "인터뷰 파일(녹취록·회의록)을 업로드하면 AI가 부서별·프로세스별 Pain Point를 추출하고 대응 솔루션을 매칭합니다.",
      href: "/arix/interview",
      icon: FileAudio,
      status: hasInterview ? "완료" : "시작 전",
      done: hasInterview,
    },
    {
      no: "STEP 3",
      title: "통합 진단 결과 · 투자 우선순위",
      desc: "자가진단 점수와 Pain Point 분석을 결합해 성숙도 진단, 솔루션 매핑, 투자 우선순위와 AX 로드맵을 제시합니다.",
      href: "/arix/report",
      icon: FileChartColumn,
      status: submitted || hasInterview ? "확인 가능" : "이전 단계 필요",
      done: false,
    },
  ]

  return (
    <div className="flex flex-col gap-6">
      {/* 히어로 */}
      <Card>
        <CardContent className="flex flex-col gap-4 p-6 md:p-8">
          <div>
            <h1 className="text-2xl font-bold tracking-tight md:text-3xl">디지털·AI 전환 수준 진단 (ARIX)</h1>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted-foreground">
              ARIX(AI Readiness Index)는 조직의 리더십·인프라·데이터·보안·비즈니스 적용 역량을 종합 진단하고, 현업
              인터뷰에서 도출된 Pain Point에 대응하는 솔루션과 투자 우선순위, 단계별 실행 로드맵을 제시합니다.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
            {LEVEL_LABELS.map((l, i) => (
              <div
                key={l.lv}
                className={cn("rounded-xl border-2 px-3 py-2.5 text-center", LV_STYLES[i])}
              >
                <div className="text-sm font-bold">Lv{l.lv}</div>
                <div className="text-xs font-medium">{l.name}</div>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1 rounded-xl bg-secondary px-4 py-2.5 text-sm text-secondary-foreground">
            <span>
              총 <b>{TOTAL_QUESTIONS}</b> 문항
            </span>
            <span>약 <b>15분</b> 소요</span>
            <span className="flex items-center gap-1">
              <CheckCircle2 className="size-3.5" /> 자동 저장 · 이어서 하기 지원
            </span>
          </div>
        </CardContent>
      </Card>

      {/* 3단계 프로세스 */}
      <div className="grid gap-4 md:grid-cols-3">
        {steps.map((s) => (
          <Card key={s.no} className="group relative overflow-hidden transition-shadow hover:shadow-md">
            <CardContent className="flex h-full flex-col gap-3 p-5">
              <div className="flex items-center justify-between">
                <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <s.icon className="size-5" />
                </span>
                <Badge variant={s.done ? "default" : "secondary"}>{s.status}</Badge>
              </div>
              <div>
                <div className="text-xs font-semibold tracking-wide text-muted-foreground">{s.no}</div>
                <h2 className="mt-0.5 text-base font-bold">{s.title}</h2>
              </div>
              <p className="flex-1 text-sm leading-relaxed text-muted-foreground">{s.desc}</p>
              <Button
                variant={s.done ? "outline" : "default"}
                className="w-full"
                nativeButton={false}
                render={<Link href={s.href} />}
              >
                {s.done ? "다시 보기" : "시작하기"} <ArrowRight className="size-4" />
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="flex justify-end">
        <Button
          variant="ghost"
          size="sm"
          className="text-muted-foreground"
          onClick={() => {
            if (window.confirm("저장된 진단·인터뷰·결과 데이터를 모두 초기화할까요?")) {
              clearAll()
              refresh()
            }
          }}
        >
          <RotateCcw className="size-3.5" /> 전체 초기화
        </Button>
      </div>
    </div>
  )
}
