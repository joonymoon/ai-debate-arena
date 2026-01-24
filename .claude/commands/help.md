# ❓ Help Agent

사용 가능한 명령어를 안내합니다.

## 사용법
`/project:help`

## 📋 사용 가능한 명령어

| 명령어 | 설명 | 예시 |
|--------|------|------|
| `/project:deploy` | 배포 관리 | `/project:deploy prod` |
| `/project:feature` | 새 기능 추가 | `/project:feature 공유 버튼` |
| `/project:fix` | 버그 수정 | `/project:fix API 에러` |
| `/project:character` | 캐릭터 추가 | `/project:character 칸트 🎩` |
| `/project:test` | 테스트 실행 | `/project:test all` |
| `/project:status` | 상태 확인 | `/project:status` |
| `/project:plan` | 로드맵 관리 | `/project:plan show` |
| `/project:upgrade` | 업그레이드 | `/project:upgrade deps` |
| `/project:help` | 도움말 | `/project:help` |

## 🚀 빠른 시작

```bash
# 1. 프로젝트 상태 확인
/project:status

# 2. 개발 서버 실행
npm run dev

# 3. 변경 후 배포
/project:deploy prod
```

## 💡 팁

1. **새 기능 추가**: `/project:feature` 사용
2. **버그 수정**: `/project:fix` 사용
3. **배포 전**: `/project:test all` 실행
4. **문제 발생**: `/project:status`로 확인

## 📚 참고 문서
- CLAUDE.md: 프로젝트 개요
- README.md: 배포 가이드
- netlify.toml: Netlify 설정
