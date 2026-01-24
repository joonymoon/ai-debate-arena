# AI Debate Arena - 서브에이전트

AI Debate Arena 프로젝트 전용 Claude Code 서브에이전트 모음입니다.

## 📁 에이전트 구성 (9개)

```
.claude/agents/
├── ai-orchestrator.md      # 🎯 Gemini 2.5 Flash API (핵심)
├── streaming-handler.md    # 📡 실시간 스트리밍
├── debate-ui.md            # 🎨 토론 UI
├── debate-analyzer.md      # 📊 토론 분석/요약
├── error-handler.md        # 🛡️ 에러 처리 (NEW)
├── testing-agent.md        # 🧪 테스트 (NEW)
├── character-designer.md   # 🎭 캐릭터 설계 (NEW)
├── monetization.md         # 💰 광고 + 구독
└── api-cost-optimizer.md   # 💸 API 비용 최적화
```

## 🎯 AI 모델 정책

**현재 사용 모델**: Google Gemini 2.5 Flash

| 모델 | 용도 | Input/1M | Output/1M |
|------|------|----------|-----------|
| gemini-2.5-flash-preview-05-20 | 토론 생성 | $0.15 | $0.60 |

**예상 비용**: 토론 1회당 약 $0.002 (매우 저렴)

## 📋 에이전트 상세

| 에이전트 | 역할 | 사용 시점 |
|----------|------|----------|
| **ai-orchestrator** | Gemini 2.5 Flash API 호출, 캐릭터별 토론 | 토론 기능 구현 |
| **streaming-handler** | SSE 스트리밍, 실시간 응답 | 스트리밍 구현 |
| **debate-ui** | 3분할 레이아웃, 타이핑 애니메이션 | 토론 화면 UI |
| **debate-analyzer** | 요약, 비교 분석, 공유 카드 | 토론 결과 분석 |
| **error-handler** | 에러 처리, 재시도 로직, 사용자 메시지 | 안정성 개선 |
| **testing-agent** | 유닛 테스트, E2E 테스트 | 품질 관리 |
| **character-designer** | 캐릭터 프롬프트, 페르소나 | 캐릭터 추가/수정 |
| **monetization** | 광고 배치, Stripe 결제 | 수익화 |
| **api-cost-optimizer** | 캐싱, 토큰 제한 | 비용 절감 |

## 🎯 핵심 워크플로우

### 토론 기능 개발
```
"토론 기능 구현해줘"
→ ai-orchestrator: Gemini API 호출
→ error-handler: 에러 처리
→ debate-ui: 화면 구현
```

### 안정성 개선
```
"에러 처리 강화해줘"
→ error-handler: 에러 전략
→ testing-agent: 테스트 작성
```

### 캐릭터 추가
```
"새 캐릭터 만들어줘"
→ character-designer: 페르소나 설계
→ ai-orchestrator: 프롬프트 반영
```

### 수익화 구현
```
"결제 기능 추가해줘"
→ monetization: Stripe 연동
→ api-cost-optimizer: 요금제별 제한
```

## 💡 기술 스택

- **프레임워크**: React + Vite
- **AI API**: Google Gemini 2.5 Flash
- **배포**: Netlify (서버리스 함수)
- **스타일**: Tailwind CSS

## ⚡ 슬래시 커맨드

| 커맨드 | 역할 |
|--------|------|
| `/deploy` | Netlify 배포 관리 |
| `/feature` | 새 기능 구현 |
| `/fix` | 버그 수정 |
| `/test` | 테스트 실행 |
| `/character` | 캐릭터 관리 |
| `/status` | 상태 확인 |
| `/plan` | 계획 수립 |
| `/help` | 도움말 |
| `/upgrade` | 업그레이드 |

## 📝 라이선스

AI Debate Arena 프로젝트용으로 자유롭게 수정하여 사용하세요.
