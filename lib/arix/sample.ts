/**
 * ARIX 데모용 샘플 데이터
 *
 * - SAMPLE_INTERVIEW_TEXT: 인터뷰 파일이 없을 때 붙여넣어 볼 수 있는 예시 원문
 * - SAMPLE_ANALYSIS: LLM(API 키) 없이도 전체 흐름을 시연할 수 있는 분석 결과
 */
import type { InterviewAnalysis, InterviewSessionMeta } from "./types"

/** 데모용 인터뷰 개요 (부서별 인터뷰 대상자·일시) */
export const SAMPLE_SESSIONS: InterviewSessionMeta[] = [
  {
    id: "smpl-sales",
    department: "영업관리",
    interviewees: "김OO 팀장, 정OO 대리",
    date: "2026-02-25 10:00",
    method: "대면",
    text:
      "- 고객사마다 PO를 이메일로 보내는데 첨부파일 형식이 전부 달라서, 매번 수작업으로 엑셀에 옮겨 정리합니다. 정리에만 하루 1~2시간씩 쓰고, 옮기다가 수량이나 단가를 잘못 입력한 적도 있습니다.\n- Invoice, 출하증 같은 서류는 ERP에서 안 나와서 엑셀 양식에 직접 만들어요. 오타나 누락이 생기면 고객사에서 컴플레인이 옵니다.\n- 수출신고필증, B/L 같은 외부 서류도 사람이 일일이 보고 정리하는데, 이 데이터가 어디에도 쌓이지 않아서 나중에 찾으려면 메일함을 뒤져야 합니다.\n- SCM에 전달하는 forecast는 엑셀로 만들어서 메일로 보내는데, 고객 주문이 바뀌면 처음부터 다시 수작업으로 반영합니다.\n- 수주·출하·백로그 분석은 필요할 때마다 과거 엑셀을 모아서 만드는데, 사실상 담당자 경험에 의존하고 있습니다. 정기 보고서 자동화가 절실합니다.",
    fileNames: [],
  },
  {
    id: "smpl-scm",
    department: "SCM",
    interviewees: "허OO 수석",
    date: "2026-02-25 13:30",
    method: "대면",
    text:
      "- DHL B/L 생성은 작년에 자동화해서 연 640건 기준 213시간 걸리던 게 5시간 수준으로 줄었습니다. 이런 걸 다른 물류 업무로도 확산하고 싶습니다.\n- 생산계획이 PDF로 와서, 시스템에 다시 입력해야 합니다. 재고·출하·매출 현황이 실시간으로 연동되지 않아 현황 파악에 시간이 걸립니다.\n- ERP 입력이 지연되는 경우가 많아 데이터 정확성과 시의성에 한계가 있습니다.\n- 물류비, 배송시간, 지연 여부 같은 데이터를 쌓아서 견적이나 리스크 관리에 쓰고 싶은데 지금은 데이터가 흩어져 있습니다.",
    fileNames: [],
  },
  {
    id: "smpl-legal",
    department: "법무",
    interviewees: "이OO 매니저",
    date: "2026-02-25 15:00",
    method: "화상",
    text:
      "- 계약서가 많아지면서 검토가 밀립니다. 계약서에서 핵심 조항이나 독소조항을 추출해 정리하는 작업에 시간이 많이 들고, 사람이 하다 보니 놓치는 경우가 걱정됩니다.\n- 계약 이행 내역(권리·의무, 기한)을 엑셀로 관리하는데 주기적 리마인드가 안 돼서 기한을 놓칠 뻔한 적이 있습니다.\n- 산업 특성상 보안이 중요한데, 외부로 나가는 이메일에 대한 모니터링 체계가 없어 기밀 유출이나 소송 리스크가 우려됩니다.",
    fileNames: [],
  },
  {
    id: "smpl-acct",
    department: "회계",
    interviewees: "박OO 과장",
    date: "2026-02-25 16:30",
    method: "대면",
    text:
      "- 증빙을 보고 전표를 수기로 만드는 작업이 반복적으로 많습니다. 결산 때 분개 생성에 시간이 많이 걸립니다.\n- 리스, 급여처럼 복잡한 회계처리는 담당자 한 명에게 의존하고 있어서 리스크가 있습니다.\n- 계약서·문서에서 데이터를 뽑아 전표를 만드는 과정에서 휴먼 에러가 발생할 수 있습니다.",
    fileNames: [],
  },
]

export const SAMPLE_INTERVIEW_TEXT = `[현업 인터뷰 기록 — 2026.02.25]

■ 영업관리팀 (김OO 팀장)
- 고객사마다 PO를 이메일로 보내는데 첨부파일 형식이 전부 달라서, 매번 수작업으로 엑셀에 옮겨 정리합니다. 정리에만 하루 1~2시간씩 쓰고, 옮기다가 수량이나 단가를 잘못 입력한 적도 있습니다.
- Invoice, 출하증 같은 서류는 ERP에서 안 나와서 엑셀 양식에 직접 만들어요. 오타나 누락이 생기면 고객사에서 컴플레인이 옵니다.
- 수출신고필증, B/L 같은 외부 서류도 사람이 일일이 보고 정리하는데, 이 데이터가 어디에도 쌓이지 않아서 나중에 찾으려면 메일함을 뒤져야 합니다.
- SCM에 전달하는 forecast는 엑셀로 만들어서 메일로 보내는데, 고객 주문이 바뀌면 처음부터 다시 수작업으로 반영합니다.
- 수주·출하·백로그 분석은 필요할 때마다 과거 엑셀을 모아서 만드는데, 사실상 담당자 경험에 의존하고 있습니다. 정기 보고서 자동화가 절실합니다.

■ SCM팀 (허OO 수석)
- DHL B/L 생성은 작년에 자동화해서 연 640건 기준 213시간 걸리던 게 5시간 수준으로 줄었습니다. 이런 걸 다른 물류 업무로도 확산하고 싶습니다.
- 생산계획이 PDF로 와서, 시스템에 다시 입력해야 합니다. 재고·출하·매출 현황이 실시간으로 연동되지 않아 현황 파악에 시간이 걸립니다.
- ERP 입력이 지연되는 경우가 많아 데이터 정확성과 시의성에 한계가 있습니다.
- 물류비, 배송시간, 지연 여부 같은 데이터를 쌓아서 견적이나 리스크 관리에 쓰고 싶은데 지금은 데이터가 흩어져 있습니다.

■ 법무팀 (이OO 매니저)
- 계약서가 많아지면서 검토가 밀립니다. 계약서에서 핵심 조항이나 독소조항을 추출해 정리하는 작업에 시간이 많이 들고, 사람이 하다 보니 놓치는 경우가 걱정됩니다.
- 계약 이행 내역(권리·의무, 기한)을 엑셀로 관리하는데 주기적 리마인드가 안 돼서 기한을 놓칠 뻔한 적이 있습니다.
- 산업 특성상 보안이 중요한데, 외부로 나가는 이메일에 대한 모니터링 체계가 없어 기밀 유출이나 소송 리스크가 우려됩니다.

■ 회계팀 (박OO 과장)
- 증빙을 보고 전표를 수기로 만드는 작업이 반복적으로 많습니다. 결산 때 분개 생성에 시간이 많이 걸립니다.
- 리스, 급여처럼 복잡한 회계처리는 담당자 한 명에게 의존하고 있어서 리스크가 있습니다.
- 계약서·문서에서 데이터를 뽑아 전표를 만드는 과정에서 휴먼 에러가 발생할 수 있습니다.`

export const SAMPLE_ANALYSIS: InterviewAnalysis = {
  companyContext:
    "주요 업무(RFP·PO·Invoice·B/L 등)가 이메일·엑셀 기반 수작업으로 처리되고 있으며, ERP·SCM 등 시스템 간 단절로 데이터가 분산되어 실시간 활용과 데이터 기반 의사결정이 어려운 상태. 다만 SCM의 B/L 자동화 등 현업 주도 성공사례가 확인되어 확산 잠재력이 존재함.",
  departments: [
    {
      name: "영업관리",
      interviewees: "김OO 팀장, 정OO 대리",
      interviewDate: "2026-02-25 10:00",
      method: "대면",
      summary:
        "PO 접수·서류 생성·forecast 전달이 모두 수작업 중심으로, 휴먼 에러 리스크와 업무 부담이 크며 분석·의사결정이 경험에 의존.",
      processes: [
        {
          name: "PO 접수·대사",
          painPoints: [
            {
              id: "pp-sales-1",
              title: "고객사별 PO 수기 관리",
              detail:
                "고객사별 상이한 이메일·첨부파일 형식으로 인해 정리에 하루 1~2시간이 소요되며 완전성 검증이 어렵고 입력 오류가 발생.",
              quote: "옮기다가 수량이나 단가를 잘못 입력한 적도 있습니다.",
              severity: "상",
              solutionIds: ["po-recon-agent", "doc-extract"],
              expectedEffect: "PO 정리 시간 제거, 실시간 대사·완전성 확보",
              impact: 5,
              feasibility: 4,
            },
          ],
        },
        {
          name: "영업 서류 생성",
          painPoints: [
            {
              id: "pp-sales-2",
              title: "Invoice 등 서류 생성 수작업",
              detail:
                "Invoice·출하증이 ERP에서 생성되지 않아 엑셀 수작업으로 작성, 오타·누락 시 고객 컴플레인 발생.",
              quote: "오타나 누락이 생기면 고객사에서 컴플레인이 옵니다.",
              severity: "상",
              solutionIds: ["doc-gen-agent"],
              expectedEffect: "서류 자동 생성으로 휴먼 에러 제거, 업무 시간 단축",
              impact: 4,
              feasibility: 4,
            },
            {
              id: "pp-sales-3",
              title: "외부 서류 수기 입력 및 데이터 관리 부재",
              detail:
                "수출신고필증·B/L 등 외부 서류를 수작업으로 정리하며, 데이터가 축적되지 않아 재활용이 불가능.",
              quote: "나중에 찾으려면 메일함을 뒤져야 합니다.",
              severity: "중",
              solutionIds: ["doc-extract", "data-hub"],
              expectedEffect: "외부 문서 자동 분류·추출, 데이터 자산화",
              impact: 4,
              feasibility: 3,
            },
          ],
        },
        {
          name: "Forecast·분석",
          painPoints: [
            {
              id: "pp-sales-4",
              title: "Forecast 데이터 플랫폼 부재",
              detail:
                "SCM 전달용 forecast를 엑셀·메일로 관리하며 정보 변동 시 전체를 수작업으로 재반영.",
              severity: "중",
              solutionIds: ["forecast-platform"],
              expectedEffect: "변동 실시간 반영, 부서 간 협업 플랫폼화",
              impact: 4,
              feasibility: 3,
            },
            {
              id: "pp-sales-5",
              title: "분석·의사결정의 경험 의존",
              detail:
                "수주·출하·백로그 분석이 과거 엑셀 취합에 의존하며 정기 보고서 자동화가 되어 있지 않음.",
              quote: "사실상 담당자 경험에 의존하고 있습니다.",
              severity: "중",
              solutionIds: ["report-agent", "data-hub"],
              expectedEffect: "데이터 기반 의사결정 전환, 정기보고 자동 발행",
              impact: 4,
              feasibility: 3,
            },
          ],
        },
      ],
    },
    {
      name: "SCM",
      interviewees: "허OO 수석",
      interviewDate: "2026-02-25 13:30",
      method: "대면",
      summary:
        "B/L 자동화로 검증된 성과(연 213시간→5시간)를 확보했으나, 생산계획 PDF 재입력·시스템 단절로 실시간 현황 파악이 어려움. 자동화 확산의 출발점.",
      processes: [
        {
          name: "물류 문서 처리",
          painPoints: [
            {
              id: "pp-scm-1",
              title: "자동화 성공사례의 확산 미흡",
              detail:
                "DHL B/L 자동화로 대폭 효율화를 달성했으나 타 물류·운영 업무로의 템플릿화·확산 체계가 없음.",
              quote: "이런 걸 다른 물류 업무로도 확산하고 싶습니다.",
              severity: "중",
              solutionIds: ["logistics-auto"],
              expectedEffect: "공통 모듈 재사용으로 유사 업무 단계적 자동화",
              impact: 4,
              feasibility: 5,
            },
          ],
        },
        {
          name: "생산계획·재고 관리",
          painPoints: [
            {
              id: "pp-scm-2",
              title: "생산계획(PDF) 수기 재입력·시스템 단절",
              detail:
                "생산계획이 PDF로 전달되어 시스템에 재입력하며, 재고·출하·매출이 실시간 연동되지 않아 현황 파악 지연.",
              severity: "상",
              solutionIds: ["doc-extract", "data-hub"],
              expectedEffect: "PDF 자동 추출·입력, 실시간 현황 대시보드",
              impact: 5,
              feasibility: 3,
            },
            {
              id: "pp-scm-3",
              title: "물류 데이터 미축적으로 분석 한계",
              detail:
                "물류비·배송시간·지연 데이터가 흩어져 있어 견적 산정·지연 리스크 관리에 활용하지 못함.",
              severity: "하",
              solutionIds: ["data-hub", "predictive-scm"],
              expectedEffect: "물류 데이터 자산화, 리스크 사전 관리",
              impact: 3,
              feasibility: 3,
            },
          ],
        },
      ],
    },
    {
      name: "법무",
      interviewees: "이OO 매니저",
      interviewDate: "2026-02-25 15:00",
      method: "화상",
      summary:
        "계약 검토·이행 관리가 수작업이며 외부 이메일 모니터링 부재로 기밀 유출·소송 리스크에 노출.",
      processes: [
        {
          name: "계약 관리",
          painPoints: [
            {
              id: "pp-legal-1",
              title: "계약서 검토·데이터 추출 부담",
              detail:
                "다량의 계약서 분석에 시간이 소요되며 핵심·독소조항 추출 시 휴먼 에러 우려.",
              severity: "중",
              solutionIds: ["contract-ai"],
              expectedEffect: "AI 자동 조항 추출·정리로 검토 시간 단축",
              impact: 4,
              feasibility: 4,
            },
            {
              id: "pp-legal-2",
              title: "계약 이행 스케줄 관리 부재",
              detail: "권리·의무·기한을 엑셀로 관리하며 리마인드가 없어 기한 누락 위험.",
              quote: "기한을 놓칠 뻔한 적이 있습니다.",
              severity: "중",
              solutionIds: ["contract-ai"],
              expectedEffect: "자동 스케줄링·리마인드로 이행 누락 방지",
              impact: 3,
              feasibility: 4,
            },
          ],
        },
        {
          name: "정보 보안",
          painPoints: [
            {
              id: "pp-legal-3",
              title: "외부 이메일 모니터링 부재",
              detail: "외부 전송 이메일 검증 체계가 없어 기밀 유출·소송 리스크 상존.",
              severity: "상",
              solutionIds: ["email-monitor"],
              expectedEffect: "유출 리스크 사전 차단, 검증 자동화",
              impact: 4,
              feasibility: 3,
            },
          ],
        },
      ],
    },
    {
      name: "회계",
      interviewees: "박OO 과장",
      interviewDate: "2026-02-25 16:30",
      method: "대면",
      summary:
        "증빙 기반 전표 생성이 수작업 반복 업무이며, 리스 등 복잡한 회계처리가 특정 담당자에게 의존.",
      processes: [
        {
          name: "전표·결산",
          painPoints: [
            {
              id: "pp-acct-1",
              title: "수기 전표 생성·결산 분개 부담",
              detail: "증빙을 보고 전표를 수기로 생성하며 결산 분개 작업에 시간이 과다 소요.",
              severity: "상",
              solutionIds: ["voucher-agent"],
              expectedEffect: "전표 자동 생성·검증으로 반복 작업 제거",
              impact: 4,
              feasibility: 4,
            },
            {
              id: "pp-acct-2",
              title: "복잡 회계처리의 인적 의존",
              detail: "리스·급여 등 복잡한 회계처리가 담당자 1인에게 의존하여 운영 리스크 존재.",
              severity: "중",
              solutionIds: ["lease-ai"],
              expectedEffect: "리스 명세·분개 자동 생성, 인적 의존 해소",
              impact: 3,
              feasibility: 4,
            },
          ],
        },
      ],
    },
  ],
  crossCutting: [
    "이메일·엑셀 기반 수작업이 전 부서에 공통적으로 존재 — 데이터 누락·오류 리스크 상존",
    "ERP·SCM 등 시스템 간 단절로 데이터가 분산되어 실시간 활용 불가 — 데이터 허브 구축 필요",
    "현업 주도 자동화 성공사례(SCM B/L)가 존재하나 전사 확산 체계 부재",
    "AI 활용을 위한 보안·거버넌스 기준 미수립",
  ],
  analyzedAt: "",
  source: "sample",
  sourceFiles: ["샘플 인터뷰 (데모)"],
}
