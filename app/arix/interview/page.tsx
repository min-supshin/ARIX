"use client"

/**
 * ARIX — 현업 Pain Point 청취
 *
 * ① 인터뷰 개요: 부서별 인터뷰 대상자·일시·방식과 자료(파일/텍스트)를 등록
 * ② AI 분석: 등록된 인터뷰 전체를 일괄 분석해 부서별·프로세스별 Pain Point 도출
 * ③ 결과: 부서 카드 → 프로세스를 클릭하면 상세 페이지로 진입
 */
import { useEffect, useMemo, useRef, useState } from "react"
import Link from "next/link"
import {
  ArrowRight,
  Building2,
  CalendarClock,
  ChartPie,
  ChevronRight,
  ClipboardList,
  FileText,
  FileUp,
  ListChecks,
  Loader2,
  Plus,
  Sparkles,
  Trash2,
  TriangleAlert,
  Users,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { SAMPLE_ANALYSIS, SAMPLE_INTERVIEW_TEXT, SAMPLE_SESSIONS } from "@/lib/arix/sample"
import { loadInterview, loadSessions, saveInterview, saveSessions } from "@/lib/arix/store"
import type { InterviewAnalysis, InterviewSessionMeta } from "@/lib/arix/types"
import { cn } from "@/lib/utils"

const METHODS: InterviewSessionMeta["method"][] = ["대면", "화상", "서면", "전화"]

const EMPTY_FORM = {
  department: "",
  interviewees: "",
  date: "",
  method: "대면" as InterviewSessionMeta["method"],
  text: "",
}

export default function InterviewPage() {
  const [sessions, setSessions] = useState<InterviewSessionMeta[]>([])
  const [sessionFiles, setSessionFiles] = useState<Record<string, File[]>>({})
  const [form, setForm] = useState({ ...EMPTY_FORM })
  const [formFiles, setFormFiles] = useState<File[]>([])
  const [showForm, setShowForm] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [analysis, setAnalysis] = useState<InterviewAnalysis | null>(null)
  const [loaded, setLoaded] = useState(false)
  const fileInput = useRef<HTMLInputElement>(null)

  useEffect(() => {
    setSessions(loadSessions())
    setAnalysis(loadInterview())
    setLoaded(true)
  }, [])

  useEffect(() => {
    if (loaded) saveSessions(sessions)
  }, [sessions, loaded])

  const addFormFiles = (list: FileList | null) => {
    if (!list) return
    const ok = Array.from(list).filter((f) => /\.(txt|md|docx|pdf|csv)$/i.test(f.name))
    if (Array.from(list).some((f) => !/\.(txt|md|docx|pdf|csv)$/i.test(f.name)))
      setError("txt · md · docx · pdf · csv 파일만 업로드할 수 있습니다.")
    else setError(null)
    setFormFiles((prev) => [...prev, ...ok].slice(0, 5))
  }

  const addSession = () => {
    if (!form.department.trim()) {
      setError("인터뷰 대상 부서를 입력해 주세요.")
      return
    }
    if (!form.text.trim() && formFiles.length === 0) {
      setError("인터뷰 자료(파일 업로드 또는 내용 붙여넣기)를 추가해 주세요.")
      return
    }
    const id = `iv-${Date.now()}`
    const meta: InterviewSessionMeta = {
      id,
      department: form.department.trim(),
      interviewees: form.interviewees.trim(),
      date: form.date,
      method: form.method,
      text: form.text.trim(),
      fileNames: formFiles.map((f) => f.name),
    }
    setSessions((prev) => [...prev, meta])
    setSessionFiles((prev) => ({ ...prev, [id]: formFiles }))
    setForm({ ...EMPTY_FORM })
    setFormFiles([])
    setShowForm(false)
    setError(null)
  }

  const removeSession = (id: string) => {
    setSessions((prev) => prev.filter((s) => s.id !== id))
    setSessionFiles((prev) => {
      const next = { ...prev }
      delete next[id]
      return next
    })
  }

  const analyzable = sessions.filter((s) => s.text.trim() || (sessionFiles[s.id]?.length ?? 0) > 0)
  const missingFiles = sessions.filter(
    (s) => !s.text.trim() && s.fileNames.length > 0 && !(sessionFiles[s.id]?.length ?? 0),
  )

  const analyze = async () => {
    setBusy(true)
    setError(null)
    try {
      const formData = new FormData()
      formData.set("sessions", JSON.stringify(analyzable))
      for (const s of analyzable) {
        for (const f of sessionFiles[s.id] ?? []) formData.append(`files_${s.id}`, f)
      }
      const res = await fetch("/api/arix/interview", { method: "POST", body: formData })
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
    setSessions(SAMPLE_SESSIONS)
    saveSessions(SAMPLE_SESSIONS)
    saveInterview(sample)
    setAnalysis(sample)
    setError(null)
  }

  const stats = useMemo(() => {
    if (!analysis) return null
    let processes = 0
    let pains = 0
    let high = 0
    let solutions = new Set<string>()
    for (const d of analysis.departments)
      for (const p of d.processes) {
        processes++
        for (const pp of p.painPoints) {
          pains++
          if (pp.severity === "상") high++
          pp.solutionIds.forEach((s) => solutions.add(s))
        }
      }
    return { departments: analysis.departments.length, processes, pains, high, solutions: solutions.size }
  }, [analysis])

  const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" })

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">현업 Pain Point 청취</h1>
        <p className="mt-1 max-w-3xl text-sm text-muted-foreground">
          부서별 인터뷰 개요(대상자·일시·방식)를 등록하고 인터뷰 자료를 첨부하면, AI가 부서별·프로세스별 Pain
          Point를 추출하고 대응 솔루션을 매칭합니다. 결과는 자가진단과 결합되어 통합 결과에 반영됩니다.
        </p>
      </div>

      {/* 섹션 내비게이터 */}
      <nav className="sticky top-[49px] z-30 -mx-4 border-b border-border bg-background/95 px-4 py-2 backdrop-blur md:-mx-6 md:px-6">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => scrollTo("iv-overview")}
            className="flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
          >
            <ClipboardList className="size-3.5" /> 인터뷰 개요
          </button>
          <button
            type="button"
            onClick={() => scrollTo("iv-results")}
            disabled={!analysis}
            className="flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground disabled:pointer-events-none disabled:opacity-40"
          >
            <ListChecks className="size-3.5" /> 분석 결과
          </button>
          {analysis?.departments.map((d, di) => (
            <button
              key={d.name}
              type="button"
              onClick={() => scrollTo(`iv-dept-${di}`)}
              className="rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
            >
              {d.name}
            </button>
          ))}
          {analysis && (
            <Link
              href="/arix/interview/summary"
              className="ml-auto flex items-center gap-1.5 rounded-full bg-primary px-3.5 py-1.5 text-xs font-bold text-primary-foreground transition-opacity hover:opacity-90"
            >
              <ChartPie className="size-3.5" /> 분석 Summary 보기
            </Link>
          )}
        </div>
      </nav>

      {/* ① 인터뷰 개요 */}
      <Card id="iv-overview" className="scroll-mt-28">
        <CardContent className="flex flex-col gap-4 p-5 md:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold">인터뷰 개요</h2>
              <p className="text-xs text-muted-foreground">부서별 인터뷰 대상자·일시·자료를 등록하세요.</p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => setShowForm((v) => !v)}>
                <Plus className="size-4" /> 인터뷰 추가
              </Button>
            </div>
          </div>

          {sessions.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-xs text-muted-foreground">
                    <th className="py-2 pr-3 font-semibold">No</th>
                    <th className="py-2 pr-3 font-semibold">부서</th>
                    <th className="py-2 pr-3 font-semibold">인터뷰 대상자</th>
                    <th className="py-2 pr-3 font-semibold">일시</th>
                    <th className="py-2 pr-3 font-semibold">방식</th>
                    <th className="py-2 pr-3 font-semibold">자료</th>
                    <th className="py-2 font-semibold" />
                  </tr>
                </thead>
                <tbody>
                  {sessions.map((s, i) => (
                    <tr key={s.id} className="border-b border-border/60">
                      <td className="py-2.5 pr-3 text-muted-foreground">{i + 1}</td>
                      <td className="py-2.5 pr-3 font-bold">{s.department}</td>
                      <td className="py-2.5 pr-3">{s.interviewees || <span className="text-muted-foreground">—</span>}</td>
                      <td className="py-2.5 pr-3 text-muted-foreground">{s.date ? s.date.replace("T", " ") : "—"}</td>
                      <td className="py-2.5 pr-3">
                        <Badge variant="secondary" className="text-[10px]">
                          {s.method}
                        </Badge>
                      </td>
                      <td className="py-2.5 pr-3">
                        <div className="flex flex-wrap items-center gap-1 text-xs text-muted-foreground">
                          {s.fileNames.map((n, j) => (
                            <span key={j} className="flex items-center gap-1 rounded-md bg-secondary px-1.5 py-0.5">
                              <FileText className="size-3" /> {n}
                            </span>
                          ))}
                          {s.text ? <span className="rounded-md bg-secondary px-1.5 py-0.5">텍스트 기록</span> : null}
                        </div>
                      </td>
                      <td className="py-2.5 text-right">
                        <button type="button" onClick={() => removeSession(s.id)} aria-label="삭제">
                          <Trash2 className="size-4 text-muted-foreground hover:text-destructive" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="rounded-xl border-2 border-dashed border-border bg-muted/30 p-6 text-center text-sm text-muted-foreground">
              등록된 인터뷰가 없습니다. <b>인터뷰 추가</b>로 부서별 인터뷰를 등록하거나,{" "}
              <button type="button" onClick={useSample} className="font-medium text-blue-600 hover:underline">
                샘플 데이터로 전체 흐름 보기
              </button>
              를 눌러보세요.
            </div>
          )}

          {missingFiles.length > 0 && (
            <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
              {missingFiles.map((s) => s.department).join(", ")} 인터뷰의 첨부 파일은 브라우저 새로고침으로 유실되어
              분석에서 제외됩니다. 다시 분석하려면 해당 인터뷰를 삭제 후 파일과 함께 재등록해 주세요.
            </p>
          )}

          {/* 인터뷰 추가 폼 */}
          {showForm && (
            <div className="rounded-2xl border border-primary/30 bg-primary/[0.03] p-4 md:p-5">
              <h3 className="text-sm font-bold">새 인터뷰 등록</h3>
              <div className="mt-3 grid gap-3 md:grid-cols-2">
                <label className="flex flex-col gap-1.5 text-sm font-medium">
                  인터뷰 대상 부서 *
                  <Input
                    value={form.department}
                    onChange={(e) => setForm((f) => ({ ...f, department: e.target.value }))}
                    placeholder="예: 영업관리"
                  />
                </label>
                <label className="flex flex-col gap-1.5 text-sm font-medium">
                  인터뷰 대상자
                  <Input
                    value={form.interviewees}
                    onChange={(e) => setForm((f) => ({ ...f, interviewees: e.target.value }))}
                    placeholder="예: 김OO 팀장, 박OO 과장"
                  />
                </label>
                <label className="flex flex-col gap-1.5 text-sm font-medium">
                  인터뷰 일시
                  <Input
                    type="datetime-local"
                    value={form.date}
                    onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
                  />
                </label>
                <label className="flex flex-col gap-1.5 text-sm font-medium">
                  인터뷰 방식
                  <select
                    value={form.method}
                    onChange={(e) => setForm((f) => ({ ...f, method: e.target.value as InterviewSessionMeta["method"] }))}
                    className="h-9 rounded-md border border-input bg-card px-3 text-sm shadow-xs outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {METHODS.map((m) => (
                      <option key={m}>{m}</option>
                    ))}
                  </select>
                </label>
                <div className="flex flex-col gap-1.5 text-sm font-medium">
                  인터뷰 파일
                  <button
                    type="button"
                    onClick={() => fileInput.current?.click()}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault()
                      addFormFiles(e.dataTransfer.files)
                    }}
                    className="flex min-h-24 flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-border bg-card p-3 text-xs font-normal text-muted-foreground transition-colors hover:border-primary/50"
                  >
                    <FileUp className="size-5" />
                    클릭 또는 드래그로 추가 (txt · md · docx · pdf · csv)
                  </button>
                  <input
                    ref={fileInput}
                    type="file"
                    multiple
                    accept=".txt,.md,.docx,.pdf,.csv"
                    className="hidden"
                    onChange={(e) => {
                      addFormFiles(e.target.files)
                      e.target.value = ""
                    }}
                  />
                  {formFiles.length > 0 && (
                    <ul className="flex flex-col gap-1 font-normal">
                      {formFiles.map((f, i) => (
                        <li key={i} className="flex items-center gap-2 rounded-lg bg-secondary px-2.5 py-1 text-xs">
                          <FileText className="size-3.5 shrink-0" />
                          <span className="min-w-0 flex-1 truncate">{f.name}</span>
                          <button type="button" onClick={() => setFormFiles((p) => p.filter((_, j) => j !== i))}>
                            <Trash2 className="size-3.5 text-muted-foreground hover:text-destructive" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                <label className="flex flex-col gap-1.5 text-sm font-medium">
                  <span className="flex items-center justify-between">
                    또는 인터뷰 내용 붙여넣기
                    <button
                      type="button"
                      onClick={() => setForm((f) => ({ ...f, text: SAMPLE_INTERVIEW_TEXT }))}
                      className="text-xs font-medium text-blue-600 hover:underline"
                    >
                      샘플 원문 불러오기
                    </button>
                  </span>
                  <Textarea
                    value={form.text}
                    onChange={(e) => setForm((f) => ({ ...f, text: e.target.value }))}
                    placeholder="인터뷰 녹취록·회의록 내용…"
                    className="min-h-24 flex-1 text-sm font-normal"
                  />
                </label>
              </div>
              <div className="mt-3 flex gap-2">
                <Button size="sm" onClick={addSession}>
                  <Plus className="size-4" /> 개요에 등록
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    setShowForm(false)
                    setError(null)
                  }}
                >
                  취소
                </Button>
              </div>
            </div>
          )}

          {error && (
            <p className="flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
              <TriangleAlert className="size-4 shrink-0" /> {error}
            </p>
          )}

          {/* ② 분석 실행 */}
          <div className="flex flex-wrap items-center gap-2 border-t border-border pt-4">
            <Button onClick={analyze} disabled={busy || analyzable.length === 0}>
              {busy ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />}
              {busy
                ? "AI 분석 중… (최대 1~2분)"
                : `등록된 인터뷰 ${analyzable.length}건 AI Pain Point 분석`}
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

      {/* ③ 분석 결과 */}
      {analysis && stats && (
        <div id="iv-results" className="flex scroll-mt-28 flex-col gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-bold">Pain Point 분석 결과</h2>
            <Badge variant={analysis.source === "llm" ? "default" : "outline"}>
              {analysis.source === "llm" ? "AI 분석" : "샘플 데이터"}
            </Badge>
            <span className="text-xs text-muted-foreground">
              {analysis.analyzedAt ? new Date(analysis.analyzedAt).toLocaleString("ko-KR") : ""}
            </span>
          </div>

          {/* KPI 요약 */}
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
            {[
              { label: "인터뷰 부서", value: stats.departments, unit: "개" },
              { label: "분석 프로세스", value: stats.processes, unit: "개" },
              { label: "Pain Point", value: stats.pains, unit: "건" },
              { label: "심각도 상", value: stats.high, unit: "건", accent: true },
              { label: "매칭 솔루션", value: stats.solutions, unit: "종" },
            ].map((k) => (
              <div key={k.label} className="rounded-xl border border-border bg-card px-4 py-3 text-center">
                <div className={cn("text-2xl font-black", k.accent ? "text-red-600" : "text-primary")}>
                  {k.value}
                  <span className="text-sm font-bold text-muted-foreground">{k.unit}</span>
                </div>
                <div className="text-xs text-muted-foreground">{k.label}</div>
              </div>
            ))}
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

          {/* 부서 카드 → 프로세스 클릭 시 상세 진입 */}
          {analysis.departments.map((dept, di) => (
            <Card key={dept.name} id={`iv-dept-${di}`} className="scroll-mt-28">
              <CardContent className="flex flex-col gap-4 p-5">
                <div className="flex flex-col gap-2 border-b border-border pb-3 md:flex-row md:items-start md:justify-between">
                  <div className="flex items-start gap-3">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <Building2 className="size-5" />
                    </span>
                    <div>
                      <h3 className="text-base font-bold">{dept.name}</h3>
                      <p className="text-sm text-muted-foreground">{dept.summary}</p>
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-col gap-1 text-xs text-muted-foreground md:items-end">
                    {dept.interviewees ? (
                      <span className="flex items-center gap-1.5">
                        <Users className="size-3.5" /> {dept.interviewees}
                      </span>
                    ) : null}
                    {dept.interviewDate ? (
                      <span className="flex items-center gap-1.5">
                        <CalendarClock className="size-3.5" /> {dept.interviewDate.replace("T", " ")}
                        {dept.method ? ` · ${dept.method}` : ""}
                      </span>
                    ) : null}
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  {dept.processes.map((proc, pi) => {
                    const high = proc.painPoints.filter((p) => p.severity === "상").length
                    const solCount = new Set(proc.painPoints.flatMap((p) => p.solutionIds)).size
                    return (
                      <Link
                        key={proc.name}
                        href={`/arix/interview/process/${di}-${pi}`}
                        className="group flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-3 transition-colors hover:border-primary/40 hover:bg-primary/[0.03]"
                      >
                        <span className="rounded-md bg-secondary px-2 py-0.5 text-xs font-semibold text-secondary-foreground">
                          프로세스
                        </span>
                        <span className="min-w-0 flex-1 truncate text-sm font-bold group-hover:text-primary">
                          {proc.name}
                        </span>
                        <span className="flex shrink-0 items-center gap-2 text-xs text-muted-foreground">
                          {high > 0 && (
                            <span className="rounded-full bg-red-100 px-2 py-0.5 font-bold text-red-700">
                              심각도 상 {high}
                            </span>
                          )}
                          <span>Pain Point {proc.painPoints.length}건</span>
                          <span className="hidden md:inline">· 솔루션 {solCount}종</span>
                        </span>
                        <ChevronRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                      </Link>
                    )
                  })}
                </div>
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
