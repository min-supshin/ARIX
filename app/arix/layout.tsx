import type { Metadata } from "next"
import type { ReactNode } from "react"
import { ArixNav } from "./nav"

export const metadata: Metadata = {
  title: "ARIX — 디지털·AI 전환 수준 진단",
  description:
    "ARIX(AI Readiness Index): 기업의 AI 준비 정도를 진단하고, 현업 Pain Point에 맞는 솔루션과 투자 우선순위를 제시합니다.",
}

export default function ArixLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-svh bg-background">
      <ArixNav />
      <main className="mx-auto w-full max-w-6xl px-4 py-6 md:px-6">{children}</main>
    </div>
  )
}
