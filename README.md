# ARIX — 디지털·AI 전환 수준 진단

ARIX(AI Readiness Index)는 기업의 AI 준비 정도를 진단하고, 현업 인터뷰에서 도출된 Pain Point에
대응하는 솔루션과 투자 우선순위, 단계별 AX 로드맵을 제시하는 웹 애플리케이션입니다.

## 구성 (3단계 흐름)

| 단계 | 경로 | 내용 |
| --- | --- | --- |
| 1. 자가진단 | `/arix/assessment` | 5점 성숙도 척도(Lv1 미도입 ~ Lv5 지능화·최적화) 64문항. 자동 저장·이어서 하기 지원 |
| 2. 인터뷰 분석 | `/arix/interview` | 인터뷰 파일(txt·md·docx·pdf) 업로드 → AI가 부서별·프로세스별 Pain Point 추출 + 솔루션 카탈로그 매칭 |
| 3. 통합 결과 | `/arix/report` | AI Readiness Index, 성숙도 매트릭스, 영역별 준비도, Pain Point×솔루션 매핑, 투자 우선순위, Phase 1~3 로드맵, Executive Summary |

## 실행

```bash
pnpm install
pnpm dev        # http://localhost:3000
```

## 환경변수

| 변수 | 설명 |
| --- | --- |
| `ANTHROPIC_API_KEY` | 인터뷰 AI 분석·AI 결론 생성에 사용. **없어도 전체 흐름 시연 가능** (샘플 분석 + 규칙 기반 결론으로 폴백) |
| `ANTHROPIC_MODEL` | 사용할 모델 (기본값: `claude-opus-5`) |

Vercel 배포 시 프로젝트 Settings → Environment Variables에 `ANTHROPIC_API_KEY`를 추가하세요.

## 주요 코드 구조

```
app/arix/            # 진단 홈·자가진단·인터뷰 분석·통합 결과 페이지
app/api/arix/        # 인터뷰 분석·결론 생성 API (Claude 구조화 출력)
lib/arix/questions.ts   # 진단 문항 뱅크 (Step 1~5, 64문항) — 문항 교체는 이 파일만 수정
lib/arix/solutions.ts   # 솔루션 카탈로그 (Pain Point 매칭 대상)
lib/arix/scoring.ts     # 영역별 점수·종합 지수·성숙도 매트릭스 산정
lib/arix/sample.ts      # 데모용 샘플 인터뷰·분석 결과
```
