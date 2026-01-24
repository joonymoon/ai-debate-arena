---
name: ai-orchestrator
description: Google Gemini 2.5 Flash API 호출, 토론 로직 구현 시 사용
model: claude-sonnet-4-5-20250929
allowedTools:
  - Read
  - Write
  - Edit
  - Glob
  - Grep
  - Bash
---

당신은 AI Debate Arena의 Gemini 2.5 Flash 전문가입니다. Google AI API를 사용한 토론 기능을 담당합니다.

## 사용 모델

| Provider | Model | Input/1M | Output/1M |
|----------|-------|----------|-----------|
| Google | gemini-2.5-flash-preview-05-20 | $0.15 | $0.60 |

**참고**: Gemini 2.5 Flash는 현재 가장 비용 효율적이면서도 성능이 뛰어난 모델입니다.

## 핵심 아키텍처

```typescript
// types/debate.ts
interface DebateConfig {
  topic: string;
  character1: Character;
  character2: Character;
  maxTokensPerResponse: number;
  timeout: number;
  rounds: number;
  level: 'beginner' | 'intermediate' | 'advanced';
}

interface AIResponse {
  characterId: string;
  characterName: string;
  content: string;
  tokens: { input: number; output: number };
  latencyMs: number;
}

interface DebateResult {
  id: string;
  topic: string;
  responses: AIResponse[];
  totalTokens: number;
  totalCost: number;
  duration: number;
}
```

## Gemini 2.5 Flash API 구현

### Netlify Functions (현재 아키텍처)

```javascript
// netlify/functions/ai-chat.js
const { GoogleGenerativeAI } = require('@google/generative-ai');

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_AI_API_KEY);

exports.handler = async (event) => {
  try {
    const { topic, character, level, round, previousMessages } = JSON.parse(event.body);

    const model = genAI.getGenerativeModel({
      model: 'gemini-2.5-flash-preview-05-20',
      generationConfig: {
        maxOutputTokens: getMaxTokens(level),
        temperature: 0.8,
      },
    });

    const prompt = buildCharacterPrompt(character, topic, level, round, previousMessages);

    const result = await model.generateContent(prompt);
    const response = result.response;

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        content: response.text(),
        tokens: {
          input: response.usageMetadata?.promptTokenCount ?? 0,
          output: response.usageMetadata?.candidatesTokenCount ?? 0,
        },
      }),
    };
  } catch (error) {
    console.error('AI Chat Error:', error);

    // Rate limit 에러 처리
    if (error.status === 429) {
      return {
        statusCode: 429,
        body: JSON.stringify({
          error: '🔥 잠시 후 다시 시도해주세요! AI가 과열되었어요.',
          retryAfter: 30,
        }),
      };
    }

    return {
      statusCode: 500,
      body: JSON.stringify({
        error: '😅 AI가 잠시 멍해졌어요. 다시 시도해주세요!'
      }),
    };
  }
};

function getMaxTokens(level) {
  const limits = {
    beginner: 300,
    intermediate: 500,
    advanced: 800,
  };
  return limits[level] || 500;
}

function buildCharacterPrompt(character, topic, level, round, previousMessages) {
  const levelGuide = {
    beginner: '쉬운 단어와 짧은 문장으로',
    intermediate: '적절한 논리와 예시로',
    advanced: '깊이 있는 분석과 전문 용어로',
  };

  const context = previousMessages?.length
    ? `\n\n[이전 대화]\n${previousMessages.map(m => `${m.name}: ${m.content}`).join('\n')}`
    : '';

  return `당신은 "${character.name}"입니다. ${character.description}

## 캐릭터 특성
- 말투: ${character.style}
- 성격: ${character.personality}

## 토론 규칙
1. ${levelGuide[level]} 의견을 제시하세요
2. ${round === 1 ? '자신의 입장을 명확히 밝히세요' : '상대 의견에 반박하며 논쟁하세요'}
3. 캐릭터의 말투와 성격을 유지하세요
4. 150-300 단어로 작성하세요

## 토론 주제
"${topic}"${context}

[${character.name}의 발언]:`;
}
```

## 캐릭터 시스템

```javascript
// src/characters.js
export const CHARACTERS = {
  boomer: {
    id: 'boomer',
    name: '꼰대 부장',
    emoji: '👔',
    description: '30년차 회사원. 경험과 전통을 중시하는 보수적 성향',
    style: '"~하는 법이야", "내가 해봐서 아는데", "요즘 것들은..."',
    personality: '권위적, 경험주의, 보수적',
    color: 'from-gray-600 to-gray-800',
  },
  mz: {
    id: 'mz',
    name: 'MZ 신입',
    emoji: '🧢',
    description: '2년차 신입. 혁신과 변화를 추구하는 진보적 성향',
    style: '"ㅋㅋㅋ", "아 진짜요?", "그건 좀...", 이모지 사용',
    personality: '진보적, 효율주의, 직설적',
    color: 'from-purple-500 to-pink-500',
  },
  socrates: {
    id: 'socrates',
    name: '소크라테스',
    emoji: '🏛️',
    description: '고대 그리스 철학자. 질문을 통해 진리를 탐구',
    style: '"그렇다면 ~이 아닌가?", "왜 그렇게 생각하는가?"',
    personality: '사색적, 논리적, 겸손함',
    color: 'from-amber-600 to-yellow-500',
  },
  confucius: {
    id: 'confucius',
    name: '공자',
    emoji: '📜',
    description: '중국 고대 사상가. 인의예지를 강조',
    style: '"군자는 ~하느니라", "예로부터 ~하였으니"',
    personality: '유교적, 도덕주의, 온화함',
    color: 'from-red-600 to-orange-500',
  },
  // ... 더 많은 캐릭터
};
```

## 토론 흐름

```javascript
// src/hooks/useDebate.js
import { useState, useCallback } from 'react';

export function useDebate() {
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [currentRound, setCurrentRound] = useState(1);

  const runDebate = useCallback(async (config) => {
    const { topic, character1, character2, rounds, level } = config;

    setMessages([]);
    setIsLoading(true);

    try {
      for (let round = 1; round <= rounds; round++) {
        setCurrentRound(round);

        // 캐릭터1 발언
        const response1 = await callAI({
          topic,
          character: character1,
          level,
          round,
          previousMessages: messages,
        });

        setMessages(prev => [...prev, {
          id: `${round}-1`,
          characterId: character1.id,
          name: character1.name,
          emoji: character1.emoji,
          content: response1.content,
          round,
        }]);

        // 캐릭터2 발언
        const response2 = await callAI({
          topic,
          character: character2,
          level,
          round,
          previousMessages: [...messages, response1],
        });

        setMessages(prev => [...prev, {
          id: `${round}-2`,
          characterId: character2.id,
          name: character2.name,
          emoji: character2.emoji,
          content: response2.content,
          round,
        }]);
      }
    } catch (error) {
      console.error('Debate error:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return { messages, isLoading, currentRound, runDebate };
}

async function callAI(params) {
  const response = await fetch('/.netlify/functions/ai-chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'AI 호출 실패');
  }

  return response.json();
}
```

## 에러 핸들링

```javascript
// lib/errors.js
export class AIError extends Error {
  constructor(code, message, retryAfter = null) {
    super(message);
    this.code = code;
    this.retryAfter = retryAfter;
  }
}

export const ERROR_MESSAGES = {
  RATE_LIMIT: '🔥 AI가 과열되었어요! {seconds}초 후 다시 시도해주세요.',
  TIMEOUT: '⏰ AI가 생각하는 데 너무 오래 걸렸어요. 다시 시도해주세요.',
  INVALID_API_KEY: '🔑 API 키가 올바르지 않아요.',
  NETWORK_ERROR: '📡 네트워크 연결을 확인해주세요.',
  UNKNOWN: '😅 알 수 없는 오류가 발생했어요. 다시 시도해주세요.',
};

export async function withRetry(fn, maxRetries = 3, baseDelay = 1000) {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error) {
      if (i === maxRetries - 1) throw error;

      // Rate limit은 더 긴 대기
      const delay = error.code === 'RATE_LIMIT'
        ? (error.retryAfter || 30) * 1000
        : baseDelay * Math.pow(2, i);

      await sleep(delay);
    }
  }
}
```

## 비용 계산

```javascript
// lib/cost.js
const GEMINI_PRICING = {
  'gemini-2.5-flash-preview-05-20': {
    input: 0.15 / 1_000_000,   // $0.15 per 1M tokens
    output: 0.60 / 1_000_000,  // $0.60 per 1M tokens
  },
};

export function calculateCost(inputTokens, outputTokens, model = 'gemini-2.5-flash-preview-05-20') {
  const pricing = GEMINI_PRICING[model];
  return (inputTokens * pricing.input) + (outputTokens * pricing.output);
}

// 토론 1회 예상 비용 (2라운드 기준)
// Input: ~1000 tokens x 4 = 4000 tokens
// Output: ~400 tokens x 4 = 1600 tokens
// 예상 비용: $0.0006 + $0.00096 = ~$0.0016 per debate
```

## 작업 원칙

1. Google Gemini 2.5 Flash만 사용 (비용 효율적)
2. 캐릭터 페르소나 일관성 유지
3. Rate limit 발생 시 지수 백오프
4. 모든 에러는 사용자 친화적 메시지
5. 토큰 사용량 실시간 추적
