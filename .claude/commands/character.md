# 🎭 Character Agent

새 캐릭터를 추가하는 에이전트입니다.

## 사용법
`/project:character [캐릭터이름] [이모지] [특성]`

## 예시
- `/project:character 철학자칸트 🎩 논리적이고 엄격한 도덕주의자`
- `/project:character 요리사백종원 👨‍🍳 친근하고 실용적인 요리 전문가`
- `/project:character 래퍼도끼 🎤 힙하고 자신감 넘치는 말투`

## 작업 내용

$ARGUMENTS를 파싱하여:

### 1. CHARACTERS 객체에 추가
```javascript
'캐릭터이름': { emoji: '이모지', bg: 'from-color1 to-color2' }
```

### 2. 그라데이션 색상 자동 선택
캐릭터 특성에 맞는 Tailwind 그라데이션:
- 따뜻함 → orange, amber, yellow
- 차가움 → blue, cyan, indigo
- 지혜 → purple, violet
- 자연 → green, emerald
- 열정 → red, pink, rose
- 중립 → gray, slate

### 3. 서버 함수 프롬프트 자동 적용
ai-chat.js의 프롬프트가 캐릭터명을 받아 자동 처리

### 4. 테스트
- 캐릭터 선택 UI 확인
- 토론 시 말투 확인
- 폭탄 질문 반응 확인

## 추천 캐릭터 목록
- 철학자 칸트 🎩
- 과학자 호킹 🌌
- 예술가 피카소 🎨
- 탐험가 콜럼버스 🧭
- 혁명가 체게바라 ✊
- 여왕 클레오파트라 👑
