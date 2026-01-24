import React, { useState, useRef, useEffect } from 'react';

// ============ 데이터 ============
// 캐릭터 스탯: intelligence(지성), aggression(공격성), humor(유머), logic(논리력), empathy(공감력)
const CHARACTERS = {
  '꼰대 부장': { emoji: '☕', bg: 'from-amber-700 to-yellow-800', stats: { intelligence: 60, aggression: 80, humor: 30, logic: 50, empathy: 20 }, type: '공격형' },
  'MZ 신입': { emoji: '🎧', bg: 'from-pink-600 to-purple-700', stats: { intelligence: 55, aggression: 50, humor: 85, logic: 45, empathy: 70 }, type: '균형형' },
  '소크라테스': { emoji: '🏛️', bg: 'from-blue-700 to-indigo-800', stats: { intelligence: 95, aggression: 30, humor: 40, logic: 98, empathy: 60 }, type: '논리형' },
  '공자': { emoji: '📜', bg: 'from-red-700 to-orange-800', stats: { intelligence: 90, aggression: 15, humor: 25, logic: 85, empathy: 95 }, type: '공감형' },
  '로켓맨 CEO': { emoji: '🚀', bg: 'from-gray-700 to-slate-800', stats: { intelligence: 88, aggression: 75, humor: 60, logic: 80, empathy: 25 }, type: '공격형' },
  '투자의 현인': { emoji: '💰', bg: 'from-green-700 to-emerald-800', stats: { intelligence: 92, aggression: 40, humor: 50, logic: 90, empathy: 55 }, type: '논리형' },
  '빅보스 회장': { emoji: '🏢', bg: 'from-slate-700 to-zinc-800', stats: { intelligence: 75, aggression: 90, humor: 20, logic: 70, empathy: 10 }, type: '공격형' },
  '간디': { emoji: '☮️', bg: 'from-orange-600 to-yellow-700', stats: { intelligence: 88, aggression: 5, humor: 35, logic: 75, empathy: 99 }, type: '공감형' },
  '니체': { emoji: '⚡', bg: 'from-purple-800 to-red-900', stats: { intelligence: 95, aggression: 85, humor: 45, logic: 90, empathy: 30 }, type: '공격형' },
  '아인슈타인': { emoji: '🧠', bg: 'from-blue-600 to-cyan-700', stats: { intelligence: 99, aggression: 20, humor: 55, logic: 95, empathy: 50 }, type: '논리형' },
  '할머니': { emoji: '👵', bg: 'from-orange-500 to-amber-600', stats: { intelligence: 50, aggression: 10, humor: 70, logic: 35, empathy: 98 }, type: '공감형' },
  '외계인': { emoji: '👽', bg: 'from-purple-600 to-indigo-700', stats: { intelligence: 85, aggression: 45, humor: 90, logic: 60, empathy: 40 }, type: '균형형' },
};

// 스탯 라벨 및 아이콘
const STAT_LABELS = {
  intelligence: { label: '지성', icon: '🧠', color: 'from-blue-500 to-cyan-500' },
  aggression: { label: '공격성', icon: '⚔️', color: 'from-red-500 to-orange-500' },
  humor: { label: '유머', icon: '😂', color: 'from-yellow-500 to-amber-500' },
  logic: { label: '논리력', icon: '🎯', color: 'from-purple-500 to-indigo-500' },
  empathy: { label: '공감력', icon: '💕', color: 'from-pink-500 to-rose-500' },
};

const AI_MODELS = {
  'GPT-4': { emoji: '🟢', bg: 'from-green-600 to-emerald-700' },
  'Gemini': { emoji: '🔵', bg: 'from-blue-600 to-indigo-700' },
  'Claude': { emoji: '🟠', bg: 'from-orange-600 to-amber-700' },
};

const TOPICS = ["재택근무 vs 사무실 출근", "AI가 인류를 대체할까?", "돈이 행복을 살 수 있나?", "결혼은 필수인가 선택인가", "SNS는 득인가 독인가", "성공의 기준은 무엇인가"];

const LEVELS = [
  { id: 'easy', name: '🌱 초급', desc: '짧고 쉬운 토론' },
  { id: 'medium', name: '🌿 중급', desc: '적당한 깊이' },
  { id: 'hard', name: '🌳 고급', desc: '깊이 있는 토론' },
];

// ============ 에러 메시지 ============
const ERROR_MESSAGES = {
  TIMEOUT: { icon: '⏱️', title: '응답 시간 초과', message: 'AI가 생각하는데 너무 오래 걸려요. 다시 시도해주세요.', retryable: true, color: 'orange' },
  NETWORK: { icon: '📡', title: '네트워크 오류', message: '인터넷 연결을 확인해주세요.', retryable: true, color: 'red' },
  RATE_LIMIT: { icon: '☕', title: 'API 한도 초과', message: '잠시 후에 다시 시도해주세요. 내 API 키를 사용하면 더 많이 가능해요!', retryable: true, color: 'yellow', suggestByok: true },
  QUOTA_ZERO: { icon: '💳', title: 'API 할당량 없음', message: 'API 키에 무료 크레딧이 없어요. Google AI Studio에서 결제 설정을 확인하거나 새 API 키를 발급받으세요!', retryable: false, color: 'red', suggestByok: true },
  AUTH: { icon: '🔑', title: 'API 키 오류', message: 'API 키를 확인해주세요.', retryable: false, color: 'red' },
  SERVER: { icon: '🔧', title: '서버 오류', message: '서버에 문제가 생겼어요. 잠시 후 다시 시도해주세요.', retryable: true, color: 'red' },
  DEMO_SERVER: { icon: '🔧', title: '기본 서버 오류', message: '기본 서버에 문제가 생겼어요. 내 API 키를 사용해보세요! (Gemini 무료)', retryable: true, color: 'red', suggestByok: true },
  EMPTY_RESPONSE: { icon: '🤔', title: '응답 없음', message: 'AI가 응답을 생성하지 못했어요.', retryable: true, color: 'yellow' },
  OFFLINE: { icon: '📵', title: '오프라인', message: '인터넷 연결이 끊어졌어요.', retryable: false, color: 'red' },
  UNKNOWN: { icon: '❓', title: '알 수 없는 오류', message: '문제가 발생했어요. 다시 시도해주세요.', retryable: true, color: 'purple' },
};

// 에러 메시지/코드에서 유형 판별
const parseError = (error, code, isDemo = false) => {
  // code가 있으면 우선 사용
  if (code && ERROR_MESSAGES[code]) {
    // 데모 모드에서 서버/인증 에러면 DEMO_SERVER 사용
    if (isDemo && (code === 'SERVER' || code === 'AUTH')) {
      return ERROR_MESSAGES.DEMO_SERVER;
    }
    return ERROR_MESSAGES[code];
  }

  // 에러 메시지에서 유형 판별
  const msg = (error?.message || error || '').toLowerCase();

  if (msg.includes('timeout') || msg.includes('시간 초과') || msg.includes('abort')) {
    return ERROR_MESSAGES.TIMEOUT;
  }
  if (msg.includes('network') || msg.includes('네트워크') || msg.includes('fetch')) {
    return ERROR_MESSAGES.NETWORK;
  }
  // limit: 0 또는 quota exceeded with 0 = 할당량이 아예 없음 (결제 필요)
  if (msg.includes('limit: 0') || msg.includes('limit\":0') || (msg.includes('quota') && msg.includes('0'))) {
    return ERROR_MESSAGES.QUOTA_ZERO;
  }
  if (msg.includes('quota') || msg.includes('rate') || msg.includes('limit') || msg.includes('429')) {
    return ERROR_MESSAGES.RATE_LIMIT;
  }
  if (msg.includes('api key') || msg.includes('invalid') || msg.includes('unauthorized') || msg.includes('401') || msg.includes('403')) {
    return isDemo ? ERROR_MESSAGES.DEMO_SERVER : ERROR_MESSAGES.AUTH;
  }
  if (msg.includes('500') || msg.includes('502') || msg.includes('503') || msg.includes('504') || msg.includes('server')) {
    return isDemo ? ERROR_MESSAGES.DEMO_SERVER : ERROR_MESSAGES.SERVER;
  }

  return ERROR_MESSAGES.UNKNOWN;
};

// ============ 카카오 애드핏 광고 ============
// 광고 단위 ID 설정 (https://adfit.kakao.com 에서 발급)
const ADFIT_UNITS = {
  home: 'DAN-XXXXXXXXXX',      // 홈 화면 배너 (320x100)
  setup: 'DAN-XXXXXXXXXX',     // 설정 화면 배너 (320x50)
  debate: 'DAN-XXXXXXXXXX',    // 토론 화면 배너 (320x50)
};

// 카카오 애드핏 배너 컴포넌트
const KakaoAdFit = ({ unit, width = 320, height = 50, disabled = false }) => {
  const adRef = useRef(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    // 광고 비활성화 또는 이미 로드됨
    if (disabled || isLoaded) return;

    // 플레이스홀더 ID면 로드하지 않음
    if (unit.includes('XXXXXXXXXX')) return;

    const timer = setTimeout(() => {
      if (adRef.current && window.adfit) {
        try {
          // 기존 광고 요소 제거
          adRef.current.innerHTML = '';

          // 새 광고 요소 생성
          const ins = document.createElement('ins');
          ins.className = 'kakao_ad_area';
          ins.style.display = 'none';
          ins.setAttribute('data-ad-unit', unit);
          ins.setAttribute('data-ad-width', width.toString());
          ins.setAttribute('data-ad-height', height.toString());
          adRef.current.appendChild(ins);

          // 광고 로드
          window.adfit.display(unit);
          setIsLoaded(true);
        } catch (e) {
          console.log('AdFit load error:', e);
        }
      }
    }, 100);

    return () => clearTimeout(timer);
  }, [unit, width, height, disabled, isLoaded]);

  // 플레이스홀더 ID면 꿀팁/캐릭터 소개 표시
  if (unit.includes('XXXXXXXXXX')) {
    const tips = [
      { icon: '💡', title: '꿀팁', desc: '폭탄 질문으로 토론 흐름을 바꿔보세요!' },
      { icon: '🎭', title: '인기 캐릭터', desc: '꼰대 부장 vs MZ 신입이 가장 인기!' },
      { icon: '⚡', title: 'Gemini 무료', desc: 'Google AI Studio에서 API 키 무료 발급!' },
      { icon: '🔥', title: '핫한 주제', desc: '"AI가 인간을 대체할까?" 토론해보세요!' },
    ];
    const tip = tips[Math.floor(Date.now() / 10000) % tips.length];

    return (
      <div className={`my-3 ${height >= 100 ? '' : 'my-2'}`}>
        <div
          className="bg-gradient-to-r from-purple-500/20 to-pink-500/20 border border-purple-500/30 rounded-2xl flex items-center gap-3 px-4"
          style={{ height: `${Math.max(height, 60)}px`, margin: '0 auto', maxWidth: `${width}px` }}
        >
          <span className="text-2xl">{tip.icon}</span>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-bold text-purple-300">{tip.title}</p>
            <p className="text-[10px] text-gray-300 truncate">{tip.desc}</p>
          </div>
        </div>
      </div>
    );
  }

  if (disabled) return null;

  return (
    <div
      ref={adRef}
      className={`adfit-container ${height >= 100 ? 'adfit-container-100' : ''} my-2`}
      style={{ minHeight: `${height}px` }}
    />
  );
};

// 스탯 바 컴포넌트
const StatBar = ({ stat, value, compact = false }) => {
  const info = STAT_LABELS[stat];
  if (!info) return null;

  return (
    <div className={compact ? "flex items-center gap-1" : "mb-1"}>
      <div className={`flex items-center gap-1 ${compact ? 'w-12' : 'mb-0.5'}`}>
        <span className={compact ? "text-[8px]" : "text-[10px]"}>{info.icon}</span>
        {!compact && <span className="text-[9px] text-gray-400">{info.label}</span>}
      </div>
      <div className={`flex-1 h-1.5 bg-white/10 rounded-full overflow-hidden ${compact ? '' : 'mt-0.5'}`}>
        <div
          className={`h-full bg-gradient-to-r ${info.color} transition-all duration-500`}
          style={{ width: `${value}%` }}
        />
      </div>
      {!compact && <span className="text-[9px] text-gray-500 ml-1">{value}</span>}
    </div>
  );
};

// 캐릭터 카드 컴포넌트 (스탯 포함)
const CharacterCard = ({ name, info, selected, onClick, showStats = false }) => (
  <button
    onClick={onClick}
    className={`p-2 rounded-xl text-center active:scale-95 transition-all ${selected ? `bg-gradient-to-br ${info.bg} border-2 border-white/50` : 'bg-white/5 border border-white/10'}`}
  >
    <span className="text-xl">{info.emoji}</span>
    <p className="text-[8px] mt-0.5 truncate">{name}</p>
    {showStats && (
      <div className="mt-1 space-y-0.5">
        <StatBar stat="intelligence" value={info.stats.intelligence} compact />
        <StatBar stat="aggression" value={info.stats.aggression} compact />
      </div>
    )}
    {info.type && <span className={`text-[7px] px-1 py-0.5 rounded mt-1 inline-block ${
      info.type === '공격형' ? 'bg-red-500/30 text-red-300' :
      info.type === '논리형' ? 'bg-blue-500/30 text-blue-300' :
      info.type === '공감형' ? 'bg-pink-500/30 text-pink-300' :
      'bg-purple-500/30 text-purple-300'
    }`}>{info.type}</span>}
  </button>
);

// ============ 재판관 전용 캐릭터 ============
const JUDGES = {
  // 진중한 역사적 인물
  '링컨': { emoji: '🎩', bg: 'from-slate-700 to-gray-800', style: '공정하고 신중한', desc: '정의와 평등' },
  '처칠': { emoji: '🎖️', bg: 'from-blue-800 to-indigo-900', style: '단호하고 결단력 있는', desc: '리더십' },
  '마더 테레사': { emoji: '🙏', bg: 'from-sky-600 to-blue-700', style: '자비롭고 따뜻한', desc: '사랑과 봉사' },
  '공자': { emoji: '📜', bg: 'from-red-700 to-orange-800', style: '지혜롭고 중용적인', desc: '인의예지' },
  '솔로몬': { emoji: '👑', bg: 'from-yellow-600 to-amber-700', style: '지혜롭고 공정한', desc: '현명한 판단' },
  '아리스토텔레스': { emoji: '📚', bg: 'from-emerald-700 to-teal-800', style: '논리적이고 분석적인', desc: '논리와 윤리' },
  // 융통성 있는 캐릭터
  '셜록 홈즈': { emoji: '🔍', bg: 'from-amber-800 to-yellow-900', style: '날카롭고 분석적인', desc: '추리와 관찰' },
  '다이애나 비': { emoji: '👸', bg: 'from-pink-600 to-rose-700', style: '공감하고 따뜻한', desc: '소통과 공감' },
  '벤자민 프랭클린': { emoji: '⚡', bg: 'from-amber-600 to-orange-700', style: '실용적이고 재치있는', desc: '실용주의' },
  '마크 트웨인': { emoji: '✒️', bg: 'from-teal-600 to-cyan-700', style: '유쾌하고 풍자적인', desc: '유머와 통찰' },
};

// 재판관 추천 조합
const JUDGE_PRESETS = [
  { name: '균형 잡힌 심사', judges: ['링컨', '공자', '다이애나 비'], desc: '정의 + 지혜 + 공감' },
  { name: '논리적 심사', judges: ['아리스토텔레스', '셜록 홈즈', '처칠'], desc: '논리 + 추리 + 결단' },
  { name: '위트있는 심사', judges: ['마크 트웨인', '벤자민 프랭클린', '셜록 홈즈'], desc: '유머 + 실용 + 추리' },
  { name: '인문학적 심사', judges: ['공자', '솔로몬', '마더 테레사'], desc: '동서양 지혜' },
];

const DEMO_SCENARIOS = [
  { topic: "재택근무 vs 사무실", debaters: [{ name: '꼰대 부장', emoji: '☕', bg: 'from-amber-700 to-yellow-800' }, { name: 'MZ 신입', emoji: '🎧', bg: 'from-pink-600 to-purple-700' }],
    messages: [{ d: "꼰대 부장", t: "사무실 나와야 일이지!" }, { d: "MZ 신입", t: "성과로 평가하면 되죠~" }, { d: "bomb", t: "서로 바꿔서 일한다면?" }, { d: "꼰대 부장", t: "허허... 해보지 뭐." }, { d: "MZ 신입", t: "클라우드 쓰세요 ㅋㅋ" }] },
  { topic: "AI가 인류 위협?", debaters: [{ name: '아인슈타인', emoji: '🧠', bg: 'from-blue-600 to-cyan-700' }, { name: '외계인', emoji: '👽', bg: 'from-purple-600 to-indigo-700' }],
    messages: [{ d: "아인슈타인", t: "기술은 중립적이야." }, { d: "외계인", t: "우리도 비슷한 경험이..." }, { d: "bomb", t: "AI가 이 토론을 본다면?" }, { d: "아인슈타인", t: "재밌어 하지 않을까?" }, { d: "외계인", t: "이미 보고 있을지도..." }] },
];

// ============ 메인 앱 ============
export default function App() {
  // 화면 상태
  const [screen, setScreen] = useState('home');
  const [mode, setMode] = useState(null); // 'char' | 'ai'

  // API 모드: 'demo' (서버 API 키) | 'byok' (사용자 API 키)
  const [apiMode, setApiMode] = useState('demo');
  const [userApiKey, setUserApiKey] = useState('');
  const [apiProvider, setApiProvider] = useState('gemini'); // 'gemini' | 'openai' | 'claude'

  // 모달
  const [showApiModal, setShowApiModal] = useState(false);
  const [showHelpModal, setShowHelpModal] = useState(false);

  // 토론 설정
  const [debaters, setDebaters] = useState([]);
  const [topic, setTopic] = useState('');
  const [rounds, setRounds] = useState(3);
  const [level, setLevel] = useState('medium');

  // 재판관 시스템
  const [judges, setJudges] = useState([]);
  const [showJudgeModal, setShowJudgeModal] = useState(false);
  const [judgeResults, setJudgeResults] = useState(null);
  const [isJudging, setIsJudging] = useState(false);

  // 토론 진행
  const [msgs, setMsgs] = useState([]);
  const [round, setRound] = useState(1);
  const [loadingState, setLoadingState] = useState({
    isLoading: false,
    currentDebater: null,
    debaterIndex: 0,
    totalDebaters: 0,
    phase: null, // 'round' | 'bomb'
    startTime: null,
  });
  const [bomb, setBomb] = useState('');
  const [notice, setNotice] = useState(null);
  const [isOnline, setIsOnline] = useState(typeof navigator !== 'undefined' ? navigator.onLine : true);
  const [showDelayWarning, setShowDelayWarning] = useState(false);

  // 홈 데모
  const [demoStep, setDemoStep] = useState(0);
  const [demoMsgs, setDemoMsgs] = useState([]);
  const [scenarioIdx, setScenarioIdx] = useState(0);

  const endRef = useRef(null);

  // 스크롤
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [msgs]);

  // 알림 자동 숨김
  useEffect(() => {
    if (notice) {
      const t = setTimeout(() => setNotice(null), 5000);
      return () => clearTimeout(t);
    }
  }, [notice]);

  // 네트워크 상태 감지
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      setNotice({ type: 'success', icon: '📶', title: '연결됨', message: '인터넷에 연결되었어요!' });
    };
    const handleOffline = () => {
      setIsOnline(false);
      setNotice({ type: 'error', icon: '📵', title: '오프라인', message: '인터넷 연결이 끊어졌어요.' });
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // 로딩 지연 경고 (15초)
  useEffect(() => {
    if (loadingState.isLoading && loadingState.startTime) {
      const checkDelay = setInterval(() => {
        const elapsed = Date.now() - loadingState.startTime;
        if (elapsed > 15000 && !showDelayWarning) {
          setShowDelayWarning(true);
        }
      }, 1000);
      return () => clearInterval(checkDelay);
    } else {
      setShowDelayWarning(false);
    }
  }, [loadingState.isLoading, loadingState.startTime, showDelayWarning]);

  // 홈 데모 애니메이션
  useEffect(() => {
    if (screen !== 'home') return;
    const scenario = DEMO_SCENARIOS[scenarioIdx];
    if (demoStep < scenario.messages.length) {
      const t = setTimeout(() => {
        const m = scenario.messages[demoStep];
        const info = scenario.debaters.find(x => x.name === m.d);
        setDemoMsgs(p => [...p, m.d === 'bomb' ? { isBomb: true, text: m.t } : { debater: m.d, text: m.t, emoji: info?.emoji, bg: info?.bg }]);
        setDemoStep(p => p + 1);
      }, demoStep === 0 ? 500 : 1500);
      return () => clearTimeout(t);
    } else {
      const t = setTimeout(() => { setDemoStep(0); setDemoMsgs([]); setScenarioIdx(p => (p + 1) % DEMO_SCENARIOS.length); }, 2000);
      return () => clearTimeout(t);
    }
  }, [screen, demoStep, scenarioIdx]);

  const goHome = () => {
    setScreen('home'); setMode(null); setDebaters([]); setTopic('');
    setMsgs([]); setRound(1); setNotice(null);
    setLoadingState({ isLoading: false, currentDebater: null, debaterIndex: 0, totalDebaters: 0, phase: null, startTime: null });
    setJudges([]); setJudgeResults(null); setIsJudging(false);
  };

  // 재판관 판정 AI 호출
  const callJudgeAI = async (judgeName, debateContext) => {
    const judgeInfo = JUDGES[judgeName];
    if (!judgeInfo) return null;

    // 짧고 간결한 프롬프트
    const judgeSystemPrompt = `당신은 ${judgeInfo.style} "${judgeName}"입니다. 토론 심판관입니다.`;

    const judgeUserPrompt = `주제: "${topic}"
토론자: ${debaters[0]} vs ${debaters[1]}

토론 요약:
${debateContext.slice(0, 500)}

---
"${judgeName}"으로서 짧게 판정하세요 (1-2문장 심사평 + 각 점수/10 + 승자)`;

    try {
      if (apiMode === 'demo') {
        // 서버 함수로 심판 요청
        const res = await fetch('/.netlify/functions/ai-chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            character: judgeName,
            topic: topic,
            level: 'medium', // 심판은 간결하게
            context: judgeUserPrompt,
            bomb: null
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);

        // 텍스트에서 정보 추출
        return parseJudgeResponse(data.response);
      } else {
        // BYOK 모드
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 30000);

        let text = '';
        if (apiProvider === 'gemini') {
          const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${userApiKey}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts: [{ text: judgeSystemPrompt + '\n\n' + judgeUserPrompt }] }],
              generationConfig: { maxOutputTokens: 150, temperature: 0.8 },
            }),
            signal: controller.signal,
          });
          clearTimeout(timeoutId);
          const data = await res.json();
          text = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
        } else if (apiProvider === 'openai') {
          const res = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${userApiKey}` },
            body: JSON.stringify({
              model: 'gpt-4o-mini',
              messages: [{ role: 'system', content: judgeSystemPrompt }, { role: 'user', content: judgeUserPrompt }],
              max_tokens: 150, temperature: 0.8,
            }),
            signal: controller.signal,
          });
          clearTimeout(timeoutId);
          const data = await res.json();
          text = data.choices?.[0]?.message?.content || '';
        } else if (apiProvider === 'claude') {
          const res = await fetch('https://api.anthropic.com/v1/messages', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-api-key': userApiKey,
              'anthropic-version': '2023-06-01',
              'anthropic-dangerous-direct-browser-access': 'true',
            },
            body: JSON.stringify({
              model: 'claude-3-haiku-20240307',
              max_tokens: 150,
              system: judgeSystemPrompt,
              messages: [{ role: 'user', content: judgeUserPrompt }],
            }),
            signal: controller.signal,
          });
          clearTimeout(timeoutId);
          const data = await res.json();
          text = data.content?.[0]?.text || '';
        }

        return parseJudgeResponse(text);
      }
    } catch (err) {
      console.error('Judge AI error:', err);
      return { review: `(판정 실패: ${err.message})`, scores: { [debaters[0]]: 5, [debaters[1]]: 5 }, winner: '무승부' };
    }
  };

  // 재판관 응답 파싱
  const parseJudgeResponse = (text) => {
    // 점수 추출 시도 (숫자/10 또는 숫자점 형식)
    const scorePattern = /(\d+)\s*[점/]/g;
    const scores = {};
    let matches = [...text.matchAll(scorePattern)];
    if (matches.length >= 2) {
      scores[debaters[0]] = Math.min(10, parseInt(matches[0][1]));
      scores[debaters[1]] = Math.min(10, parseInt(matches[1][1]));
    } else {
      scores[debaters[0]] = 5;
      scores[debaters[1]] = 5;
    }

    // 승자 추출
    let winner = '무승부';
    if (text.includes(debaters[0]) && (text.includes('승') || text.includes('이김') || text.includes('우세'))) {
      if (!text.includes(debaters[1] + ' 승') && !text.includes(debaters[1] + '가 이') && !text.includes(debaters[1] + '이 이')) {
        winner = debaters[0];
      }
    }
    if (text.includes(debaters[1]) && (text.includes('승') || text.includes('이김') || text.includes('우세'))) {
      if (!text.includes(debaters[0] + ' 승') && !text.includes(debaters[0] + '가 이') && !text.includes(debaters[0] + '이 이')) {
        winner = debaters[1];
      }
    }
    // 점수로 승자 결정
    if (winner === '무승부' && scores[debaters[0]] !== scores[debaters[1]]) {
      winner = scores[debaters[0]] > scores[debaters[1]] ? debaters[0] : debaters[1];
    }

    return {
      review: text.trim(),
      scores,
      winner
    };
  };

  // 토론 종료 및 판정 시작
  const finishDebate = async () => {
    if (judges.length === 0) {
      setScreen('result');
      return;
    }

    setIsJudging(true);
    setScreen('result');

    const debateContext = msgs.map(m => m.isBomb ? `[폭탄 질문] ${m.text}` : `${m.debater}: ${m.text}`).join('\n');
    const results = [];

    for (const judgeName of judges) {
      const result = await callJudgeAI(judgeName, debateContext);
      if (result) {
        results.push({ judge: judgeName, ...result });
      }
    }

    // 최종 승자 계산
    const winCounts = {};
    debaters.forEach(d => winCounts[d] = 0);
    winCounts['무승부'] = 0;

    results.forEach(r => {
      if (r.winner && winCounts[r.winner] !== undefined) {
        winCounts[r.winner]++;
      } else {
        winCounts['무승부']++;
      }
    });

    const finalWinner = Object.entries(winCounts).reduce((a, b) => a[1] > b[1] ? a : b)[0];

    setJudgeResults({ results, finalWinner, winCounts });
    setIsJudging(false);
  };

  // 대화 컨텍스트 생성
  const getContext = () => msgs.slice(-6).map(m => m.isBomb ? `[폭탄 질문] ${m.text}` : `${m.debater}: ${m.text}`).join('\n');

  // AI 호출 (데모 모드: 서버 함수 / BYOK: 직접 호출)
  const callAI = async (character, isBomb = false, bombText = '') => {
    // 오프라인 체크
    if (!isOnline) {
      const err = new Error('오프라인 상태입니다');
      err.code = 'OFFLINE';
      throw err;
    }

    const context = getContext();
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000);

    try {
      if (apiMode === 'demo') {
        // 서버리스 함수 호출 (개발자 API 키 사용)
        const res = await fetch('/.netlify/functions/ai-chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ character, topic, level, context, bomb: isBomb ? bombText : null }),
          signal: controller.signal,
        });
        clearTimeout(timeoutId);

        // 응답 텍스트 먼저 읽기
        const responseText = await res.text();
        console.log('Server response:', res.status, responseText.substring(0, 200));

        // 빈 응답 체크
        if (!responseText || responseText.trim() === '') {
          const err = new Error('서버에서 빈 응답을 반환했습니다');
          err.code = 'EMPTY_RESPONSE';
          throw err;
        }

        // JSON 파싱
        let data;
        try {
          data = JSON.parse(responseText);
        } catch (parseErr) {
          console.error('JSON parse error:', parseErr, 'Response:', responseText);
          const err = new Error(`응답 파싱 실패: ${responseText.substring(0, 100)}`);
          err.code = 'SERVER';
          throw err;
        }

        if (!res.ok) {
          const err = new Error(data.error || 'API 오류');
          err.code = data.code || 'UNKNOWN';
          throw err;
        }
        return data.response;
      } else {
        // BYOK 모드 - 사용자 API 키로 직접 호출
        const levelConfig = { easy: { max: 80, temp: 0.7 }, medium: { max: 150, temp: 0.8 }, hard: { max: 300, temp: 0.9 } };
        const cfg = levelConfig[level] || levelConfig.medium;

        const systemPrompt = `당신은 "${character}" 캐릭터입니다. 캐릭터의 말투와 성격으로 토론하세요. 한국어로 답변.`;
        const userPrompt = isBomb
          ? `토론: "${topic}"\n맥락:\n${context}\n\n폭탄 질문: "${bombText}"\n\n"${character}"로서 반응하고 답변하세요.`
          : `토론: "${topic}"\n맥락:\n${context}\n\n"${character}"로서 의견을 말하세요.`;

        if (apiProvider === 'gemini') {
          // Google Gemini API
          const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${userApiKey}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts: [{ text: systemPrompt + '\n\n' + userPrompt }] }],
              generationConfig: { maxOutputTokens: cfg.max, temperature: cfg.temp },
            }),
            signal: controller.signal,
          });
          clearTimeout(timeoutId);
          if (!res.ok) {
            const errData = await res.json().catch(() => ({}));
            const err = new Error(errData.error?.message || `API 오류 (${res.status})`);
            err.code = res.status === 429 ? 'RATE_LIMIT' : res.status === 401 ? 'AUTH' : 'SERVER';
            throw err;
          }
          const data = await res.json();
          return data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || '응답 없음';
        } else if (apiProvider === 'openai') {
          // OpenAI API
          const res = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${userApiKey}` },
            body: JSON.stringify({
              model: 'gpt-4o-mini',
              messages: [{ role: 'system', content: systemPrompt }, { role: 'user', content: userPrompt }],
              max_tokens: cfg.max, temperature: cfg.temp,
            }),
            signal: controller.signal,
          });
          clearTimeout(timeoutId);
          if (!res.ok) {
            const errData = await res.json().catch(() => ({}));
            const err = new Error(errData.error?.message || `API 오류 (${res.status})`);
            err.code = res.status === 429 ? 'RATE_LIMIT' : res.status === 401 ? 'AUTH' : 'SERVER';
            throw err;
          }
          const data = await res.json();
          return data.choices?.[0]?.message?.content?.trim() || '응답 없음';
        } else if (apiProvider === 'claude') {
          // Anthropic Claude API
          const res = await fetch('https://api.anthropic.com/v1/messages', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-api-key': userApiKey,
              'anthropic-version': '2023-06-01',
              'anthropic-dangerous-direct-browser-access': 'true',
            },
            body: JSON.stringify({
              model: 'claude-3-haiku-20240307',
              max_tokens: cfg.max,
              system: systemPrompt,
              messages: [{ role: 'user', content: userPrompt }],
            }),
            signal: controller.signal,
          });
          clearTimeout(timeoutId);
          if (!res.ok) {
            const errData = await res.json().catch(() => ({}));
            const err = new Error(errData.error?.message || `API 오류 (${res.status})`);
            err.code = res.status === 429 ? 'RATE_LIMIT' : res.status === 401 ? 'AUTH' : 'SERVER';
            throw err;
          }
          const data = await res.json();
          return data.content?.[0]?.text?.trim() || '응답 없음';
        }
      }
    } catch (err) {
      clearTimeout(timeoutId);
      if (err.name === 'AbortError') {
        const timeoutErr = new Error('요청 시간 초과');
        timeoutErr.code = 'TIMEOUT';
        throw timeoutErr;
      }
      throw err;
    }
  };

  // 토론 시작
  const startDebate = () => {
    if (!topic.trim()) { setNotice({ type: 'warning', icon: '⚠️', title: '주제 필요', message: '토론 주제를 입력해주세요' }); return; }
    if (debaters.length < 2) { setNotice({ type: 'warning', icon: '⚠️', title: '토론자 필요', message: '토론자를 2명 이상 선택해주세요' }); return; }
    if (apiMode === 'byok' && !userApiKey.trim()) { setNotice({ type: 'warning', icon: '⚠️', title: 'API 키 필요', message: 'API 키를 입력해주세요' }); setShowApiModal(true); return; }
    if (!isOnline) { setNotice({ type: 'error', ...ERROR_MESSAGES.OFFLINE }); return; }
    setScreen('debate');
    setRound(1);
    setMsgs([]);
    setTimeout(() => runRound(), 100);
  };

  // 라운드 실행
  const runRound = async () => {
    setLoadingState({
      isLoading: true,
      currentDebater: debaters[0],
      debaterIndex: 1,
      totalDebaters: debaters.length,
      phase: 'round',
      startTime: Date.now(),
    });

    for (let i = 0; i < debaters.length; i++) {
      const name = debaters[i];
      const info = mode === 'ai' ? AI_MODELS[name] : CHARACTERS[name];

      setLoadingState(prev => ({
        ...prev,
        currentDebater: name,
        debaterIndex: i + 1,
      }));

      try {
        const text = await callAI(name);
        setMsgs(p => [...p, { debater: name, text, emoji: info.emoji, bg: info.bg }]);
      } catch (err) {
        console.error('API Error:', err, 'Code:', err.code, 'Message:', err.message);
        const errorInfo = parseError(err, err.code, apiMode === 'demo');
        const detailMsg = err.message && err.message !== errorInfo.title ? ` (${err.message})` : '';
        setNotice({ type: 'error', ...errorInfo, message: errorInfo.message + detailMsg, suggestByok: errorInfo.suggestByok });
        setMsgs(p => [...p, { debater: name, text: `(응답 실패 - ${errorInfo.icon} ${errorInfo.title}${detailMsg})`, emoji: info.emoji, bg: info.bg }]);
      }
    }

    setLoadingState({ isLoading: false, currentDebater: null, debaterIndex: 0, totalDebaters: 0, phase: null, startTime: null });
  };

  // 폭탄 질문
  const throwBomb = async () => {
    if (!bomb.trim() || loadingState.isLoading) return;
    if (!isOnline) { setNotice({ type: 'error', ...ERROR_MESSAGES.OFFLINE }); return; }

    const bombText = bomb;
    setMsgs(p => [...p, { isBomb: true, text: bombText }]);
    setBomb('');

    setLoadingState({
      isLoading: true,
      currentDebater: debaters[0],
      debaterIndex: 1,
      totalDebaters: debaters.length,
      phase: 'bomb',
      startTime: Date.now(),
    });

    for (let i = 0; i < debaters.length; i++) {
      const name = debaters[i];
      const info = mode === 'ai' ? AI_MODELS[name] : CHARACTERS[name];

      setLoadingState(prev => ({
        ...prev,
        currentDebater: name,
        debaterIndex: i + 1,
      }));

      try {
        const text = await callAI(name, true, bombText);
        setMsgs(p => [...p, { debater: name, text, emoji: info.emoji, bg: info.bg }]);
      } catch (err) {
        console.error('API Error:', err, 'Code:', err.code, 'Message:', err.message);
        const errorInfo = parseError(err, err.code, apiMode === 'demo');
        const detailMsg = err.message && err.message !== errorInfo.title ? ` (${err.message})` : '';
        setNotice({ type: 'error', ...errorInfo, message: errorInfo.message + detailMsg, suggestByok: errorInfo.suggestByok });
        setMsgs(p => [...p, { debater: name, text: `(응답 실패 - ${errorInfo.icon} ${errorInfo.title}${detailMsg})`, emoji: info.emoji, bg: info.bg }]);
      }
    }

    setLoadingState({ isLoading: false, currentDebater: null, debaterIndex: 0, totalDebaters: 0, phase: null, startTime: null });
  };

  const nextRound = () => { if (round < rounds) { setRound(p => p + 1); runRound(); } };

  // Notice 컴포넌트 렌더링
  const renderNotice = () => {
    if (!notice) return null;

    const colorMap = {
      error: 'bg-red-500/20 border-red-500/30 text-red-200',
      warning: 'bg-yellow-500/20 border-yellow-500/30 text-yellow-200',
      success: 'bg-green-500/20 border-green-500/30 text-green-200',
      info: 'bg-purple-500/20 border-purple-500/30 text-purple-200',
    };
    const colorClass = colorMap[notice.type] || colorMap.info;

    return (
      <div className={`rounded-xl p-3 border ${colorClass}`}>
        <div className="flex items-center gap-2">
          <span className="text-lg">{notice.icon}</span>
          <div className="flex-1">
            <p className="text-sm font-bold">{notice.title}</p>
            <p className="text-xs opacity-80">{notice.message}</p>
          </div>
          <button onClick={() => setNotice(null)} className="text-white/50 hover:text-white">✕</button>
        </div>
        {/* BYOK 모드 추천 버튼 */}
        {notice.suggestByok && apiMode === 'demo' && (
          <button
            onClick={() => { setShowApiModal(true); setNotice(null); }}
            className="mt-2 w-full py-2 bg-blue-500/30 hover:bg-blue-500/50 rounded-lg text-xs font-bold flex items-center justify-center gap-2"
          >
            🔑 내 API 키 사용하기 (Gemini 무료!)
          </button>
        )}
      </div>
    );
  };

  // 로딩 인디케이터 렌더링
  const renderLoadingIndicator = () => {
    if (!loadingState.isLoading) return null;

    const info = mode === 'ai'
      ? AI_MODELS[loadingState.currentDebater]
      : CHARACTERS[loadingState.currentDebater];

    return (
      <div className="flex justify-center py-4">
        <div className="bg-white/10 rounded-2xl p-4 border border-white/20 min-w-[200px]">
          {/* 현재 토론자 표시 */}
          <div className="flex items-center justify-center gap-3 mb-3">
            <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${info?.bg} flex items-center justify-center text-xl animate-pulse`}>
              {info?.emoji}
            </div>
            <div>
              <p className="text-sm font-bold text-white">{loadingState.currentDebater}</p>
              <p className="text-[10px] text-gray-400">
                {loadingState.phase === 'bomb' ? '💣 폭탄 응답 준비 중...' : '💭 발언 준비 중...'}
              </p>
            </div>
          </div>

          {/* 프로그레스 바 */}
          <div className="mb-2">
            <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-orange-500 to-pink-500 transition-all duration-300"
                style={{ width: `${(loadingState.debaterIndex / loadingState.totalDebaters) * 100}%` }}
              />
            </div>
            <p className="text-[10px] text-gray-400 text-center mt-1">
              {loadingState.debaterIndex}/{loadingState.totalDebaters} 토론자
            </p>
          </div>

          {/* 로딩 애니메이션 */}
          <div className="flex justify-center gap-1">
            {[0, 1, 2].map(i => (
              <div
                key={i}
                className="w-2 h-2 bg-orange-400 rounded-full animate-bounce"
                style={{ animationDelay: `${i * 0.15}s` }}
              />
            ))}
          </div>

          {/* 지연 경고 */}
          {showDelayWarning && (
            <div className="mt-3 p-2 bg-yellow-500/20 rounded-lg border border-yellow-500/30">
              <p className="text-[10px] text-yellow-200 text-center">
                ⏳ 응답이 지연되고 있어요. 조금만 기다려주세요...
              </p>
            </div>
          )}
        </div>
      </div>
    );
  };

  // ========== 홈 화면 ==========
  if (screen === 'home') {
    const scenario = DEMO_SCENARIOS[scenarioIdx];
    return (
      <div className="min-h-screen h-screen overflow-y-auto bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-white">
        <div className="max-w-md mx-auto px-4 py-5 pb-10">
          {/* 오프라인 경고 */}
          {!isOnline && (
            <div className="mb-3 bg-red-500/20 rounded-xl p-2 border border-red-500/30">
              <p className="text-xs text-red-200 text-center">📵 오프라인 상태입니다. 인터넷 연결을 확인해주세요.</p>
            </div>
          )}

          {/* 헤더 */}
          <div className="text-center mb-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-orange-500/20 rounded-full border border-orange-500/30 mb-2">
              <span className="relative flex h-2 w-2"><span className="animate-ping absolute h-full w-full rounded-full bg-orange-400 opacity-75"></span><span className="relative rounded-full h-2 w-2 bg-orange-500"></span></span>
              <span className="text-xs text-orange-300">LIVE</span>
            </div>
            <h1 className="text-3xl font-black mb-1">⚔️ AI Debate Arena</h1>
            <p className="text-gray-400 text-sm">AI 캐릭터들의 <span className="text-orange-400 font-bold">불꽃 토론</span> 🔥</p>
          </div>

          {/* 라이브 데모 */}
          <div className="relative bg-white/10 rounded-3xl p-4 mb-4 border border-white/20 overflow-hidden">
            <div className="absolute top-0 right-0 w-28 h-28 bg-purple-500/30 rounded-full blur-3xl"></div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-[10px] px-2 py-0.5 bg-red-500/40 rounded-full text-red-200 animate-pulse">● LIVE</span>
              <div className="flex gap-1">{DEMO_SCENARIOS.map((_, i) => <div key={i} className={`w-5 h-1 rounded ${i === scenarioIdx ? 'bg-orange-400' : 'bg-white/20'}`} />)}</div>
            </div>
            <p className="text-sm font-bold text-center mb-2 bg-black/30 rounded-lg py-1.5">🎯 {scenario.topic}</p>
            <div className="flex justify-center gap-3 mb-2">
              {scenario.debaters.map((d, i) => (
                <React.Fragment key={d.name}>
                  <div className="text-center">
                    <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${d.bg} flex items-center justify-center text-xl`}>{d.emoji}</div>
                    <p className="text-[9px] text-gray-400 mt-0.5">{d.name}</p>
                  </div>
                  {i === 0 && <span className="text-orange-500 font-black self-center text-sm">VS</span>}
                </React.Fragment>
              ))}
            </div>
            <div className="space-y-1.5 min-h-[90px] max-h-[100px] overflow-hidden">
              {demoMsgs.map((m, i) => {
                const isFirst = m.debater === scenario.debaters[0]?.name;
                return m.isBomb ? (
                  <div key={i} className="flex justify-center"><div className="bg-orange-500/40 border border-orange-500/50 rounded-xl px-3 py-1"><p className="text-[10px] font-bold text-orange-200">💣 {m.text}</p></div></div>
                ) : (
                  <div key={i} className={`flex ${isFirst ? 'justify-start' : 'justify-end'}`}>
                    <div className="max-w-[75%]">
                      <div className={`flex items-center gap-1 mb-0.5 ${!isFirst && 'justify-end'}`}><span className="text-xs">{m.emoji}</span><span className="text-[9px] text-gray-400">{m.debater}</span></div>
                      <div className={`rounded-xl px-2.5 py-1.5 bg-gradient-to-r ${m.bg}`}><p className="text-[10px] leading-snug">{m.text}</p></div>
                    </div>
                  </div>
                );
              })}
              {demoMsgs.length === 0 && <div className="flex items-center justify-center h-[70px]"><div className="flex gap-2">{scenario.debaters.map(d => <span key={d.name} className="text-2xl animate-bounce">{d.emoji}</span>)}</div></div>}
            </div>
          </div>

          {/* 홈 화면 광고 */}
          <KakaoAdFit unit={ADFIT_UNITS.home} width={320} height={100} />

          {/* 시작 버튼 */}
          <div className="bg-purple-500/10 rounded-3xl p-4 mb-4 border border-purple-500/20">
            <div className="text-center mb-3"><h2 className="text-lg font-bold">🚀 토론 시작!</h2></div>

            {/* API 모드 */}
            <div className="bg-black/30 rounded-xl p-2 mb-3">
              <div className="flex gap-2">
                <button onClick={() => setApiMode('demo')} className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${apiMode === 'demo' ? 'bg-green-500 text-white' : 'bg-white/10 text-gray-400'}`}>🌟 기본 (무료)</button>
                <button onClick={() => { setApiMode('byok'); if (!userApiKey) setShowApiModal(true); }} className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${apiMode === 'byok' ? 'bg-purple-500 text-white' : 'bg-white/10 text-gray-400'}`}>🔑 내 API 키</button>
              </div>
              <p className="text-[10px] text-center text-gray-500 mt-1.5">
                {apiMode === 'demo' ? '✨ Gemini AI로 바로 토론!' : userApiKey ? `✅ ${apiProvider === 'gemini' ? 'Gemini' : apiProvider === 'openai' ? 'OpenAI' : 'Claude'} 키 설정됨` : '⚠️ API 키 필요'}
              </p>
            </div>

            {/* 모드 선택 버튼 */}
            <div className="space-y-2">
              <button onClick={() => { setMode('char'); setScreen('setup'); }} className="w-full p-3 bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl flex items-center gap-3 active:scale-[0.98] transition-transform">
                <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center text-2xl">🎭</div>
                <div className="flex-1 text-left"><h3 className="font-bold">캐릭터 토론</h3><p className="text-[10px] text-white/70">꼰대 vs MZ 등 12캐릭터</p></div>
                <span className="text-xl">→</span>
              </button>
              <button onClick={() => { setMode('ai'); setScreen('setup'); }} className="w-full p-3 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-2xl flex items-center gap-3 active:scale-[0.98] transition-transform">
                <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center text-2xl">🤖</div>
                <div className="flex-1 text-left"><h3 className="font-bold">AI 모델 대결</h3><p className="text-[10px] text-white/70">GPT vs Gemini vs Claude</p></div>
                <span className="text-xl">→</span>
              </button>
            </div>
          </div>

          {/* 하단 버튼 */}
          <div className="grid grid-cols-4 gap-2">
            <button onClick={() => { setMode('char'); setScreen('setup'); }} className="p-2.5 bg-white/5 rounded-xl border border-white/10 hover:bg-white/10 active:scale-95"><span className="text-xl block">🎭</span><p className="text-[9px] text-gray-400 mt-0.5">캐릭터</p></button>
            <button onClick={() => { setMode('ai'); setScreen('setup'); }} className="p-2.5 bg-white/5 rounded-xl border border-white/10 hover:bg-white/10 active:scale-95"><span className="text-xl block">🤖</span><p className="text-[9px] text-gray-400 mt-0.5">AI대결</p></button>
            <button onClick={() => setShowApiModal(true)} className="p-2.5 bg-white/5 rounded-xl border border-white/10 hover:bg-white/10 active:scale-95"><span className="text-xl block">🔑</span><p className="text-[9px] text-gray-400 mt-0.5">API설정</p></button>
            <button onClick={() => setShowHelpModal(true)} className="p-2.5 bg-white/5 rounded-xl border border-white/10 hover:bg-white/10 active:scale-95"><span className="text-xl block">❓</span><p className="text-[9px] text-gray-400 mt-0.5">도움말</p></button>
          </div>
          <p className="text-center text-[9px] text-gray-600 mt-4">Made with ❤️ by Jay</p>
        </div>

        {/* API 모달 */}
        {showApiModal && (
          <div className="fixed inset-0 bg-black/90 flex items-center justify-center p-4 z-50" onClick={() => setShowApiModal(false)}>
            <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-3xl p-5 w-full max-w-md border border-white/10 max-h-[85vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
              <div className="text-center mb-4">
                <div className="w-14 h-14 bg-gradient-to-br from-orange-500 to-red-500 rounded-2xl flex items-center justify-center mx-auto mb-2"><span className="text-2xl">🔑</span></div>
                <h2 className="text-lg font-bold">API 키 설정</h2>
                <p className="text-[11px] text-gray-400">내 API 키를 사용하면 더 많이 사용할 수 있어요</p>
              </div>
              <div className="p-3 bg-green-500/20 rounded-xl border border-green-500/30 mb-4">
                <p className="text-sm text-green-300 font-semibold">💡 기본 모드는 무료!</p>
                <p className="text-[10px] text-gray-300 mt-1">API 키 없이도 바로 Gemini AI 토론을 즐길 수 있어요.</p>
              </div>
              <div className="mb-3">
                <label className="text-xs text-gray-400 mb-2 block">AI 제공자 선택</label>
                <div className="grid grid-cols-3 gap-2">
                  <button onClick={() => setApiProvider('gemini')} className={`py-2.5 rounded-xl text-xs font-bold transition-all ${apiProvider === 'gemini' ? 'bg-blue-500 ring-2 ring-blue-300' : 'bg-white/10'}`}>
                    <span className="block text-lg mb-0.5">🔵</span>
                    Gemini
                  </button>
                  <button onClick={() => setApiProvider('openai')} className={`py-2.5 rounded-xl text-xs font-bold transition-all ${apiProvider === 'openai' ? 'bg-green-500 ring-2 ring-green-300' : 'bg-white/10'}`}>
                    <span className="block text-lg mb-0.5">🟢</span>
                    OpenAI
                  </button>
                  <button onClick={() => setApiProvider('claude')} className={`py-2.5 rounded-xl text-xs font-bold transition-all ${apiProvider === 'claude' ? 'bg-orange-500 ring-2 ring-orange-300' : 'bg-white/10'}`}>
                    <span className="block text-lg mb-0.5">🟠</span>
                    Claude
                  </button>
                </div>
              </div>
              <div className="mb-4">
                <label className="text-xs text-gray-400 mb-2 block">
                  {apiProvider === 'gemini' && 'Google AI API 키'}
                  {apiProvider === 'openai' && 'OpenAI API 키'}
                  {apiProvider === 'claude' && 'Anthropic API 키'}
                </label>
                <input
                  type="password"
                  value={userApiKey}
                  onChange={e => setUserApiKey(e.target.value)}
                  placeholder={
                    apiProvider === 'gemini' ? 'AIza...' :
                    apiProvider === 'openai' ? 'sk-...' :
                    'sk-ant-...'
                  }
                  className="w-full bg-black/40 rounded-xl px-4 py-3 text-sm border border-white/10 outline-none focus:border-orange-500/50"
                />
                {/* API 키 발급 상세 가이드 */}
                <div className="mt-3 p-3 bg-blue-500/10 rounded-xl border border-blue-500/20">
                  {apiProvider === 'gemini' && (
                    <div className="text-[11px] text-gray-300">
                      <p className="font-bold text-blue-300 mb-1">🔵 Gemini API 키 발급 (무료!)</p>
                      <ol className="list-decimal list-inside space-y-0.5 text-[10px]">
                        <li>Google 계정으로 로그인</li>
                        <li><a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener" className="text-blue-400 underline">aistudio.google.com/apikey</a> 접속</li>
                        <li>"Create API Key" 클릭</li>
                        <li>키 복사 후 여기에 붙여넣기</li>
                      </ol>
                      <p className="mt-1 text-green-300">✅ 완전 무료! 분당 15회 요청 가능</p>
                    </div>
                  )}
                  {apiProvider === 'openai' && (
                    <div className="text-[11px] text-gray-300">
                      <p className="font-bold text-green-300 mb-1">🟢 OpenAI API 키 발급</p>
                      <ol className="list-decimal list-inside space-y-0.5 text-[10px]">
                        <li>OpenAI 계정 생성/로그인</li>
                        <li><a href="https://platform.openai.com/api-keys" target="_blank" rel="noopener" className="text-green-400 underline">platform.openai.com/api-keys</a> 접속</li>
                        <li>"Create new secret key" 클릭</li>
                        <li>키 복사 후 여기에 붙여넣기</li>
                      </ol>
                      <p className="mt-1 text-yellow-300">💳 신규 가입 시 $5 무료 크레딧</p>
                    </div>
                  )}
                  {apiProvider === 'claude' && (
                    <div className="text-[11px] text-gray-300">
                      <p className="font-bold text-orange-300 mb-1">🟠 Claude API 키 발급</p>
                      <ol className="list-decimal list-inside space-y-0.5 text-[10px]">
                        <li>Anthropic 계정 생성/로그인</li>
                        <li><a href="https://console.anthropic.com/settings/keys" target="_blank" rel="noopener" className="text-orange-400 underline">console.anthropic.com</a> 접속</li>
                        <li>Settings → API Keys → Create Key</li>
                        <li>키 복사 후 여기에 붙여넣기</li>
                      </ol>
                      <p className="mt-1 text-yellow-300">💳 신규 가입 시 $5 무료 크레딧</p>
                    </div>
                  )}
                </div>
              </div>
              {/* 모델 정보 */}
              <div className="mb-4 p-3 bg-white/5 rounded-xl border border-white/10">
                <p className="text-[10px] text-gray-400 mb-1">사용 모델</p>
                <p className="text-sm font-bold">
                  {apiProvider === 'gemini' && '🔵 Gemini 2.0 Flash'}
                  {apiProvider === 'openai' && '🟢 GPT-4o-mini'}
                  {apiProvider === 'claude' && '🟠 Claude 3 Haiku'}
                </p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => { setShowApiModal(false); setApiMode('demo'); }} className="flex-1 py-3 bg-white/10 rounded-xl font-bold text-sm active:scale-95">기본 모드</button>
                <button onClick={() => { setShowApiModal(false); if (userApiKey) setApiMode('byok'); }} className="flex-1 py-3 bg-gradient-to-r from-orange-500 to-red-500 rounded-xl font-bold text-sm active:scale-95">저장</button>
              </div>
            </div>
          </div>
        )}

        {/* 도움말 모달 */}
        {showHelpModal && (
          <div className="fixed inset-0 bg-black/90 flex items-center justify-center p-4 z-50" onClick={() => setShowHelpModal(false)}>
            <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-3xl p-5 w-full max-w-md border border-white/10 max-h-[85vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
              <div className="text-center mb-4">
                <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center mx-auto mb-2"><span className="text-2xl">❓</span></div>
                <h2 className="text-lg font-bold">사용 방법</h2>
              </div>
              <div className="space-y-3 text-sm">
                <div className="p-3 bg-white/5 rounded-xl">
                  <h3 className="font-bold text-green-400 mb-1">🌟 기본 모드 (무료)</h3>
                  <p className="text-gray-300 text-xs">API 키 없이 바로 실제 AI와 토론! 서버에서 제공하는 API로 작동합니다.</p>
                </div>
                <div className="p-3 bg-white/5 rounded-xl">
                  <h3 className="font-bold text-purple-400 mb-1">🔑 내 API 키</h3>
                  <p className="text-gray-300 text-xs">Gemini, OpenAI, Claude 중 선택! 내 키로 더 많이 사용 가능!</p>
                </div>
                <div className="p-3 bg-white/5 rounded-xl">
                  <h3 className="font-bold text-pink-400 mb-1">🎭 캐릭터 토론</h3>
                  <p className="text-gray-300 text-xs">꼰대 부장, MZ 신입, 소크라테스, 공자 등 12명의 개성있는 캐릭터!</p>
                </div>
                <div className="p-3 bg-white/5 rounded-xl">
                  <h3 className="font-bold text-orange-400 mb-1">💣 폭탄 질문</h3>
                  <p className="text-gray-300 text-xs">토론 중 예상치 못한 질문으로 판을 뒤집어보세요! AI가 실시간으로 반응합니다.</p>
                </div>
                <div className="p-3 bg-white/5 rounded-xl">
                  <h3 className="font-bold text-blue-400 mb-1">🌱🌿🌳 토론 수준</h3>
                  <p className="text-gray-300 text-xs">초급(짧고 쉬운), 중급(적당한 깊이), 고급(깊이 있는 토론) 선택 가능!</p>
                </div>
              </div>
              <button onClick={() => setShowHelpModal(false)} className="w-full mt-4 py-3 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl font-bold active:scale-95">확인</button>
            </div>
          </div>
        )}

        {/* 재판관 선택 모달 */}
        {showJudgeModal && (
          <div className="fixed inset-0 bg-black/90 flex items-center justify-center p-4 z-50" onClick={() => setShowJudgeModal(false)}>
            <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-3xl p-5 w-full max-w-md border border-white/10 max-h-[85vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
              <div className="text-center mb-4">
                <div className="w-14 h-14 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-2xl flex items-center justify-center mx-auto mb-2"><span className="text-2xl">⚖️</span></div>
                <h2 className="text-lg font-bold">재판관 선택</h2>
                <p className="text-[11px] text-gray-400">토론 후 판정할 재판관 3명을 선택하세요</p>
              </div>

              {/* 추천 조합 */}
              <div className="mb-4">
                <p className="text-xs text-gray-400 mb-2">🎯 추천 조합</p>
                <div className="space-y-2">
                  {JUDGE_PRESETS.map((preset, i) => (
                    <button
                      key={i}
                      onClick={() => setJudges(preset.judges.filter(j => !debaters.includes(j)))}
                      className="w-full p-2 bg-white/5 rounded-xl border border-white/10 flex items-center gap-2 active:scale-[0.98]"
                    >
                      <div className="flex -space-x-2">
                        {preset.judges.map(j => (
                          <div key={j} className={`w-8 h-8 rounded-full bg-gradient-to-br ${JUDGES[j]?.bg} flex items-center justify-center text-sm border-2 border-slate-800`}>
                            {JUDGES[j]?.emoji}
                          </div>
                        ))}
                      </div>
                      <div className="flex-1 text-left">
                        <p className="text-xs font-bold">{preset.name}</p>
                        <p className="text-[9px] text-gray-500">{preset.desc}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* 직접 선택 */}
              <div className="mb-4">
                <p className="text-xs text-gray-400 mb-2">⚖️ 직접 선택 <span className="text-purple-400">({judges.length}/3)</span></p>
                <div className="grid grid-cols-3 gap-2 max-h-[180px] overflow-y-auto">
                  {Object.entries(JUDGES).map(([name, info]) => (
                    <button
                      key={name}
                      onClick={() => setJudges(p => p.includes(name) ? p.filter(x => x !== name) : p.length < 3 ? [...p, name] : p)}
                      className={`p-2 rounded-xl text-center active:scale-95 ${judges.includes(name) ? `bg-gradient-to-br ${info.bg} border-2 border-yellow-400` : 'bg-white/5 border border-white/10'}`}
                    >
                      <span className="text-xl">{info.emoji}</span>
                      <p className="text-[9px] mt-0.5 font-bold">{name}</p>
                      <p className="text-[8px] text-gray-400">{info.desc}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* 선택된 재판관 */}
              {judges.length > 0 && (
                <div className="mb-4 p-3 bg-yellow-500/10 rounded-xl border border-yellow-500/20">
                  <p className="text-xs text-yellow-300 mb-2 text-center">선택된 재판관</p>
                  <div className="flex justify-center gap-3">
                    {judges.map(j => {
                      const info = JUDGES[j];
                      return (
                        <div key={j} className="text-center">
                          <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${info?.bg} flex items-center justify-center text-2xl border-2 border-yellow-400`}>{info?.emoji}</div>
                          <p className="text-[9px] text-gray-300 mt-1">{j}</p>
                          <p className="text-[8px] text-gray-500">{info?.desc}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="flex gap-2">
                <button onClick={() => { setJudges([]); setShowJudgeModal(false); }} className="flex-1 py-3 bg-white/10 rounded-xl font-bold text-sm active:scale-95">재판관 없이</button>
                <button onClick={() => setShowJudgeModal(false)} className="flex-1 py-3 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-xl font-bold text-sm active:scale-95">확인</button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ========== 설정 화면 ==========
  if (screen === 'setup') {
    const list = mode === 'ai' ? Object.entries(AI_MODELS) : Object.entries(CHARACTERS);
    const canStart = topic.trim() && debaters.length >= 2;
    return (
      <div className="min-h-screen h-screen overflow-y-auto bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-white p-4 pb-8">
        <div className="max-w-md mx-auto">
          {/* 헤더 */}
          <div className="flex items-center gap-3 mb-4">
            <button onClick={goHome} className="p-2.5 bg-white/10 rounded-xl active:scale-95">←</button>
            <div><h1 className="font-bold">{mode === 'ai' ? '🤖 AI 대결' : '🎭 캐릭터 토론'}</h1><p className="text-[10px] text-gray-500">설정</p></div>
            <span className={`ml-auto px-2 py-1 rounded text-[10px] font-bold ${apiMode === 'demo' ? 'bg-green-500/30 text-green-300' : 'bg-purple-500/30 text-purple-300'}`}>
              {apiMode === 'demo' ? '🎮 Gemini' : `🔑 ${apiProvider === 'gemini' ? 'Gemini' : apiProvider === 'openai' ? 'OpenAI' : 'Claude'}`}
            </span>
          </div>

          {/* 오프라인 경고 */}
          {!isOnline && (
            <div className="mb-3 bg-red-500/20 rounded-xl p-2 border border-red-500/30">
              <p className="text-xs text-red-200 text-center">📵 오프라인 상태입니다. 인터넷 연결을 확인해주세요.</p>
            </div>
          )}

          {/* 알림 */}
          {notice && <div className="mb-4">{renderNotice()}</div>}

          {/* 주제 */}
          <div className="mb-4">
            <p className="text-xs text-gray-400 mb-2">💬 토론 주제</p>
            <input value={topic} onChange={e => setTopic(e.target.value)} placeholder="직접 입력 또는 아래에서 선택" className="w-full bg-white/10 rounded-xl px-4 py-3 text-sm border border-white/10 outline-none focus:border-orange-500/50 mb-2" />
            <div className="flex flex-wrap gap-1.5">{TOPICS.map(t => <button key={t} onClick={() => setTopic(t)} className={`px-2.5 py-1 rounded-lg text-[10px] active:scale-95 ${topic === t ? 'bg-orange-500' : 'bg-white/10'}`}>{t}</button>)}</div>
          </div>

          {/* 토론자 */}
          <div className="mb-4">
            <p className="text-xs text-gray-400 mb-2">🎭 토론자 <span className="text-orange-400">({debaters.length}명)</span></p>
            <div className="grid grid-cols-4 gap-1.5 max-h-[180px] overflow-y-auto p-1">
              {list.map(([name, info]) => (
                <CharacterCard
                  key={name}
                  name={name}
                  info={info}
                  selected={debaters.includes(name)}
                  onClick={() => setDebaters(p => p.includes(name) ? p.filter(x => x !== name) : [...p, name])}
                  showStats={mode === 'char'}
                />
              ))}
            </div>
            {/* 선택된 토론자 스탯 비교 */}
            {mode === 'char' && debaters.length >= 2 && (
              <div className="mt-3 p-3 bg-white/5 rounded-xl border border-white/10">
                <p className="text-[10px] text-gray-400 mb-2 text-center">📊 스탯 비교</p>
                <div className="space-y-2">
                  {['intelligence', 'aggression', 'logic', 'empathy'].map(stat => (
                    <div key={stat} className="flex items-center gap-2">
                      <span className="text-[10px] w-16 text-right text-gray-400">{STAT_LABELS[stat].icon} {STAT_LABELS[stat].label}</span>
                      <div className="flex-1 flex items-center gap-1">
                        {debaters.slice(0, 2).map((d, i) => {
                          const charInfo = CHARACTERS[d];
                          return (
                            <div key={d} className="flex-1">
                              <div className={`h-2 rounded-full overflow-hidden ${i === 0 ? 'bg-blue-900/50' : 'bg-pink-900/50'}`}>
                                <div
                                  className={`h-full ${i === 0 ? 'bg-blue-500' : 'bg-pink-500'}`}
                                  style={{ width: `${charInfo?.stats?.[stat] || 0}%` }}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                  <div className="flex justify-between text-[9px] text-gray-500 mt-1">
                    <span>{CHARACTERS[debaters[0]]?.emoji} {debaters[0]}</span>
                    <span>{debaters[1]} {CHARACTERS[debaters[1]]?.emoji}</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* 재판관 선택 */}
          {mode === 'char' && (
            <div className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs text-gray-400">⚖️ 재판관 <span className="text-purple-400">({judges.length}/3명)</span></p>
                <button onClick={() => setShowJudgeModal(true)} className="text-[10px] text-purple-400 underline">선택하기</button>
              </div>
              {judges.length > 0 ? (
                <div className="flex gap-2 justify-center p-2 bg-white/5 rounded-xl">
                  {judges.map(j => {
                    const info = JUDGES[j];
                    return (
                      <div key={j} className="text-center">
                        <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${info?.bg} flex items-center justify-center text-xl`}>{info?.emoji}</div>
                        <p className="text-[8px] text-gray-400 mt-0.5">{j}</p>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <button onClick={() => setShowJudgeModal(true)} className="w-full p-3 bg-purple-500/10 border border-purple-500/20 rounded-xl text-center">
                  <p className="text-sm">⚖️ 재판관 선택하기</p>
                  <p className="text-[10px] text-gray-400">토론 후 AI 판정을 받아보세요!</p>
                </button>
              )}
            </div>
          )}

          {/* 라운드 수 */}
          <div className="mb-4">
            <p className="text-xs text-gray-400 mb-2">🔄 라운드 수</p>
            <div className="flex gap-2">
              {[2, 3, 5].map(n => (
                <button key={n} onClick={() => setRounds(n)} className={`flex-1 py-2.5 rounded-xl font-bold active:scale-95 ${rounds === n ? 'bg-orange-500' : 'bg-white/10'}`}>{n}R</button>
              ))}
            </div>
          </div>

          {/* 토론 수준 */}
          <div className="mb-4">
            <p className="text-xs text-gray-400 mb-2">📊 토론 수준</p>
            <div className="flex gap-2">
              {LEVELS.map(l => (
                <button key={l.id} onClick={() => setLevel(l.id)} className={`flex-1 py-2 rounded-xl text-center active:scale-95 ${level === l.id ? 'bg-purple-500' : 'bg-white/10'}`}>
                  <p className="text-sm font-bold">{l.name}</p>
                  <p className="text-[9px] text-white/60">{l.desc}</p>
                </button>
              ))}
            </div>
          </div>

          {/* 설정 화면 광고 */}
          <KakaoAdFit unit={ADFIT_UNITS.setup} width={320} height={50} />

          {/* 시작 버튼 */}
          <button onClick={startDebate} disabled={!canStart || !isOnline} className={`w-full py-4 rounded-2xl font-bold text-lg active:scale-[0.98] transition-all ${canStart && isOnline ? 'bg-gradient-to-r from-orange-500 to-red-500' : 'bg-gray-700 cursor-not-allowed'}`}>
            {!isOnline ? '📵 오프라인' : canStart ? '⚔️ 토론 시작!' : '주제 + 토론자 2명 선택'}
          </button>
        </div>

        {/* 재판관 선택 모달 (설정 화면용) */}
        {showJudgeModal && (
          <div className="fixed inset-0 bg-black/90 flex items-center justify-center p-4 z-50" onClick={() => setShowJudgeModal(false)}>
            <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-3xl p-5 w-full max-w-md border border-white/10 max-h-[85vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
              <div className="text-center mb-4">
                <div className="w-14 h-14 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-2xl flex items-center justify-center mx-auto mb-2"><span className="text-2xl">⚖️</span></div>
                <h2 className="text-lg font-bold">재판관 선택</h2>
                <p className="text-[11px] text-gray-400">토론 후 판정할 재판관 3명을 선택하세요</p>
              </div>

              {/* 추천 조합 */}
              <div className="mb-4">
                <p className="text-xs text-gray-400 mb-2">🎯 추천 조합</p>
                <div className="space-y-2">
                  {JUDGE_PRESETS.map((preset, i) => (
                    <button
                      key={i}
                      onClick={() => setJudges(preset.judges.filter(j => !debaters.includes(j)))}
                      className="w-full p-2 bg-white/5 rounded-xl border border-white/10 flex items-center gap-2 active:scale-[0.98]"
                    >
                      <div className="flex -space-x-2">
                        {preset.judges.map(j => (
                          <div key={j} className={`w-8 h-8 rounded-full bg-gradient-to-br ${JUDGES[j]?.bg} flex items-center justify-center text-sm border-2 border-slate-800`}>
                            {JUDGES[j]?.emoji}
                          </div>
                        ))}
                      </div>
                      <div className="flex-1 text-left">
                        <p className="text-xs font-bold">{preset.name}</p>
                        <p className="text-[9px] text-gray-500">{preset.desc}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* 직접 선택 */}
              <div className="mb-4">
                <p className="text-xs text-gray-400 mb-2">⚖️ 직접 선택 <span className="text-purple-400">({judges.length}/3)</span></p>
                <div className="grid grid-cols-3 gap-2 max-h-[180px] overflow-y-auto">
                  {Object.entries(JUDGES).map(([name, info]) => (
                    <button
                      key={name}
                      onClick={() => setJudges(p => p.includes(name) ? p.filter(x => x !== name) : p.length < 3 ? [...p, name] : p)}
                      className={`p-2 rounded-xl text-center active:scale-95 ${judges.includes(name) ? `bg-gradient-to-br ${info.bg} border-2 border-yellow-400` : 'bg-white/5 border border-white/10'}`}
                    >
                      <span className="text-xl">{info.emoji}</span>
                      <p className="text-[9px] mt-0.5 font-bold">{name}</p>
                      <p className="text-[8px] text-gray-400">{info.desc}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* 선택된 재판관 */}
              {judges.length > 0 && (
                <div className="mb-4 p-3 bg-yellow-500/10 rounded-xl border border-yellow-500/20">
                  <p className="text-xs text-yellow-300 mb-2 text-center">선택된 재판관</p>
                  <div className="flex justify-center gap-3">
                    {judges.map(j => {
                      const info = JUDGES[j];
                      return (
                        <div key={j} className="text-center">
                          <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${info?.bg} flex items-center justify-center text-2xl border-2 border-yellow-400`}>{info?.emoji}</div>
                          <p className="text-[9px] text-gray-300 mt-1">{j}</p>
                          <p className="text-[8px] text-gray-500">{info?.desc}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="flex gap-2">
                <button onClick={() => { setJudges([]); setShowJudgeModal(false); }} className="flex-1 py-3 bg-white/10 rounded-xl font-bold text-sm active:scale-95">재판관 없이</button>
                <button onClick={() => setShowJudgeModal(false)} className="flex-1 py-3 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-xl font-bold text-sm active:scale-95">확인</button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ========== 토론 화면 ==========
  if (screen === 'debate') {
    return (
      <div className="min-h-screen h-screen overflow-hidden bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-white flex flex-col">
        {/* 헤더 */}
        <div className="p-3 border-b border-white/10 bg-black/30">
          <div className="flex items-center justify-between">
            <button onClick={goHome} className="p-2 bg-white/10 rounded-xl active:scale-95">←</button>
            <div className="text-center">
              <div className="flex items-center justify-center gap-1.5 mb-0.5">
                <span className="px-1.5 py-0.5 bg-red-500/40 rounded text-[9px] text-red-200 animate-pulse">● LIVE</span>
                <span className="text-[10px] text-gray-400">R{round}/{rounds}</span>
                <span className="text-[9px] px-1.5 py-0.5 rounded bg-purple-500/30 text-purple-300">{LEVELS.find(l => l.id === level)?.name}</span>
              </div>
              <p className="text-xs font-bold truncate max-w-[150px]">{topic}</p>
            </div>
            <div className="flex -space-x-1.5">
              {debaters.map(name => { const info = mode === 'ai' ? AI_MODELS[name] : CHARACTERS[name]; return <div key={name} className={`w-7 h-7 rounded-full bg-gradient-to-br ${info?.bg} flex items-center justify-center text-xs border-2 border-slate-900`}>{info?.emoji}</div>; })}
            </div>
          </div>
        </div>

        {/* 오프라인 경고 */}
        {!isOnline && (
          <div className="mx-3 mt-2 bg-red-500/20 rounded-xl p-2 border border-red-500/30">
            <p className="text-xs text-red-200 text-center">📵 오프라인 상태입니다. 인터넷 연결을 확인해주세요.</p>
          </div>
        )}

        {/* 알림 */}
        {notice && <div className="mx-3 mt-2">{renderNotice()}</div>}

        {/* 메시지 */}
        <div className="flex-1 overflow-y-auto p-3 space-y-3">
          {msgs.map((m, i) => {
            if (m.isBomb) return <div key={i} className="flex justify-center"><div className="bg-orange-500/30 border border-orange-500/50 rounded-2xl px-4 py-2"><p className="text-sm font-bold text-orange-200">💣 {m.text}</p></div></div>;
            const isFirst = m.debater === debaters[0];
            return (
              <div key={i} className={`flex ${isFirst ? 'justify-start' : 'justify-end'}`}>
                <div className="max-w-[82%]">
                  <div className={`flex items-center gap-1.5 mb-1 ${!isFirst && 'justify-end'}`}><div className={`w-5 h-5 rounded-full bg-gradient-to-br ${m.bg} flex items-center justify-center text-xs`}>{m.emoji}</div><span className="text-[10px] text-gray-400">{m.debater}</span></div>
                  <div className={`rounded-2xl px-3 py-2.5 bg-gradient-to-br ${m.bg}`}><p className="text-sm leading-relaxed">{m.text}</p></div>
                </div>
              </div>
            );
          })}
          {renderLoadingIndicator()}
          <div ref={endRef} />
        </div>

        {/* 하단 */}
        <div className="p-3 border-t border-white/10 bg-black/30">
          {/* 토론 화면 광고 */}
          <KakaoAdFit unit={ADFIT_UNITS.debate} width={320} height={50} />

          <div className="flex gap-2 mb-2">
            <input value={bomb} onChange={e => setBomb(e.target.value)} placeholder="💣 폭탄 질문 던지기!" className="flex-1 bg-white/10 rounded-xl px-3 py-3 text-sm border border-white/10 outline-none focus:border-orange-500/50" onKeyDown={e => e.key === 'Enter' && throwBomb()} disabled={!isOnline} />
            <button onClick={throwBomb} disabled={!bomb.trim() || loadingState.isLoading || !isOnline} className="px-4 py-3 bg-gradient-to-r from-orange-500 to-red-500 rounded-xl font-bold disabled:opacity-50 active:scale-95">💣</button>
          </div>
          {round < rounds ? (
            <button onClick={nextRound} disabled={loadingState.isLoading || !isOnline} className="w-full py-3.5 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl font-bold disabled:opacity-50 active:scale-95">다음 라운드 →</button>
          ) : (
            <button onClick={finishDebate} disabled={loadingState.isLoading} className="w-full py-3.5 bg-gradient-to-r from-green-500 to-emerald-500 rounded-xl font-bold active:scale-95 disabled:opacity-50">
              {judges.length > 0 ? `⚖️ 판정 받기 (${judges.length}명)` : '🏆 토론 종료!'}
            </button>
          )}
        </div>
      </div>
    );
  }

  // ========== 결과 화면 ==========
  if (screen === 'result') {
    // 토론 통계 계산
    const debaterStats = {};
    debaters.forEach(d => {
      debaterStats[d] = {
        messages: msgs.filter(m => m.debater === d).length,
        totalLength: msgs.filter(m => m.debater === d).reduce((sum, m) => sum + (m.text?.length || 0), 0),
      };
    });

    // 명언 추출 (가장 긴 메시지들)
    const quotes = msgs
      .filter(m => !m.isBomb && m.text && m.text.length > 20)
      .sort((a, b) => b.text.length - a.text.length)
      .slice(0, 2);

    return (
      <div className="min-h-screen h-screen overflow-y-auto bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-white">
        <div className="max-w-md mx-auto px-4 py-5 pb-10">
          {/* 헤더 */}
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-3xl mb-3">
              <span className="text-4xl">🏆</span>
            </div>
            <h1 className="text-2xl font-black mb-1">토론 결과</h1>
            <p className="text-gray-400 text-sm">{topic}</p>
          </div>

          {/* 참가자 */}
          <div className="bg-white/10 rounded-2xl p-4 mb-4 border border-white/20">
            <p className="text-xs text-gray-400 mb-3 text-center">⚔️ 토론자</p>
            <div className="flex justify-center items-center gap-4">
              {debaters.map((d, i) => {
                const info = mode === 'ai' ? AI_MODELS[d] : CHARACTERS[d];
                return (
                  <React.Fragment key={d}>
                    <div className="text-center">
                      <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${info?.bg} flex items-center justify-center text-3xl mb-1`}>{info?.emoji}</div>
                      <p className="text-sm font-bold">{d}</p>
                      <p className="text-[9px] text-gray-500">{debaterStats[d]?.messages}발언</p>
                    </div>
                    {i < debaters.length - 1 && <span className="text-2xl font-black text-orange-500">VS</span>}
                  </React.Fragment>
                );
              })}
            </div>
          </div>

          {/* 토론 통계 */}
          <div className="bg-white/10 rounded-2xl p-4 mb-4 border border-white/20">
            <p className="text-xs text-gray-400 mb-3 text-center">📊 토론 통계</p>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="p-2 bg-white/5 rounded-xl">
                <p className="text-xl font-bold text-purple-400">{rounds}</p>
                <p className="text-[9px] text-gray-500">라운드</p>
              </div>
              <div className="p-2 bg-white/5 rounded-xl">
                <p className="text-xl font-bold text-pink-400">{msgs.filter(m => !m.isBomb).length}</p>
                <p className="text-[9px] text-gray-500">총 발언</p>
              </div>
              <div className="p-2 bg-white/5 rounded-xl">
                <p className="text-xl font-bold text-orange-400">{msgs.filter(m => m.isBomb).length}</p>
                <p className="text-[9px] text-gray-500">폭탄 질문</p>
              </div>
            </div>
          </div>

          {/* 명언 */}
          {quotes.length > 0 && (
            <div className="bg-white/10 rounded-2xl p-4 mb-4 border border-white/20">
              <p className="text-xs text-gray-400 mb-3 text-center">💬 명언 TOP</p>
              <div className="space-y-2">
                {quotes.map((q, i) => {
                  const info = mode === 'ai' ? AI_MODELS[q.debater] : CHARACTERS[q.debater];
                  return (
                    <div key={i} className="p-3 bg-white/5 rounded-xl">
                      <p className="text-sm italic mb-2">"{q.text.length > 80 ? q.text.substring(0, 80) + '...' : q.text}"</p>
                      <div className="flex items-center gap-2">
                        <div className={`w-6 h-6 rounded-full bg-gradient-to-br ${info?.bg} flex items-center justify-center text-xs`}>{info?.emoji}</div>
                        <span className="text-[10px] text-gray-400">- {q.debater}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 재판관 판정 */}
          {judges.length > 0 && (
            <div className="bg-gradient-to-br from-yellow-500/20 to-orange-500/20 rounded-2xl p-4 mb-4 border border-yellow-500/30">
              <p className="text-xs text-yellow-300 mb-3 text-center">⚖️ 재판관 판정</p>

              {isJudging ? (
                <div className="text-center py-6">
                  <div className="flex justify-center gap-2 mb-3">
                    {judges.map((j, i) => (
                      <div key={j} className={`w-12 h-12 rounded-xl bg-gradient-to-br ${JUDGES[j]?.bg} flex items-center justify-center text-xl animate-pulse`} style={{ animationDelay: `${i * 0.2}s` }}>
                        {JUDGES[j]?.emoji}
                      </div>
                    ))}
                  </div>
                  <p className="text-sm text-gray-300">재판관들이 판정 중...</p>
                  <div className="flex justify-center gap-1 mt-2">
                    {[0, 1, 2].map(i => (
                      <div key={i} className="w-2 h-2 bg-yellow-400 rounded-full animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
                    ))}
                  </div>
                </div>
              ) : judgeResults ? (
                <div className="space-y-4">
                  {/* 개별 판정 */}
                  {judgeResults.results.map((r, i) => {
                    const info = JUDGES[r.judge];
                    return (
                      <div key={i} className="relative overflow-hidden">
                        {/* 배경 장식 */}
                        <div className={`absolute inset-0 bg-gradient-to-br ${info?.bg} opacity-10 rounded-2xl`} />
                        <div className="relative p-4 border border-white/10 rounded-2xl backdrop-blur-sm">
                          {/* 재판관 정보 */}
                          <div className="flex items-center gap-3 mb-3">
                            <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${info?.bg} flex items-center justify-center text-2xl shadow-lg`}>
                              {info?.emoji}
                            </div>
                            <div className="flex-1">
                              <p className="text-base font-bold">{r.judge}</p>
                              <p className="text-[10px] text-gray-400">{info?.style} · {info?.desc}</p>
                            </div>
                          </div>

                          {/* 심사평 - 예쁜 인용문 스타일 */}
                          <div className="relative mb-3 pl-4 border-l-2 border-yellow-500/50">
                            <span className="absolute -left-2 -top-1 text-2xl text-yellow-500/30">"</span>
                            <p className="text-sm text-gray-200 leading-relaxed font-medium">
                              {r.review.length > 100 ? r.review.substring(0, 100) + '...' : r.review}
                            </p>
                          </div>

                          {/* 점수 및 판정 */}
                          <div className="flex items-center justify-between pt-2 border-t border-white/10">
                            <div className="flex gap-2">
                              {Object.entries(r.scores || {}).map(([name, score]) => (
                                <div key={name} className="flex items-center gap-1 px-2 py-1 bg-white/5 rounded-lg">
                                  <span className="text-sm">{CHARACTERS[name]?.emoji || '🤖'}</span>
                                  <span className="text-xs font-bold text-yellow-400">{score}</span>
                                  <span className="text-[9px] text-gray-500">/10</span>
                                </div>
                              ))}
                            </div>
                            <div className={`px-3 py-1.5 rounded-lg font-bold text-xs ${
                              r.winner === '무승부'
                                ? 'bg-gray-500/20 text-gray-300 border border-gray-500/30'
                                : 'bg-green-500/20 text-green-300 border border-green-500/30'
                            }`}>
                              {r.winner === '무승부' ? '🤝 무승부' : `🏆 ${r.winner}`}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}

                  {/* 최종 판정 - 화려한 스타일 */}
                  <div className="relative overflow-hidden rounded-2xl">
                    <div className="absolute inset-0 bg-gradient-to-r from-yellow-500 via-orange-500 to-red-500 opacity-20" />
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(255,255,255,0.1),transparent_50%)]" />
                    <div className="relative p-5 border border-yellow-500/30 text-center">
                      <div className="inline-block px-3 py-1 bg-yellow-500/20 rounded-full mb-3">
                        <span className="text-xs font-bold text-yellow-300">⚖️ 최종 판정</span>
                      </div>
                      <p className="text-3xl font-black mb-2 bg-gradient-to-r from-yellow-300 via-orange-300 to-yellow-300 bg-clip-text text-transparent">
                        {judgeResults.finalWinner === '무승부' ? '🤝 무승부!' : `${CHARACTERS[judgeResults.finalWinner]?.emoji || '🏆'} ${judgeResults.finalWinner} 승리!`}
                      </p>
                      <div className="flex justify-center gap-3 text-sm">
                        {Object.entries(judgeResults.winCounts).filter(([k]) => k !== '무승부').map(([k, v]) => (
                          <span key={k} className="px-2 py-1 bg-white/10 rounded-lg">
                            {CHARACTERS[k]?.emoji} <span className="font-bold">{v}</span>표
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-center text-gray-400 text-sm py-4">판정 결과 없음</p>
              )}
            </div>
          )}

          {/* 버튼 */}
          <div className="space-y-2">
            <button onClick={goHome} className="w-full py-4 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl font-bold text-lg active:scale-[0.98]">
              🏠 홈으로
            </button>
            <button onClick={() => { setScreen('debate'); }} className="w-full py-3 bg-white/10 rounded-xl font-bold text-sm active:scale-95">
              📜 토론 다시 보기
            </button>
          </div>

          <p className="text-center text-[9px] text-gray-600 mt-6">Made with ❤️ by Jay</p>
        </div>
      </div>
    );
  }

  return null;
}
