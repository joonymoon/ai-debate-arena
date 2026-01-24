import React, { useState, useRef, useEffect } from 'react';

// ============ 데이터 ============
const CHARACTERS = {
  '꼰대 부장': { emoji: '☕', bg: 'from-amber-700 to-yellow-800' },
  'MZ 신입': { emoji: '🎧', bg: 'from-pink-600 to-purple-700' },
  '소크라테스': { emoji: '🏛️', bg: 'from-blue-700 to-indigo-800' },
  '공자': { emoji: '📜', bg: 'from-red-700 to-orange-800' },
  '로켓맨 CEO': { emoji: '🚀', bg: 'from-gray-700 to-slate-800' },
  '투자의 현인': { emoji: '💰', bg: 'from-green-700 to-emerald-800' },
  '빅보스 회장': { emoji: '🏢', bg: 'from-slate-700 to-zinc-800' },
  '간디': { emoji: '☮️', bg: 'from-orange-600 to-yellow-700' },
  '니체': { emoji: '⚡', bg: 'from-purple-800 to-red-900' },
  '아인슈타인': { emoji: '🧠', bg: 'from-blue-600 to-cyan-700' },
  '할머니': { emoji: '👵', bg: 'from-orange-500 to-amber-600' },
  '외계인': { emoji: '👽', bg: 'from-purple-600 to-indigo-700' },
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
  const [apiProvider, setApiProvider] = useState('google');
  
  // 모달
  const [showApiModal, setShowApiModal] = useState(false);
  const [showHelpModal, setShowHelpModal] = useState(false);
  
  // 토론 설정
  const [debaters, setDebaters] = useState([]);
  const [topic, setTopic] = useState('');
  const [rounds, setRounds] = useState(3);
  const [level, setLevel] = useState('medium');
  
  // 토론 진행
  const [msgs, setMsgs] = useState([]);
  const [round, setRound] = useState(1);
  const [loading, setLoading] = useState(false);
  const [bomb, setBomb] = useState('');
  const [notice, setNotice] = useState(null);
  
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
      const t = setTimeout(() => setNotice(null), 4000);
      return () => clearTimeout(t);
    }
  }, [notice]);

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
  };

  // 대화 컨텍스트 생성
  const getContext = () => msgs.slice(-6).map(m => m.isBomb ? `[폭탄 질문] ${m.text}` : `${m.debater}: ${m.text}`).join('\n');

  // AI 호출 (데모 모드: 서버 함수 / BYOK: 직접 호출)
  const callAI = async (character, isBomb = false, bombText = '') => {
    const context = getContext();
    
    if (apiMode === 'demo') {
      // 서버리스 함수 호출 (개발자 API 키 사용)
      const res = await fetch('/.netlify/functions/ai-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ character, topic, level, context, bomb: isBomb ? bombText : null }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'API 오류');
      return data.response;
    } else {
      // BYOK 모드 - 사용자 API 키로 직접 호출
      const levelConfig = { easy: { max: 80, temp: 0.7 }, medium: { max: 150, temp: 0.8 }, hard: { max: 300, temp: 0.9 } };
      const cfg = levelConfig[level] || levelConfig.medium;
      
      const systemPrompt = `당신은 "${character}" 캐릭터입니다. 캐릭터의 말투와 성격으로 토론하세요. 한국어로 답변.`;
      const userPrompt = isBomb 
        ? `토론: "${topic}"\n맥락:\n${context}\n\n폭탄 질문: "${bombText}"\n\n"${character}"로서 반응하고 답변하세요.`
        : `토론: "${topic}"\n맥락:\n${context}\n\n"${character}"로서 의견을 말하세요.`;

      if (apiProvider === 'google') {
        const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${userApiKey}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: systemPrompt + '\n\n' + userPrompt }] }],
            generationConfig: { maxOutputTokens: cfg.max, temperature: cfg.temp },
          }),
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err.error?.message || `API 오류 (${res.status})`);
        }
        const data = await res.json();
        return data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || '응답 없음';
      } else {
        const res = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${userApiKey}` },
          body: JSON.stringify({
            model: 'gpt-4o-mini',
            messages: [{ role: 'system', content: systemPrompt }, { role: 'user', content: userPrompt }],
            max_tokens: cfg.max, temperature: cfg.temp,
          }),
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err.error?.message || `API 오류 (${res.status})`);
        }
        const data = await res.json();
        return data.choices?.[0]?.message?.content?.trim() || '응답 없음';
      }
    }
  };

  // 토론 시작
  const startDebate = () => {
    if (!topic.trim()) { setNotice('⚠️ 토론 주제를 입력해주세요'); return; }
    if (debaters.length < 2) { setNotice('⚠️ 토론자를 2명 이상 선택해주세요'); return; }
    if (apiMode === 'byok' && !userApiKey.trim()) { setNotice('⚠️ API 키를 입력해주세요'); setShowApiModal(true); return; }
    setScreen('debate');
    setRound(1);
    setMsgs([]);
    setTimeout(() => runRound(), 100);
  };

  // 라운드 실행
  const runRound = async () => {
    setLoading(true);
    for (const name of debaters) {
      const info = mode === 'ai' ? AI_MODELS[name] : CHARACTERS[name];
      try {
        const text = await callAI(name);
        setMsgs(p => [...p, { debater: name, text, emoji: info.emoji, bg: info.bg }]);
      } catch (err) {
        console.error(err);
        if (err.message?.includes('quota') || err.message?.includes('rate')) {
          setNotice('☕ API 한도 초과! 잠시 후 다시 시도해주세요');
        } else if (err.message?.includes('API key') || err.message?.includes('invalid')) {
          setNotice('🔑 API 키를 확인해주세요');
        } else {
          setNotice('🤖 ' + (err.message || 'AI 응답 오류'));
        }
        setMsgs(p => [...p, { debater: name, text: '(응답 실패)', emoji: info.emoji, bg: info.bg }]);
      }
    }
    setLoading(false);
  };

  // 폭탄 질문
  const throwBomb = async () => {
    if (!bomb.trim() || loading) return;
    const bombText = bomb;
    setMsgs(p => [...p, { isBomb: true, text: bombText }]);
    setBomb('');
    setLoading(true);
    
    for (const name of debaters) {
      const info = mode === 'ai' ? AI_MODELS[name] : CHARACTERS[name];
      try {
        const text = await callAI(name, true, bombText);
        setMsgs(p => [...p, { debater: name, text, emoji: info.emoji, bg: info.bg }]);
      } catch (err) {
        console.error(err);
        setMsgs(p => [...p, { debater: name, text: '(응답 실패)', emoji: info.emoji, bg: info.bg }]);
      }
    }
    setLoading(false);
  };

  const nextRound = () => { if (round < rounds) { setRound(p => p + 1); runRound(); } };

  // ========== 홈 화면 ==========
  if (screen === 'home') {
    const scenario = DEMO_SCENARIOS[scenarioIdx];
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-white">
        <div className="max-w-md mx-auto px-4 py-5">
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

          {/* 시작 버튼 */}
          <div className="bg-purple-500/10 rounded-3xl p-4 mb-4 border border-purple-500/20">
            <div className="text-center mb-3"><h2 className="text-lg font-bold">🚀 토론 시작!</h2></div>
            
            {/* API 모드 */}
            <div className="bg-black/30 rounded-xl p-2 mb-3">
              <div className="flex gap-2">
                <button onClick={() => setApiMode('demo')} className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${apiMode === 'demo' ? 'bg-green-500 text-white' : 'bg-white/10 text-gray-400'}`}>🎮 데모 (무료)</button>
                <button onClick={() => { setApiMode('byok'); if (!userApiKey) setShowApiModal(true); }} className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${apiMode === 'byok' ? 'bg-purple-500 text-white' : 'bg-white/10 text-gray-400'}`}>🔑 내 API 키</button>
              </div>
              <p className="text-[10px] text-center text-gray-500 mt-1.5">{apiMode === 'demo' ? '✨ 바로 실제 AI와 토론!' : userApiKey ? '✅ API 키 설정됨' : '⚠️ API 키 필요'}</p>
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
                <p className="text-sm text-green-300 font-semibold">💡 데모 모드는 무료!</p>
                <p className="text-[10px] text-gray-300 mt-1">API 키 없이도 바로 실제 AI 토론을 즐길 수 있어요.</p>
              </div>
              <div className="mb-3">
                <label className="text-xs text-gray-400 mb-2 block">API 제공자</label>
                <div className="flex gap-2">
                  <button onClick={() => setApiProvider('google')} className={`flex-1 py-2 rounded-lg text-sm font-bold ${apiProvider === 'google' ? 'bg-blue-500' : 'bg-white/10'}`}>🔵 Google AI</button>
                  <button onClick={() => setApiProvider('openai')} className={`flex-1 py-2 rounded-lg text-sm font-bold ${apiProvider === 'openai' ? 'bg-green-500' : 'bg-white/10'}`}>🟢 OpenAI</button>
                </div>
              </div>
              <div className="mb-4">
                <label className="text-xs text-gray-400 mb-2 block">{apiProvider === 'google' ? 'Google AI API 키' : 'OpenAI API 키'}</label>
                <input type="password" value={userApiKey} onChange={e => setUserApiKey(e.target.value)} placeholder={apiProvider === 'google' ? 'AIza...' : 'sk-...'} className="w-full bg-black/40 rounded-xl px-4 py-3 text-sm border border-white/10 outline-none focus:border-orange-500/50" />
                <p className="text-[10px] text-gray-500 mt-1">{apiProvider === 'google' ? 'aistudio.google.com에서 무료 발급' : 'platform.openai.com에서 발급 (유료)'}</p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => { setShowApiModal(false); setApiMode('demo'); }} className="flex-1 py-3 bg-white/10 rounded-xl font-bold text-sm active:scale-95">데모 사용</button>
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
                  <h3 className="font-bold text-green-400 mb-1">🎮 데모 모드 (무료)</h3>
                  <p className="text-gray-300 text-xs">API 키 없이 바로 실제 AI와 토론! 서버에서 제공하는 API로 작동합니다.</p>
                </div>
                <div className="p-3 bg-white/5 rounded-xl">
                  <h3 className="font-bold text-purple-400 mb-1">🔑 내 API 키</h3>
                  <p className="text-gray-300 text-xs">Google AI 또는 OpenAI 키를 직접 입력해서 사용. 더 많이 사용할 수 있어요!</p>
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
      </div>
    );
  }

  // ========== 설정 화면 ==========
  if (screen === 'setup') {
    const list = mode === 'ai' ? Object.entries(AI_MODELS) : Object.entries(CHARACTERS);
    const canStart = topic.trim() && debaters.length >= 2;
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-white p-4">
        <div className="max-w-md mx-auto">
          {/* 헤더 */}
          <div className="flex items-center gap-3 mb-4">
            <button onClick={goHome} className="p-2.5 bg-white/10 rounded-xl active:scale-95">←</button>
            <div><h1 className="font-bold">{mode === 'ai' ? '🤖 AI 대결' : '🎭 캐릭터 토론'}</h1><p className="text-[10px] text-gray-500">설정</p></div>
            <span className={`ml-auto px-2 py-1 rounded text-[10px] font-bold ${apiMode === 'demo' ? 'bg-green-500/30 text-green-300' : 'bg-purple-500/30 text-purple-300'}`}>{apiMode === 'demo' ? '🎮 데모' : '🔑 내API'}</span>
          </div>

          {/* 알림 */}
          {notice && <div className="bg-purple-500/20 rounded-2xl p-3 mb-4 text-center border border-purple-500/30"><p className="text-sm text-purple-200">{notice}</p></div>}

          {/* 주제 */}
          <div className="mb-4">
            <p className="text-xs text-gray-400 mb-2">💬 토론 주제</p>
            <input value={topic} onChange={e => setTopic(e.target.value)} placeholder="직접 입력 또는 아래에서 선택" className="w-full bg-white/10 rounded-xl px-4 py-3 text-sm border border-white/10 outline-none focus:border-orange-500/50 mb-2" />
            <div className="flex flex-wrap gap-1.5">{TOPICS.map(t => <button key={t} onClick={() => setTopic(t)} className={`px-2.5 py-1 rounded-lg text-[10px] active:scale-95 ${topic === t ? 'bg-orange-500' : 'bg-white/10'}`}>{t}</button>)}</div>
          </div>

          {/* 토론자 */}
          <div className="mb-4">
            <p className="text-xs text-gray-400 mb-2">🎭 토론자 <span className="text-orange-400">({debaters.length}명)</span></p>
            <div className="grid grid-cols-4 gap-1.5 max-h-[140px] overflow-y-auto p-1">
              {list.map(([name, info]) => (
                <button key={name} onClick={() => setDebaters(p => p.includes(name) ? p.filter(x => x !== name) : [...p, name])} className={`p-2 rounded-xl text-center active:scale-95 transition-all ${debaters.includes(name) ? `bg-gradient-to-br ${info.bg} border-2 border-white/50` : 'bg-white/5 border border-white/10'}`}>
                  <span className="text-xl">{info.emoji}</span><p className="text-[8px] mt-0.5 truncate">{name}</p>
                </button>
              ))}
            </div>
          </div>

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
          <div className="mb-5">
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

          {/* 시작 버튼 */}
          <button onClick={startDebate} disabled={!canStart} className={`w-full py-4 rounded-2xl font-bold text-lg active:scale-[0.98] transition-all ${canStart ? 'bg-gradient-to-r from-orange-500 to-red-500' : 'bg-gray-700 cursor-not-allowed'}`}>
            {canStart ? '⚔️ 토론 시작!' : '주제 + 토론자 2명 선택'}
          </button>
        </div>
      </div>
    );
  }

  // ========== 토론 화면 ==========
  if (screen === 'debate') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-white flex flex-col">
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

        {/* 알림 */}
        {notice && <div className="mx-3 mt-2 bg-purple-500/20 rounded-xl p-2 text-center"><p className="text-xs text-purple-200">{notice}</p></div>}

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
          {loading && <div className="flex justify-center py-4"><div className="flex items-center gap-2 px-3 py-1.5 bg-white/10 rounded-full"><div className="flex gap-1">{[0, 1, 2].map(i => <div key={i} className="w-1.5 h-1.5 bg-orange-400 rounded-full animate-bounce" style={{ animationDelay: `${i * 0.1}s` }} />)}</div><span className="text-[10px] text-gray-400">AI 생각 중...</span></div></div>}
          <div ref={endRef} />
        </div>

        {/* 하단 */}
        <div className="p-3 border-t border-white/10 bg-black/30">
          <div className="flex gap-2 mb-2">
            <input value={bomb} onChange={e => setBomb(e.target.value)} placeholder="💣 폭탄 질문 던지기!" className="flex-1 bg-white/10 rounded-xl px-3 py-3 text-sm border border-white/10 outline-none focus:border-orange-500/50" onKeyDown={e => e.key === 'Enter' && throwBomb()} />
            <button onClick={throwBomb} disabled={!bomb.trim() || loading} className="px-4 py-3 bg-gradient-to-r from-orange-500 to-red-500 rounded-xl font-bold disabled:opacity-50 active:scale-95">💣</button>
          </div>
          {round < rounds ? (
            <button onClick={nextRound} disabled={loading} className="w-full py-3.5 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl font-bold disabled:opacity-50 active:scale-95">다음 라운드 →</button>
          ) : (
            <button onClick={goHome} className="w-full py-3.5 bg-gradient-to-r from-green-500 to-emerald-500 rounded-xl font-bold active:scale-95">🏆 토론 종료!</button>
          )}
        </div>
      </div>
    );
  }
  return null;
}
