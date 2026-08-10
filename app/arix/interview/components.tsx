"use client"

/**
 * 인터뷰 Pain Point 청취 — 공용 UI 조각
 * (목록 페이지와 프로세스 상세 페이지에서 함께 사용)
 */
import { Quote, Sparkles, Wand2 } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { solutionById } from "@/lib/arix/solutions"
import type { PainPoint } from "@/lib/arix/types"
import { cn } from "@/lib/utils"

export const SEVERITY_STYLE: Record<PainPoint["severity"], string> = {
  상: "bg-red-100 text-red-700",
  중: "bg-amber-100 text-amber-700",
  하: "bg-slate-100 text-slate-600",
}

export function SeverityBadge({ severity, prefix = "심각도 " }: { severity: PainPoint["severity"]; prefix?: string }) {
  return (
    <span className={cn("rounded-full px-2 py-0.5 text-xs font-bold", SEVERITY_STYLE[severity])}>
      {prefix}
      {severity}
    </span>
  )
}

function ScoreDots({ value, label, color }: { value: number; label: string; color: string }) {
  return (
    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
      <span>{label}</span>
      <span className="flex gap-0.5">
        {[1, 2, 3, 4, 5].map((i) => (
          <span key={i} className={cn("size-1.5 rounded-full", i <= value ? color : "bg-muted")} />
        ))}
      </span>
      <b className="text-foreground">{value}/5</b>
    </div>
  )
}

/** 프로세스 상세 페이지용 Pain Point 카드 (솔루션 카탈로그 상세 포함) */
export function PainPointDetailCard({ pp, index }: { pp: PainPoint; index: number }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <div className="flex flex-wrap items-center gap-2">
        <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-sm font-black text-primary">
          {index}
        </span>
        <h3 className="text-base font-bold">{pp.title}</h3>
        <SeverityBadge severity={pp.severity} />
      </div>

      <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">{pp.detail}</p>

      {pp.quote ? (
        <blockquote className="mt-3 flex items-start gap-2 rounded-xl border-l-4 border-accent bg-muted/50 px-4 py-3 text-sm italic text-muted-foreground">
          <Quote className="mt-0.5 size-3.5 shrink-0" />“{pp.quote}”
        </blockquote>
      ) : null}

      <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1.5">
        <ScoreDots value={pp.impact} label="업무 영향도" color="bg-red-500" />
        <ScoreDots value={pp.feasibility} label="실행 용이성" color="bg-emerald-500" />
      </div>

      <div className="mt-4 flex flex-col gap-2">
        <span className="text-xs font-bold tracking-wide text-muted-foreground">대응 솔루션</span>
        {pp.solutionIds.map((sid) => {
          const sol = solutionById(sid)
          if (!sol) return null
          return (
            <div key={sid} className="rounded-xl bg-primary/5 p-3.5">
              <div className="flex flex-wrap items-center gap-2">
                <Sparkles className="size-4 shrink-0 text-primary" />
                <span className="text-sm font-bold text-primary">{sol.name}</span>
                <Badge variant="outline" className="text-[10px]">
                  Phase {sol.phase}
                </Badge>
                <Badge variant="secondary" className="text-[10px]">
                  {sol.category}
                </Badge>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{sol.desc}</p>
              <p className="mt-1 text-xs leading-relaxed">
                <b className="text-foreground">기대효과</b>{" "}
                <span className="text-muted-foreground">{pp.expectedEffect || sol.effect}</span>
              </p>
            </div>
          )
        })}
        {pp.customSolution ? (
          <div className="rounded-xl bg-accent/15 p-3.5">
            <div className="flex items-center gap-2">
              <Wand2 className="size-4 shrink-0 text-accent-foreground" />
              <span className="text-sm font-bold">맞춤 제안</span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{pp.customSolution}</p>
          </div>
        ) : null}
        {!pp.solutionIds.length && !pp.customSolution ? (
          <p className="text-xs text-muted-foreground">매칭된 솔루션이 없습니다.</p>
        ) : null}
      </div>
    </div>
  )
}
