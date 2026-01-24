# 📊 Status Agent

프로젝트 상태를 확인하는 에이전트입니다.

## 사용법
`/project:status`

## 확인 항목

### 1. 파일 구조 확인
```bash
ls -la src/
ls -la netlify/functions/
```

### 2. 의존성 확인
```bash
cat package.json | grep -A 20 "dependencies"
```

### 3. Git 상태
```bash
git status
git log --oneline -5
```

### 4. 빌드 상태
```bash
npm run build 2>&1 | tail -20
```

### 5. 배포 정보
- Netlify 사이트 URL
- 마지막 배포 시간
- 환경변수 설정 여부

## 출력 형식

```
📊 AI Debate Arena 상태 리포트
================================

📁 파일 구조: ✅ 정상
📦 의존성: ✅ 최신
🔀 Git: ✅ 클린 (커밋: abc1234)
🔧 빌드: ✅ 성공
🚀 배포: ✅ 활성

🌐 URL: https://your-site.netlify.app
🔑 환경변수: GOOGLE_AI_API_KEY ✅

📋 최근 변경:
- abc1234: 기능 추가
- def5678: 버그 수정
```

## 문제 발견 시
문제가 있으면 자동으로 해결 방안 제시
