# AI Debate Arena - Claude Code 프로젝트

## 📋 프로젝트 개요

AI 캐릭터들의 실시간 토론 웹앱. React + Vite + Tailwind + Netlify Functions.

## 🏗️ 아키텍처

```
ai-debate-arena/
├── src/
│   ├── App.jsx          # 메인 앱 (홈, 설정, 토론 화면)
│   ├── main.jsx         # React 진입점
│   └── index.css        # Tailwind 스타일
├── netlify/functions/
│   └── ai-chat.js       # 서버리스 API (Google AI 호출)
├── public/              # 정적 파일
├── netlify.toml         # Netlify 설정
└── package.json
```

## 🔑 핵심 기능

- **데모 모드**: 서버 API 키로 무료 제공 (환경변수: GOOGLE_AI_API_KEY)
- **BYOK 모드**: 사용자 API 키 직접 입력
- **12 캐릭터**: 꼰대 부장, MZ 신입, 소크라테스, 공자 등
- **3 AI 모델**: GPT-4, Gemini, Claude
- **라운드 선택**: 2, 3, 5
- **토론 수준**: 초급/중급/고급
- **폭탄 질문**: 실시간 AI 반응

## 🛠️ 기술 스택

- **Frontend**: React 18, Vite 5, Tailwind CSS 3
- **Backend**: Netlify Functions (서버리스)
- **AI API**: Google AI (Gemini 2.0 Flash), OpenAI (GPT-4o-mini)
- **배포**: Netlify

## 📜 코딩 컨벤션

- 한국어 UI/UX
- 컴포넌트는 함수형 + Hooks
- Tailwind 유틸리티 클래스 사용
- 모바일 퍼스트 디자인
- 에러 처리 시 친근한 메시지 (이모지 포함)

## 🚀 배포 명령어

```bash
# 로컬 개발
npm run dev

# 빌드
npm run build

# Netlify 배포
git add . && git commit -m "message" && git push

# Netlify CLI 직접 배포
netlify deploy --prod
```

## 🔐 환경 변수

| 변수 | 설명 | 위치 |
|------|------|------|
| GOOGLE_AI_API_KEY | Google AI API 키 | Netlify 환경변수 |

## 📝 개발 로드맵

### Phase 1: 안정화 (현재)
- [ ] 에러 핸들링 강화
- [ ] 로딩 상태 개선
- [ ] API 재시도 로직

### Phase 2: 기능 확장
- [ ] 토론 히스토리 저장
- [ ] 공유 기능 (링크/이미지)
- [ ] 더 많은 캐릭터 추가
- [ ] 커스텀 캐릭터 생성

### Phase 3: 고급 기능
- [ ] 실시간 멀티플레이어
- [ ] AI 심판 기능
- [ ] 토론 분석/점수
- [ ] 음성 TTS

## ⚠️ 주의사항

- API 키는 절대 클라이언트 코드에 노출 금지
- 서버리스 함수 콜드 스타트 고려
- 모바일 터치 인터랙션 테스트 필수
