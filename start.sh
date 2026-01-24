#!/bin/bash
# AI Debate Arena - 빠른 시작 스크립트

echo "⚔️ AI Debate Arena - Claude Code 프로젝트"
echo "=========================================="
echo ""

# 의존성 확인
if [ ! -d "node_modules" ]; then
    echo "📦 의존성 설치 중..."
    npm install
fi

echo ""
echo "📋 사용 가능한 명령어:"
echo "  /project:help      - 도움말"
echo "  /project:status    - 상태 확인"
echo "  /project:deploy    - 배포"
echo "  /project:feature   - 기능 추가"
echo "  /project:fix       - 버그 수정"
echo "  /project:character - 캐릭터 추가"
echo "  /project:test      - 테스트"
echo "  /project:plan      - 로드맵"
echo ""
echo "🚀 시작하려면:"
echo "  npm run dev        - 개발 서버"
echo "  npm run build      - 빌드"
echo ""
echo "📁 주요 파일:"
echo "  src/App.jsx        - 메인 앱"
echo "  netlify/functions/ - 서버리스 API"
echo "  CLAUDE.md          - 프로젝트 문서"
echo ""
