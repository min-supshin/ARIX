"use client"

/**
 * ARIX 인터뷰 Pain Point 분석
 * 인터뷰 파일 업로드(txt/md/docx/pdf) 또는 원문 붙여넣기 → AI 분석 →
 * 부서별·프로세스별 Pain Point + 대응 솔루션 매칭 결과 표시.
 */
import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import {
  ArrowRight,
  Building2,
  FileText,
  FileUp,
  Loader2,
  Quote,
  Sparkles,
  Trash2,
  TriangleAlert,
  Wand2,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { SAMPLE_ANALYSIS, SAMPLE_INTERVIEW_TEXT } from "@/lib/arix/sample"
import { solutionById } from "@/lib/arix/solutions"
import { loadInterview, saveInterview } from "@/lib/arix/store"
import type { InterviewAnalysis, PainPoint } from "@/lib/arix/types"
import { cn } from "@/lib/utils"

const SEVERITY_STYLE: Record<PainPoint["severity"], string> = {
  상: "bg-red-100 text-red-700",
  중: "bg-amber-100 text-amber-700",
  하: "bg-slate-100 text-slate-600",
}

function PainPointCard({ pp }: { pp: PainPoint }) {
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className={cn("rounded-full px-2 py-0.5 text-xs font-bold", SEVERITY_STYLE[pp.severity])}>
          심각도 {pp.severity}
        </span>
        <h4 className="text-sm font-bold">{pp.title}</h4>
        <span className="ml-auto text-xs text-muted-foreground">
          영향도 {pp.impact}/5 · 실행용이성 {pp.feasibility}/5
        </span>
      </div>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{pp.detail}</p>
      {pp.quote ? (
        <p className="mt-2 flex items-start gap-1.5 rounded-lg bg-muted/60 px-3 py-2 text-xs italic text-muted-foreground">
          <Quote className="mt-0.5 size-3 shrink-0" /> “{pp.quote}”
        </p>
      ) : null}
      <div className="mt-3 flex flex-col gap-1.5">
        {pp.solutionIds.map((sid) => {
          const sol = solutionById(sid)
          if (!sol) return null
          return (
            <div key={sid} className="flex flex-wrap items-center gap-2 rounded-lg bg-primary/5 px-3 py-2">
              <Sparkles className="size-3.5 shrink-0 text-primary" />
              <span className="text-xs font-semibold text-primary">{sol.name}</span>
              <Badge variant="outline" className="text-[10px]">
                Phase {sol.phase}
              </Badge>
              <span className="w-full text-xs text-muted-foreground sm:w-auto sm:flex-1">{sol.effect}</span>
            </div>
          )
        })}
        {pp.customSolution ? (
          <div className="flex flex-wrap items-center gap-2 rounded-lg bg-accent/20 px-3 py-2">
            <Wand2 className="size-3.5 shrink-0 text-accent-foreground" />
            <span className="text-xs font-semibold">맞춤 제안</span>
            <span className="w-full text-xs text-muted-foreground sm:w-auto sm:flex-1">{pp.customSolution}</span>
          </div>
        ) : null}
      </div>
    </div>
  )
}

export default function InterviewPage() {
  const [files, setFiles] = useState<File[]>([])
  const [text, setText] = useState("")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [analysis, setAnalysis] = useState<InterviewAnalysis | null>(null)
  const fileInput = useRef<HTMLInputElement>(null)

  useEffect(() => {
    setAnalysis(loadInterview())
  }, [])

  const addFiles = (list: FileList | null) => {
    if (!list) return
    const ok = Array.from(list).filter((f) => /\.(txt|md|docx|pdf|csv)$/i.test(f.name))
    setFiles((prev) => [...prev, ...ok].slice(0, 5))
    if (Array.from(list).some((f) => !/\.(txt|md|docx|pdf|csv)$/i.test(f.name)))
      setError("txt · md · docx · pdf · csv 파일만 업로드할 수 있습니다.")
    else setError(null)
  }

  const analyze = async () => {
    setBusy(true)
    setError(null)
    try {
      const form = new FormData()
      if (text.trim()) form.set("text", text.trim())
      for (const f of files) form.append("files", f)
      const res = await fetch("/api/arix/interview", { method: "POST", body: form })
      const data = await res.json()
      if (!res.ok) {
        setError(data.message ?? "분석에 실패했습니다.")
        return
      }
      saveInterview(data.analysis)
      setAnalysis(data.analysis)
    } catch (e) {
      setError(e instanceof Error ? e.message : "네트워크 오류가 발생했습니다.")
    } finally {
      setBusy(false)
    }
  }

  const useSample = () => {
    const sample = { ...SAMPLE_ANALYSIS, analyzedAt: new Date().toISOString() }
    saveInterview(sample)
    setAnalysis(sample)
    setError(null)
  }

  const totalPains = analysis
    ? analysis.departments.reduce((n, d) => n + d.processes.reduce((m, p) => m + p.painPoints.length, 0), 0)
    : 0

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">현업 인터뷰 Pain Point 분석</h1>
        <p className="mt-1 max-w-3xl text-sm text-muted-foreground">
          현업 부서 인터뷰 파일(녹취록·회의록)을 업로드하거나 내용을 붙여넣으면, AI가 부서별·프로세스별 Pain Point를
          추출하고 대응 솔루션을 매칭합니다. 결과는 자가진단과 결합되어 통합 결과에 반영됩니다.
        </p>
      </div>

      {/* 입력 영역 */}
      <Card>
        <CardContent className="flex flex-col gap-4 p-5 md:p-6">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="flex flex-col gap-2">
              <span className="text-sm font-semibold">① 인터뷰 파일 업로드</span>
              <button
                type="button"
                onClick={() => fileInput.current?.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault()
                  addFiles(e.dataTransfer.files)
                }}
                className="flex min-h-32 flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border bg-muted/40 p-4 text-sm text-muted-foreground transition-colors hover:border-primary/50 hover:bg-muted/70"
              >
                <FileUp className="size-6" />
                <span>
                  클릭 또는 드래그로 파일 추가 <br />
                  <span className="text-xs">txt · md · docx · pdf · csv (최대 5개, 15MB)</span>
                </span>
              </button>
              <input
                ref={fileInput}
                type="file"
                multiple
                accept=".txt,.md,.docx,.pdf,.csv"
                className="hidden"
                onChange={(e) => {
                  addFiles(e.target.files)
                  e.target.value = ""
                }}
              />
              {files.length > 0 && (
                <ul className="flex flex-col gap-1">
                  {files.map((f, i) => (
                    <li key={i} className="flex items-center gap-2 rounded-lg bg-secondary px-3 py-1.5 text-xs">
                      <FileText className="size-3.5 shrink-0" />
                      <span className="min-w-0 flex-1 truncate">{f.name}</span>
                      <span className="text-muted-foreground">{Math.ceil(f.size / 1024)}KB</span>
                      <button type="button" onClick={() => setFiles((p) => p.filter((_, j) => j !== i))}>
                        <Trash2 className="size-3.5 text-muted-foreground hover:text-destructive" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold">② 또는 인터뷰 내용 붙여넣기</span>
                <button
                  type="button"
                  onClick={() => setText(SAMPLE_INTERVIEW_TEXT)}
                  className="text-xs font-medium text-blue-600 hover:underline"
                >
                  샘플 인터뷰 불러오기
                </button>
              </div>
              <Textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="인터뷰 녹취록·회의록 내용을 붙여넣으세요…"
                className="min-h-32 flex-1 text-sm"
              />
            </div>
          </div>

          {error && (
            <p className="flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
              <TriangleAlert className="size-4 shrink-0" /> {error}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-2">
            <Button onClick={analyze} disabled={busy || (files.length === 0 && !text.trim())}>
              {busy ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />}
              {busy ? "AI 분석 중… (최대 1~2분)" : "AI Pain Point 분석 실행"}
            </Button>
            <Button variant="outline" onClick={useSample} disabled={busy}>
              샘플 분석 결과 보기 (API 키 불필요)
            </Button>
            {analysis && (
              <Button variant="ghost" className="ml-auto text-primary" nativeButton={false} render={<Link href="/arix/report" />}>
                통합 결과 보기 <ArrowRight className="size-4" />
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* 분석 결과 */}
      {analysis && (
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-bold">분석 결과</h2>
            <Badge variant="secondary">
              {analysis.departments.length}개 부서 · Pain Point {totalPains}건
            </Badge>
            <Badge variant={analysis.source === "llm" ? "default" : "outline"}>
              {analysis.source === "llm" ? "AI 분석" : "샘플 데이터"}
            </Badge>
            <span className="text-xs text-muted-foreground">
              {analysis.sourceFiles.join(", ")}
              {analysis.analyzedAt ? ` · ${new Date(analysis.analyzedAt).toLocaleString("ko-KR")}` : ""}
            </span>
          </div>

          <Card>
            <CardContent className="p-5">
              <h3 className="text-sm font-bold">회사 현황 요약</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{analysis.companyContext}</p>
              {analysis.crossCutting.length > 0 && (
                <>
                  <h3 className="mt-4 text-sm font-bold">전사 공통 이슈</h3>
                  <ul className="mt-1.5 flex flex-col gap-1">
                    {analysis.crossCutting.map((c, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                        <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-accent" /> {c}
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </CardContent>
          </Card>

          {analysis.departments.map((dept) => (
            <Card key={dept.name}>
              <CardContent className="flex flex-col gap-4 p-5">
                <div className="flex items-start gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Building2 className="size-5" />
                  </span>
                  <div>
                    <h3 className="text-base font-bold">{dept.name}</h3>
                    <p className="text-sm text-muted-foreground">{dept.summary}</p>
                  </div>
                </div>
                {dept.processes.map((proc) => (
                  <div key={proc.name} className="flex flex-col gap-2">
                    <h4 className="flex items-center gap-2 text-sm font-semibold">
                      <span className="rounded-md bg-secondary px-2 py-0.5 text-xs">프로세스</span>
                      {proc.name}
                    </h4>
                    <div className="grid gap-2 lg:grid-cols-2">
                      {proc.painPoints.map((pp) => (
                        <PainPointCard key={pp.id} pp={pp} />
                      ))}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          ))}

          <div className="flex justify-end pb-8">
            <Button size="lg" nativeButton={false} render={<Link href="/arix/report" />}>
              자가진단과 결합해 통합 결과 보기 <ArrowRight className="size-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
