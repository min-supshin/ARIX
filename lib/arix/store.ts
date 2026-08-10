"use client"

/**
 * ARIX 진행 상태 저장 (localStorage)
 * 설문 응답·인터뷰 분석·최종 보고서를 브라우저에 임시 저장해
 * '자동 저장 · 이어서 하기'를 지원한다.
 */
import type { AssessmentState, FinalReport, InterviewAnalysis, InterviewSessionMeta } from "./types"

const KEY_ASSESSMENT = "arix.assessment.v1"
const KEY_INTERVIEW = "arix.interview.v1"
const KEY_REPORT = "arix.report.v1"
const KEY_SESSIONS = "arix.sessions.v1"

function read<T>(key: string): T | null {
  if (typeof window === "undefined") return null
  try {
    const raw = window.localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : null
  } catch {
    return null
  }
}

function write(key: string, value: unknown) {
  if (typeof window === "undefined") return
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // 저장 공간 초과 등은 무시 (임시 저장이므로)
  }
}

export const loadAssessment = () => read<AssessmentState>(KEY_ASSESSMENT)
export const saveAssessment = (s: AssessmentState) => write(KEY_ASSESSMENT, s)

export const loadInterview = () => read<InterviewAnalysis>(KEY_INTERVIEW)
export const saveInterview = (a: InterviewAnalysis) => write(KEY_INTERVIEW, a)

export const loadReport = () => read<FinalReport>(KEY_REPORT)
export const saveReport = (r: FinalReport) => write(KEY_REPORT, r)

export const loadSessions = () => read<InterviewSessionMeta[]>(KEY_SESSIONS) ?? []
export const saveSessions = (s: InterviewSessionMeta[]) => write(KEY_SESSIONS, s)

export function clearAll() {
  if (typeof window === "undefined") return
  window.localStorage.removeItem(KEY_ASSESSMENT)
  window.localStorage.removeItem(KEY_INTERVIEW)
  window.localStorage.removeItem(KEY_REPORT)
  window.localStorage.removeItem(KEY_SESSIONS)
}
