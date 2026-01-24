# ⚔️ AI Debate Arena v2.5

AI 캐릭터들의 불꽃 토론! 🔥

## ✨ 기능

- **🎮 데모 모드**: API 키 없이 바로 실제 AI와 토론 (서버 API 키 사용)
- **🔑 내 API 키**: 자신의 Google AI / OpenAI 키로 더 많이 사용
- **🎭 12 캐릭터**: 꼰대 부장, MZ 신입, 소크라테스, 공자 등
- **🤖 AI 대결**: GPT vs Gemini vs Claude
- **💣 폭탄 질문**: 실시간 AI 반응
- **🔄 라운드 선택**: 2, 3, 5 라운드
- **📊 토론 수준**: 초급 / 중급 / 고급

---

## 🚀 Netlify 배포

### 1. GitHub에 푸시

```bash
git init
git add .
git commit -m "🚀 AI Debate Arena v2.5"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/ai-debate-arena.git
git push -u origin main
```

### 2. Netlify 연결

1. [app.netlify.com](https://app.netlify.com) 접속
2. "Add new site" → "Import an existing project"
3. GitHub 선택 → 저장소 선택
4. Deploy 클릭

### 3. ⚠️ 환경 변수 설정 (중요!)

데모 모드가 작동하려면 API 키 설정이 필요합니다:

1. Netlify 대시보드 → Site settings
2. **Environment variables** 클릭
3. **Add a variable** 클릭
4. Key: `GOOGLE_AI_API_KEY`
5. Value: 당신의 Google AI API 키
6. **Save** 클릭
7. **Deploys** → **Trigger deploy** → **Deploy site**

> Google AI API 키는 [aistudio.google.com](https://aistudio.google.com)에서 무료로 발급받을 수 있습니다.

---

## 💻 로컬 개발

```bash
npm install
npm run dev
```

로컬에서 데모 모드 테스트하려면 `.env` 파일 생성:
```
GOOGLE_AI_API_KEY=your_api_key_here
```

그리고 `netlify dev` 명령으로 실행:
```bash
npm i -g netlify-cli
netlify dev
```

---

## 📁 구조

```
ai-debate-arena/
├── netlify/functions/
│   └── ai-chat.js      # 서버리스 함수 (API 키 보호)
├── src/
│   ├── App.jsx         # 메인 앱
│   ├── main.jsx
│   └── index.css
├── public/
├── netlify.toml        # Netlify 설정
└── package.json
```

---

## 🔐 보안

- 데모 모드의 API 키는 서버리스 함수에서만 사용
- 클라이언트에 API 키 노출 없음
- 환경 변수로 안전하게 관리

---

Made with ❤️ by Jay
