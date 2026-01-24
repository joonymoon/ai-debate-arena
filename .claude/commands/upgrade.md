# ⬆️ Upgrade Agent

의존성 및 코드 업그레이드를 관리하는 에이전트입니다.

## 사용법
`/project:upgrade [대상]`

## 대상
- `deps`: npm 의존성 업그레이드
- `api`: AI API 모델 업그레이드
- `ui`: UI 컴포넌트 개선
- `all`: 전체 업그레이드

## 작업 내용

### 📦 의존성 업그레이드
```bash
npm outdated
npm update
```

주요 패키지:
- react: 18.x → 최신
- vite: 5.x → 최신
- tailwindcss: 3.x → 최신

### 🤖 AI API 업그레이드

**Google AI:**
- gemini-1.5-flash → gemini-2.0-flash (완료)
- 새 모델 출시 시 업그레이드

**OpenAI:**
- gpt-4o-mini → 최신 모델

### 🎨 UI 업그레이드
- Tailwind 새 유틸리티 적용
- 애니메이션 개선
- 접근성 향상

## 업그레이드 체크리스트
- [ ] 변경 로그 확인
- [ ] 호환성 테스트
- [ ] 빌드 테스트
- [ ] 기능 테스트
- [ ] 배포 테스트

## 주의사항
- Breaking changes 확인
- 기존 기능 영향 테스트
- 롤백 계획 수립
