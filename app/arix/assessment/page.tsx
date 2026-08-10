"use client"

/**
 * ARIX 자가진단 설문
 * 5점 성숙도 척도(Lv1~Lv5) + 해당없음/모름. 응답은 localStorage에 자동 저장.
 */
import { useEffect, useMemo, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { ArrowRight, CheckCircle2, ChevronDown, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { LEVEL_LABELS, QUESTIONS, STEPS, TOTAL_QUESTIONS, levelsOf, questionsByStep } from "@/lib/arix/questions"
import { loadAssessment, saveAssessment } from "@/lib/arix/store"
import type { AnswerValue, AssessmentState, Question } from "@/lib/arix/types"
import { cn } from "@/lib/utils"

const INDUSTRIES = ["해당없음", "제조 (반도체·전자)", "제조 (일반)", "금융", "유통·소비재", "IT·소프트웨어", "공공", "기타"]

const LV_BTN = [
  "border-red-300 text-red-600 data-[on=true]:bg-red-500 data-[on=true]:border-red-500 data-[on=true]:text-white",
  "border-orange-300 text-orange-600 data-[on=true]:bg-orange-500 data-[on=true]:border-orange-500 data-[on=true]:text-white",
  "border-yellow-300 text-yellow-700 data-[on=true]:bg-yellow-500 data-[on=true]:border-yellow-500 data-[on=true]:text-white",
  "border-blue-300 text-blue-600 data-[on=true]:bg-blue-500 data-[on=true]:border-blue-500 data-[on=true]:text-white",
  "border-emerald-300 text-emerald-600 data-[on=true]:bg-emerald-600 data-[on=true]:border-emerald-600 data-[on=true]:text-white",
]

const EMPTY: AssessmentState = {
  respondent: { company: "", name: "", email: "", industry: "해당없음" },
  answers: {},
}

function QuestionCard({
  q,
  no,
  value,
  onAnswer,
  highlight,
}: {
  q: Question
  no: number
  value: AnswerValue | undefined
  onAnswer: (v: AnswerValue) => void
  highlight: boolean
}) {
  const [showLevels, setShowLevels] = useState(false)
  const levels = levelsOf(q)
  return (
    <Card
      id={`q-${q.id}`}
      className={cn("scroll-mt-40", highlight && value === undefined && "border-red-300 bg-red-50/40")}
    >
      <CardContent className="flex flex-col gap-3 p-4 md:p-5">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 text-sm font-bold text-primary">{no}</span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium leading-relaxed md:text-[15px]">
              {q.text}{" "}
              <Badge variant="outline" className="ml-1 align-middle text-[10px]">
                ARIX
              </Badge>
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">{q.category}</p>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-6">
          {LEVEL_LABELS.map((l, i) => (
            <button
              key={l.lv}
              type="button"
              data-on={value === l.lv}
              onClick={() => onAnswer(l.lv as AnswerValue)}
              className={cn(
                "rounded-xl border-2 bg-card px-1 py-2 text-center transition-colors hover:opacity-90",
                LV_BTN[i],
              )}
            >
              <div className="text-xs font-bold">Lv{l.lv}</div>
              <div className="text-[10px] leading-tight">{l.name}</div>
            </button>
          ))}
          <button
            type="button"
            data-on={value === 0}
            onClick={() => onAnswer(0)}
            className="rounded-xl border-2 border-dashed border-border px-1 py-2 text-center text-muted-foreground transition-colors hover:opacity-90 data-[on=true]:border-solid data-[on=true]:bg-muted-foreground data-[on=true]:text-white"
          >
            <div className="text-[11px] font-semibold leading-tight">해당없음</div>
            <div className="text-[10px] leading-tight">/ 모름</div>
          </button>
        </div>
        <button
          type="button"
          onClick={() => setShowLevels((v) => !v)}
          className="flex items-center gap-1 self-start text-xs font-medium text-blue-600 hover:underline"
        >
          {showLevels ? <ChevronDown className="size-3.5" /> : <ChevronRight className="size-3.5" />} 레벨 설명 보기
        </button>
        {showLevels && (
          <div className="grid gap-1.5 rounded-xl bg-muted/60 p-3 text-xs leading-relaxed sm:grid-cols-1">
            {levels.map((desc, i) => (
              <div key={i} className="flex gap-2">
                <span className={cn("shrink-0 font-bold", ["text-red-500", "text-orange-500", "text-yellow-600", "text-blue-500", "text-emerald-600"][i])}>
                  Lv{i + 1}
                </span>
                <span className="text-muted-foreground">{desc}</span>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

export default function AssessmentPage() {
  const router = useRouter()
  const [state, setState] = useState<AssessmentState>(EMPTY)
  const [step, setStep] = useState(1)
  const [showUnanswered, setShowUnanswered] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const [saved, setSaved] = useState(false)
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    const prev = loadAssessment()
    if (prev) setState({ ...EMPTY, ...prev, respondent: { ...EMPTY.respondent, ...prev.respondent } })
    setLoaded(true)
  }, [])

  // 자동 저장 (300ms 디바운스)
  useEffect(() => {
    if (!loaded) return
    if (saveTimer.current) clearTimeout(saveTimer.current)
    saveTimer.current = setTimeout(() => {
      saveAssessment(state)
      setSaved(true)
    }, 300)
    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current)
    }
  }, [state, loaded])

  const answeredCount = Object.keys(state.answers).length
  const stepQuestions = useMemo(() => questionsByStep(step), [step])
  const firstUnanswered = QUESTIONS.find((q) => state.answers[q.id] === undefined)

  const setAnswer = (id: string, v: AnswerValue) => {
    setSaved(false)
    setState((s) => ({ ...s, answers: { ...s.answers, [id]: v } }))
  }
  const setRespondent = (patch: Partial<AssessmentState["respondent"]>) => {
    setSaved(false)
    setState((s) => ({ ...s, respondent: { ...s.respondent, ...patch } }))
  }

  const jumpToUnanswered = () => {
    if (!firstUnanswered) return
    setStep(firstUnanswered.step)
    setTimeout(() => document.getElementById(`q-${firstUnanswered.id}`)?.scrollIntoView({ behavior: "smooth" }), 60)
  }

  const canSubmit = state.respondent.company.trim() && state.respondent.name.trim() && answeredCount > 0

  const submit = () => {
    const next = { ...state, submittedAt: new Date().toISOString() }
    saveAssessment(next)
    setState(next)
    router.push("/arix/interview")
  }

  return (
    <div className="flex flex-col gap-5">
      {/* 상단 고정 진행 바 */}
      <div className="sticky top-[49px] z-30 -mx-4 border-b border-border bg-background/95 px-4 py-2 backdrop-blur md:-mx-6 md:px-6">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-1.5">
          <div className="flex flex-wrap items-center gap-1">
            {STEPS.map((s) => {
              const qs = questionsByStep(s.step)
              const done = qs.filter((q) => state.answers[q.id] !== undefined).length
              return (
                <button
                  key={s.step}
                  type="button"
                  onClick={() => setStep(s.step)}
                  className={cn(
                    "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                    step === s.step
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-card text-muted-foreground hover:text-foreground",
                  )}
                >
                  Step {s.step}. {s.title} ({done}/{qs.length})
                </button>
              )
            })}
          </div>
          <div className="ml-auto flex items-center gap-3 text-xs">
            <span className="text-muted-foreground">
              전체 {Math.round((answeredCount / TOTAL_QUESTIONS) * 100)}% · {answeredCount}/{TOTAL_QUESTIONS} 응답
            </span>
            {saved && (
              <span className="flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 font-medium text-emerald-600">
                <CheckCircle2 className="size-3" /> 자동 저장됨
              </span>
            )}
            {firstUnanswered && (
              <button type="button" onClick={jumpToUnanswered} className="font-medium text-blue-600 hover:underline">
                미응답 {TOTAL_QUESTIONS - answeredCount}개 · 다음 미응답으로 →
              </button>
            )}
            <label className="flex cursor-pointer items-center gap-1 text-muted-foreground">
              <input
                type="checkbox"
                checked={showUnanswered}
                onChange={(e) => setShowUnanswered(e.target.checked)}
                className="size-3.5 accent-primary"
              />
              미응답 표시
            </label>
          </div>
        </div>
        <div className="mx-auto mt-1.5 h-1 max-w-6xl overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-primary transition-all"
            style={{ width: `${(answeredCount / TOTAL_QUESTIONS) * 100}%` }}
          />
        </div>
      </div>

      {/* 응답자 정보 */}
      <Card>
        <CardContent className="flex flex-col gap-4 p-5 md:p-6">
          <div>
            <h2 className="text-lg font-bold">응답자 정보</h2>
            <p className="text-sm text-muted-foreground">진단을 시작하려면 기본 정보를 입력하세요.</p>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            <label className="flex flex-col gap-1.5 text-sm font-medium">
              회사명 <span className="sr-only">(필수)</span>
              <Input
                value={state.respondent.company}
                onChange={(e) => setRespondent({ company: e.target.value })}
                placeholder="예: 실리콘마이터스"
              />
            </label>
            <label className="flex flex-col gap-1.5 text-sm font-medium">
              응답자 이름
              <Input
                value={state.respondent.name}
                onChange={(e) => setRespondent({ name: e.target.value })}
                placeholder="예: 홍길동"
              />
            </label>
            <label className="flex flex-col gap-1.5 text-sm font-medium">
              이메일
              <Input
                type="email"
                value={state.respondent.email}
                onChange={(e) => setRespondent({ email: e.target.value })}
                placeholder="예: hong@company.com"
              />
            </label>
            <label className="flex flex-col gap-1.5 text-sm font-medium">
              산업 선택
              <select
                value={state.respondent.industry}
                onChange={(e) => setRespondent({ industry: e.target.value })}
                className="h-9 rounded-md border border-input bg-card px-3 text-sm shadow-xs outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {INDUSTRIES.map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            </label>
          </div>
        </CardContent>
      </Card>

      {/* 현재 Step 문항 */}
      <div>
        <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold">
              Step {step}. {STEPS[step - 1].title}
            </h2>
            <p className="text-sm text-muted-foreground">{STEPS[step - 1].desc} — 가장 가까운 수준을 선택하세요.</p>
          </div>
          <Badge variant="secondary">문항 {stepQuestions.length}개</Badge>
        </div>
        <div className="flex flex-col gap-3">
          {stepQuestions.map((q, i) => (
            <QuestionCard
              key={q.id}
              q={q}
              no={i + 1}
              value={state.answers[q.id]}
              onAnswer={(v) => setAnswer(q.id, v)}
              highlight={showUnanswered}
            />
          ))}
        </div>
      </div>

      {/* 하단 이동/제출 */}
      <div className="flex items-center justify-between gap-3 pb-8">
        <Button variant="outline" disabled={step === 1} onClick={() => setStep((s) => Math.max(1, s - 1))}>
          이전 Step
        </Button>
        {step < STEPS.length ? (
          <Button onClick={() => setStep((s) => Math.min(STEPS.length, s + 1))}>
            다음 Step <ArrowRight className="size-4" />
          </Button>
        ) : (
          <div className="flex flex-col items-end gap-1">
            <Button size="lg" disabled={!canSubmit} onClick={submit}>
              진단 제출 → 인터뷰 분석으로 <ArrowRight className="size-4" />
            </Button>
            {!canSubmit && (
              <span className="text-xs text-muted-foreground">회사명·응답자 이름 입력과 1개 이상 응답이 필요합니다.</span>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
