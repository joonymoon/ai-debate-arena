# 🚀 Deploy Agent

배포를 관리하는 에이전트입니다.

## 사용법
`/project:deploy [옵션]`

## 옵션
- `preview`: Netlify 프리뷰 배포
- `prod`: 프로덕션 배포
- `status`: 배포 상태 확인
- `rollback`: 이전 버전으로 롤백

## 작업 내용

$ARGUMENTS가 주어지면 해당 옵션에 따라 실행:

1. **빌드 검증**: `npm run build` 실행하여 오류 없는지 확인
2. **Git 커밋**: 변경사항이 있으면 커밋
3. **배포 실행**: 
   - preview: `netlify deploy`
   - prod: `git push` 또는 `netlify deploy --prod`
4. **결과 보고**: 배포 URL 및 상태 출력

## 체크리스트
- [ ] 빌드 오류 없음
- [ ] 환경변수 설정 확인
- [ ] API 테스트 통과
- [ ] 모바일 반응형 확인
