/**
 * ARIX 진단 문항 뱅크
 *
 * 5점 성숙도 척도(Lv1 미도입 ~ Lv5 지능화·최적화) 기반 자가진단.
 * Step 1 기본준비 → Step 2 기본 진단(5대 영역) → Step 3 심화 진단
 * → Step 4 DX 프로세스 → Step 5 산업특화·제조
 */
import type { AreaMeta, Question, StepMeta } from "./types"

export const LEVEL_LABELS = [
  { lv: 1, name: "미도입", color: "red" },
  { lv: 2, name: "인식·계획", color: "orange" },
  { lv: 3, name: "부분도입", color: "yellow" },
  { lv: 4, name: "전사확산", color: "blue" },
  { lv: 5, name: "지능화·최적화", color: "green" },
] as const

export const AREAS: AreaMeta[] = [
  {
    id: "leadership",
    no: "01",
    name: "리더십·거버넌스·인적자원",
    short: "리더십",
    desc: "AI 전략·비전 제시, 경영진 참여 및 의사결정 구조, AI 인재 확보·역량 개발",
  },
  {
    id: "tech",
    no: "02",
    name: "기술 및 인프라",
    short: "기술·인프라",
    desc: "AI/ML 개발 환경, 운영 인프라(클라우드·서버·네트워크), 데이터 파이프라인·API·자동화 구조",
  },
  {
    id: "data",
    no: "03",
    name: "데이터 관리",
    short: "데이터",
    desc: "데이터 품질 관리 체계, 수집·저장·가공 프로세스, 데이터 거버넌스 정책",
  },
  {
    id: "security",
    no: "04",
    name: "AI 보안 및 컴플라이언스",
    short: "보안",
    desc: "AI 윤리 원칙·정책, AI 리스크 관리 프로세스, AI 모델 보안·위협 대응",
  },
  {
    id: "business",
    no: "05",
    name: "비즈니스 적용",
    short: "비즈니스",
    desc: "AI 활용 사례·실제 적용 수준, 현업 조직 활용도, 지속가능한 AI 확산 전략",
  },
]

export const STEPS: StepMeta[] = [
  { step: 1, title: "기본준비 진단", desc: "AI 활용을 위한 기본 환경·정책 준비 수준" },
  { step: 2, title: "기본 진단", desc: "5대 영역(리더십·기술·데이터·보안·비즈니스) 성숙도" },
  { step: 3, title: "심화 진단", desc: "Enterprise AI · 데이터 허브 · Agent 활용 수준" },
  { step: 4, title: "DX 프로세스", desc: "부서별 업무 프로세스의 디지털화·자동화 수준" },
  { step: 5, title: "산업특화 · 제조", desc: "산업(제조·반도체 등) 특화 AI 적용 수준" },
]

const GENERIC_LEVELS: [string, string, string, string, string] = [
  "관련 활동이나 계획이 전혀 없음",
  "필요성을 인식하고 있으며 도입을 검토·계획 중",
  "일부 부서·업무에서 시범적으로 도입·운영 중",
  "전사적으로 확산되어 표준 프로세스로 정착",
  "데이터 기반으로 지속 최적화되며 지능형 자동화 수준에 도달",
]

export function levelsOf(q: Question): [string, string, string, string, string] {
  return q.levels ?? GENERIC_LEVELS
}

export const QUESTIONS: Question[] = [
  // ───────────────── Step 1. 기본준비 진단 (9) ─────────────────
  {
    id: "s1q1",
    step: 1,
    area: "security",
    category: "기본환경",
    text: "기업의 보안 정책 하에서, 직원들이 ChatGPT 등 외부 Public LLM 서비스를 업무에 활용할 수 있도록 허용하고 있습니까?",
    levels: [
      "외부 LLM 사용이 전면 금지되어 있거나 정책 자체가 없음",
      "일부 직원이 비공식적으로 사용하며, 허용 여부 검토 중",
      "가이드라인 하에 일부 부서·업무에 제한적으로 허용",
      "전사 보안 가이드라인 기반으로 공식 허용·관리",
      "사용 로그·데이터 유출 통제와 함께 활용도를 측정·최적화",
    ],
  },
  {
    id: "s1q2",
    step: 1,
    area: "tech",
    category: "기본환경",
    text: "회사가 자체적인 LLM 리소스(Private LLM, 클라우드 LLM 등)와 정책 하에, 직원들이 안전하게 사용할 수 있는 '사내용 챗(Chat) 서비스'를 제공하고 있습니까?",
    levels: [
      "사내용 챗 서비스가 없음",
      "도입 필요성을 검토하고 있으며 PoC 계획 수립 중",
      "일부 부서 대상 파일럿 형태로 제공 중",
      "전 임직원에게 사내 챗 서비스 제공·운영",
      "사내 데이터(RAG)·업무 시스템과 연동된 지능형 챗으로 고도화",
    ],
  },
  {
    id: "s1q3",
    step: 1,
    area: "leadership",
    category: "기본환경",
    text: "전사 AI 전략을 총괄하는 C-level 임원(CAIO 등) 또는 공식적인 AI 전담 조직이 존재하며, 해당 조직에 LLM 특화 전문 인력이 포함되어 있습니까?",
    levels: [
      "AI 전담 임원·조직이 없음",
      "TF 구성 또는 전담 조직 신설을 검토 중",
      "겸직 형태의 담당자 또는 소규모 TF 운영 중",
      "공식 AI 전담 조직과 책임 임원이 지정되어 운영",
      "전담 조직에 LLM 특화 인력을 갖추고 전사 AX를 리딩",
    ],
  },
  {
    id: "s1q4",
    step: 1,
    area: "leadership",
    category: "기본환경",
    text: "AI 도입·운영을 위한 전사 차원의 예산이 편성되어 있으며, 투자 우선순위가 경영 계획에 반영되어 있습니까?",
  },
  {
    id: "s1q5",
    step: 1,
    area: "leadership",
    category: "기본환경",
    text: "임직원 대상 AI 리터러시 교육(생성형 AI 활용법, 프롬프트 작성 등)이 체계적으로 제공되고 있습니까?",
  },
  {
    id: "s1q6",
    step: 1,
    area: "data",
    category: "기본환경",
    text: "주요 업무 데이터(매출·생산·고객 등)에 직원들이 필요할 때 접근·조회할 수 있는 체계(DW, BI 등)가 마련되어 있습니까?",
  },
  {
    id: "s1q7",
    step: 1,
    area: "security",
    category: "기본환경",
    text: "AI 활용 시 기밀·개인정보 보호를 위한 데이터 사용 기준과 보안 가이드라인이 수립되어 있습니까?",
  },
  {
    id: "s1q8",
    step: 1,
    area: "business",
    category: "기본환경",
    text: "경영진이 생성형 AI의 비즈니스 활용 가능성을 이해하고 있으며, AX(AI Transformation)에 대한 전사적 공감대가 형성되어 있습니까?",
  },
  {
    id: "s1q9",
    step: 1,
    area: "business",
    category: "기본환경",
    text: "AI 관련 PoC(개념검증) 또는 파일럿 프로젝트를 수행해 본 경험이 있으며, 그 결과가 조직 내에 공유되고 있습니까?",
  },

  // ───────────────── Step 2. 기본 진단 (25) ─────────────────
  // 01 리더십·거버넌스·인적자원
  {
    id: "s2q1",
    step: 2,
    area: "leadership",
    category: "리더십·거버넌스·인적자원",
    text: "전사 AI 전략과 비전이 명문화되어 있으며, 사업 전략과 연계된 AI 로드맵이 수립되어 있습니까?",
  },
  {
    id: "s2q2",
    step: 2,
    area: "leadership",
    category: "리더십·거버넌스·인적자원",
    text: "AI 관련 주요 의사결정(투자·도입·중단)을 담당하는 공식적인 거버넌스 체계(위원회 등)가 운영되고 있습니까?",
  },
  {
    id: "s2q3",
    step: 2,
    area: "leadership",
    category: "리더십·거버넌스·인적자원",
    text: "AI·데이터 전문 인력을 확보하기 위한 채용·육성 계획이 실행되고 있습니까?",
  },
  {
    id: "s2q4",
    step: 2,
    area: "leadership",
    category: "리더십·거버넌스·인적자원",
    text: "현업 부서에 AI 활용을 주도하는 챔피언(리더)이 지정되어 있으며, 부서별 역할과 책임이 정의되어 있습니까?",
  },
  {
    id: "s2q5",
    step: 2,
    area: "leadership",
    category: "리더십·거버넌스·인적자원",
    text: "AI 도입 성과를 측정하는 KPI(절감 시간, 처리량, 오류율 등)가 정의되어 있고 정기적으로 관리되고 있습니까?",
  },
  // 02 기술 및 인프라
  {
    id: "s2q6",
    step: 2,
    area: "tech",
    category: "기술 및 인프라",
    text: "AI/ML 모델을 개발·실험할 수 있는 개발 환경(클라우드, GPU, 개발 도구)이 구축되어 있습니까?",
  },
  {
    id: "s2q7",
    step: 2,
    area: "tech",
    category: "기술 및 인프라",
    text: "AI 서비스를 안정적으로 운영할 수 있는 인프라(클라우드·서버·네트워크)가 확보되어 있습니까?",
  },
  {
    id: "s2q8",
    step: 2,
    area: "tech",
    category: "기술 및 인프라",
    text: "시스템 간 데이터가 자동으로 흐를 수 있는 데이터 파이프라인·API 연동 구조가 갖추어져 있습니까?",
  },
  {
    id: "s2q9",
    step: 2,
    area: "tech",
    category: "기술 및 인프라",
    text: "반복 업무를 자동화하는 도구(RPA, 워크플로우 자동화 등)가 도입되어 활용되고 있습니까?",
  },
  {
    id: "s2q10",
    step: 2,
    area: "tech",
    category: "기술 및 인프라",
    text: "ERP·그룹웨어 등 핵심 업무 시스템이 AI 서비스와 연동 가능한 구조(API 제공 등)로 운영되고 있습니까?",
  },
  // 03 데이터 관리
  {
    id: "s2q11",
    step: 2,
    area: "data",
    category: "데이터 관리",
    text: "핵심 업무 데이터가 표준화된 형식으로 수집·저장되고 있으며, 중복·불일치가 관리되고 있습니까?",
  },
  {
    id: "s2q12",
    step: 2,
    area: "data",
    category: "데이터 관리",
    text: "부서별로 분산된 데이터를 통합 조회·분석할 수 있는 데이터 마트/DW가 구축되어 있습니까?",
  },
  {
    id: "s2q13",
    step: 2,
    area: "data",
    category: "데이터 관리",
    text: "데이터 소유자(Owner)·관리 기준·품질 지표 등 데이터 거버넌스 정책이 수립되어 있습니까?",
  },
  {
    id: "s2q14",
    step: 2,
    area: "data",
    category: "데이터 관리",
    text: "비정형 데이터(문서·이메일·PDF 등)가 검색·활용 가능한 형태로 관리되고 있습니까?",
  },
  {
    id: "s2q15",
    step: 2,
    area: "data",
    category: "데이터 관리",
    text: "리포트·현황 집계가 수작업(엑셀 재가공) 없이 자동으로 생성되는 체계가 마련되어 있습니까?",
  },
  // 04 AI 보안 및 컴플라이언스
  {
    id: "s2q16",
    step: 2,
    area: "security",
    category: "AI 보안 및 컴플라이언스",
    text: "AI 활용에 관한 윤리 원칙과 사용 정책(AUP)이 제정되어 임직원에게 공유되고 있습니까?",
  },
  {
    id: "s2q17",
    step: 2,
    area: "security",
    category: "AI 보안 및 컴플라이언스",
    text: "AI 도입·운영 과정의 리스크(오작동, 편향, 데이터 유출)를 식별·관리하는 프로세스가 있습니까?",
  },
  {
    id: "s2q18",
    step: 2,
    area: "security",
    category: "AI 보안 및 컴플라이언스",
    text: "외부 AI 서비스 이용 시 기밀 데이터 전송을 통제하는 기술적 장치(필터링, 접근통제)가 마련되어 있습니까?",
  },
  {
    id: "s2q19",
    step: 2,
    area: "security",
    category: "AI 보안 및 컴플라이언스",
    text: "AI 활용 로그(프롬프트·결과물)가 기록·관리되어 감사 추적(Audit Trail)이 가능합니까?",
  },
  {
    id: "s2q20",
    step: 2,
    area: "security",
    category: "AI 보안 및 컴플라이언스",
    text: "산업별 규제(개인정보·회계·내부통제 등)에 대응하는 AI 컴플라이언스 점검 체계가 운영되고 있습니까?",
  },
  // 05 비즈니스 적용
  {
    id: "s2q21",
    step: 2,
    area: "business",
    category: "비즈니스 적용",
    text: "실제 업무에 AI가 적용되어 성과(시간 절감, 품질 향상)를 내고 있는 사례가 있습니까?",
  },
  {
    id: "s2q22",
    step: 2,
    area: "business",
    category: "비즈니스 적용",
    text: "현업 부서 구성원들이 일상 업무에서 AI 도구를 실제로 활용하고 있습니까?",
  },
  {
    id: "s2q23",
    step: 2,
    area: "business",
    category: "비즈니스 적용",
    text: "성공한 AI 활용 사례를 다른 부서·업무로 확산하는 전략과 체계가 있습니까?",
  },
  {
    id: "s2q24",
    step: 2,
    area: "business",
    category: "비즈니스 적용",
    text: "AI를 활용한 신규 비즈니스 기회(신제품·신서비스) 발굴이 시도되고 있습니까?",
  },
  {
    id: "s2q25",
    step: 2,
    area: "business",
    category: "비즈니스 적용",
    text: "고객 접점(영업·CS·마케팅)에서 AI가 활용되어 고객 경험을 개선하고 있습니까?",
  },

  // ───────────────── Step 3. 심화 진단 (10) ─────────────────
  {
    id: "s3q1",
    step: 3,
    area: "tech",
    category: "Enterprise AI",
    text: "회사 업무에 적합한 LLM 모델을 선정하고, 전사가 공유하는 LLM 리소스(Shared Resource)를 체계적으로 운영하고 있습니까?",
  },
  {
    id: "s3q2",
    step: 3,
    area: "tech",
    category: "Enterprise AI",
    text: "여러 LLM(Multi-LLM)을 용도별로 선택·활용할 수 있는 통합 플랫폼 환경이 마련되어 있습니까?",
  },
  {
    id: "s3q3",
    step: 3,
    area: "data",
    category: "데이터 허브",
    text: "AI 활용 관점에서 핵심 도메인(설계·생산·매출 등) 데이터 모델이 재정의되고 데이터 마트로 구축되어 있습니까?",
  },
  {
    id: "s3q4",
    step: 3,
    area: "data",
    category: "데이터 허브",
    text: "사내 문서·데이터를 AI가 검색·참조할 수 있는 RAG(검색증강생성) 기반이 구축되어 있습니까?",
  },
  {
    id: "s3q5",
    step: 3,
    area: "business",
    category: "AI Agent",
    text: "단순 질의응답을 넘어 실제 업무를 수행하는 AI Agent(문서 생성·검증·자동 처리)가 도입되어 있습니까?",
  },
  {
    id: "s3q6",
    step: 3,
    area: "business",
    category: "AI Agent",
    text: "현업 실무자가 직접 업무용 Agent를 만들 수 있는 No-code/Low-code 환경이 제공되고 있습니까?",
  },
  {
    id: "s3q7",
    step: 3,
    area: "tech",
    category: "AI Agent",
    text: "복수의 AI Agent가 협업(Multi-Agent Orchestration)하여 복잡한 업무 흐름을 처리하는 체계가 있습니까?",
  },
  {
    id: "s3q8",
    step: 3,
    area: "leadership",
    category: "운영 체계",
    text: "AI 활용 현황(사용량·비용·성과)을 모니터링하고 배분·최적화하는 운영 체계(Showback 등)가 있습니까?",
  },
  {
    id: "s3q9",
    step: 3,
    area: "security",
    category: "운영 체계",
    text: "고위험 AI 업무에 대한 승인 워크플로우(Human-in-the-loop)와 접근통제(RBAC)가 시스템화되어 있습니까?",
  },
  {
    id: "s3q10",
    step: 3,
    area: "business",
    category: "운영 체계",
    text: "AI 도입 효과를 KPI로 검증한 뒤 검증된 솔루션을 전사로 확산하는 사이클이 정착되어 있습니까?",
  },

  // ───────────────── Step 4. DX 프로세스 (12) ─────────────────
  {
    id: "s4q1",
    step: 4,
    area: "business",
    category: "영업·수주 관리",
    text: "고객사 PO(주문) 접수·대사 업무가 시스템으로 관리되고 있습니까? (이메일·엑셀 수작업 vs 자동화)",
  },
  {
    id: "s4q2",
    step: 4,
    area: "business",
    category: "영업·수주 관리",
    text: "Invoice·출하증 등 영업 서류 생성이 자동화되어 있습니까?",
  },
  {
    id: "s4q3",
    step: 4,
    area: "data",
    category: "영업·수주 관리",
    text: "수주·출하·백로그 등 영업 현황을 실시간으로 조회·분석할 수 있습니까?",
  },
  {
    id: "s4q4",
    step: 4,
    area: "business",
    category: "SCM·물류",
    text: "B/L·수출신고필증 등 물류 서류 처리가 자동화되어 있습니까?",
  },
  {
    id: "s4q5",
    step: 4,
    area: "data",
    category: "SCM·물류",
    text: "재고·출하·배송 현황이 시스템 간 실시간 연동되어 파악 가능합니까?",
  },
  {
    id: "s4q6",
    step: 4,
    area: "business",
    category: "SCM·물류",
    text: "생산계획·수요예측(Forecast) 데이터가 플랫폼으로 관리되고 관련 부서와 공유되고 있습니까?",
  },
  {
    id: "s4q7",
    step: 4,
    area: "business",
    category: "회계·재무",
    text: "증빙 기반 전표 생성·검증 업무가 자동화되어 있습니까?",
  },
  {
    id: "s4q8",
    step: 4,
    area: "business",
    category: "회계·재무",
    text: "결산 업무(분개 생성, 리스·급여 등 복잡한 회계처리)에 자동화 도구가 활용되고 있습니까?",
  },
  {
    id: "s4q9",
    step: 4,
    area: "business",
    category: "법무·컴플라이언스",
    text: "계약서 검토·핵심조항 추출·이행 스케줄 관리에 AI/시스템이 활용되고 있습니까?",
  },
  {
    id: "s4q10",
    step: 4,
    area: "security",
    category: "법무·컴플라이언스",
    text: "외부 전송 이메일 등 정보 유출 리스크를 모니터링하는 체계가 운영되고 있습니까?",
  },
  {
    id: "s4q11",
    step: 4,
    area: "business",
    category: "인사·지원",
    text: "채용(이력서 스크리닝)·인사 행정 업무에 AI/자동화가 활용되고 있습니까?",
  },
  {
    id: "s4q12",
    step: 4,
    area: "data",
    category: "경영관리",
    text: "정기 경영 보고서(주간·월간)가 데이터 기반으로 자동 생성되고 있습니까?",
  },

  // ───────────────── Step 5. 산업특화 · 제조 (8) ─────────────────
  {
    id: "s5q1",
    step: 5,
    area: "business",
    category: "생산·품질",
    text: "생산 공정 데이터(설비·센서 등)가 수집되어 공정 최적화·이상 감지에 활용되고 있습니까?",
  },
  {
    id: "s5q2",
    step: 5,
    area: "business",
    category: "생산·품질",
    text: "품질 검사에 AI(비전검사, 불량 분류 등)가 적용되어 있습니까?",
  },
  {
    id: "s5q3",
    step: 5,
    area: "business",
    category: "생산·품질",
    text: "설비 예지보전(Predictive Maintenance)을 위한 데이터 분석·AI가 활용되고 있습니까?",
  },
  {
    id: "s5q4",
    step: 5,
    area: "business",
    category: "R&D·설계",
    text: "제품 설계·R&D 과정에 AI(설계 파라미터 최적화, 시뮬레이션, 문헌 분석)가 활용되고 있습니까?",
  },
  {
    id: "s5q5",
    step: 5,
    area: "data",
    category: "R&D·설계",
    text: "기술 문서·도면·시험 데이터가 체계적으로 축적되어 검색·재사용 가능한 상태입니까?",
  },
  {
    id: "s5q6",
    step: 5,
    area: "business",
    category: "공급망",
    text: "수요 예측·생산 계획 수립에 데이터 분석/AI가 활용되고 있습니까?",
  },
  {
    id: "s5q7",
    step: 5,
    area: "business",
    category: "공급망",
    text: "공급사(외주·소싱) 리스크를 데이터 기반으로 평가·관리하고 있습니까?",
  },
  {
    id: "s5q8",
    step: 5,
    area: "tech",
    category: "스마트팩토리",
    text: "공장·설비 운영이 디지털 트윈, IoT 등과 결합된 스마트팩토리 수준으로 지능화되어 있습니까?",
  },
]

export const TOTAL_QUESTIONS = QUESTIONS.length

export function questionsByStep(step: number): Question[] {
  return QUESTIONS.filter((q) => q.step === step)
}
