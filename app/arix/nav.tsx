"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { BrainCircuit, ClipboardList, FileAudio, FileChartColumn } from "lucide-react"
import { cn } from "@/lib/utils"

const LINKS = [
  { href: "/arix", label: "진단 홈", icon: BrainCircuit, exact: true },
  { href: "/arix/assessment", label: "1. 자가진단", icon: ClipboardList },
  { href: "/arix/interview", label: "2. 인터뷰 분석", icon: FileAudio },
  { href: "/arix/report", label: "3. 통합 결과", icon: FileChartColumn },
]

export function ArixNav() {
  const pathname = usePathname()
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-card/95 backdrop-blur print:hidden">
      <div className="mx-auto flex w-full max-w-6xl items-center gap-1 overflow-x-auto px-4 py-2 md:px-6">
        <Link href="/arix" className="mr-3 flex shrink-0 items-center gap-2">
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <BrainCircuit className="size-4.5" />
          </span>
          <span className="text-sm font-bold tracking-tight">
            ARIX <span className="hidden text-muted-foreground sm:inline">· AI Readiness Index</span>
          </span>
        </Link>
        <nav className="flex items-center gap-1">
          {LINKS.map(({ href, label, icon: Icon, exact }) => {
            const active = exact ? pathname === href : pathname.startsWith(href)
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                <Icon className="size-4" />
                {label}
              </Link>
            )
          })}
        </nav>
      </div>
    </header>
  )
}
