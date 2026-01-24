// Netlify Function - AI Chat API (API 키 서버 사이드 보호)

// 재시도 가능한 HTTP 상태 코드
const RETRYABLE_STATUS_CODES = [429, 500, 502, 503, 504];

// 에러 코드 매핑
const ERROR_CODES = {
  400: 'BAD_REQUEST',
  401: 'AUTH',
  403: 'AUTH',
  404: 'NOT_FOUND',
  429: 'RATE_LIMIT',
  500: 'SERVER',
  502: 'SERVER',
  503: 'SERVER',
  504: 'SERVER',
};

// 지수 백오프 + 지터로 재시도하는 fetch 함수
async function fetchWithRetry(url, options, maxRetries = 3, timeoutMs = 30000) {
  let lastError = null;

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetch(url, {
        ...options,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      // 성공 또는 재시도 불가능한 에러
      if (response.ok || !RETRYABLE_STATUS_CODES.includes(response.status)) {
        return response;
      }

      // 재시도 가능한 에러 - 로그 후 재시도
      console.log(`Retry attempt ${attempt + 1}/${maxRetries} for status ${response.status}`);
      lastError = { status: response.status, message: `HTTP ${response.status}` };

    } catch (err) {
      clearTimeout(timeoutId);

      // AbortError (타임아웃)
      if (err.name === 'AbortError') {
        console.log(`Timeout on attempt ${attempt + 1}/${maxRetries}`);
        lastError = { code: 'TIMEOUT', message: '요청 시간 초과' };
      } else {
        // 네트워크 에러
        console.log(`Network error on attempt ${attempt + 1}/${maxRetries}:`, err.message);
        lastError = { code: 'NETWORK', message: err.message || '네트워크 오류' };
      }
    }

    // 마지막 시도가 아니면 대기 후 재시도
    if (attempt < maxRetries - 1) {
      // 429 Rate Limit 에러는 더 긴 대기 시간 (3s, 6s, 12s)
      const isRateLimit = lastError?.status === 429;
      const baseDelay = isRateLimit
        ? Math.pow(2, attempt) * 3000  // 3s, 6s, 12s for rate limit
        : Math.pow(2, attempt) * 1000; // 1s, 2s, 4s for others
      const jitter = Math.random() * 1000; // 0-1000ms 지터
      const delay = baseDelay + jitter;
      console.log(`Waiting ${Math.round(delay)}ms before retry... (Rate limit: ${isRateLimit})`);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }

  // 모든 재시도 실패
  throw lastError;
}

export async function handler(event) {
  // CORS 헤더
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Content-Type': 'application/json',
  };

  // OPTIONS 요청 처리
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }

  // POST만 허용
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, headers, body: JSON.stringify({ error: 'Method not allowed', code: 'BAD_REQUEST' }) };
  }

  try {
    const { character, topic, level, context, bomb } = JSON.parse(event.body);

    // 환경 변수에서 API 키 가져오기
    const apiKey = process.env.GOOGLE_AI_API_KEY;

    if (!apiKey) {
      console.error('GOOGLE_AI_API_KEY environment variable is not set');
      return {
        statusCode: 500,
        headers,
        body: JSON.stringify({ error: '서버 API 키가 설정되지 않았습니다', code: 'AUTH' }),
      };
    }

    // 수준별 설정
    const levelConfig = {
      easy: { maxTokens: 80, temp: 0.7, instruction: '아주 짧고 간단하게 1-2문장으로' },
      medium: { maxTokens: 150, temp: 0.8, instruction: '2-3문장으로 적절히' },
      hard: { maxTokens: 300, temp: 0.9, instruction: '깊이 있고 논리적으로 3-4문장으로' },
    };

    const config = levelConfig[level] || levelConfig.medium;

    // 프롬프트 생성
    let systemPrompt = `당신은 "${character}" 캐릭터입니다. 이 캐릭터의 고유한 말투, 성격, 가치관으로 토론에 참여하세요.
${config.instruction} 답변하세요. 반드시 한국어로 답변하세요.
캐릭터 특성을 살려서 개성있게 답변하세요.`;

    let userPrompt;

    if (bomb) {
      // 폭탄 질문에 대한 응답
      userPrompt = `토론 주제: "${topic}"

이전 토론 맥락:
${context || '(토론 시작)'}

갑자기 던져진 폭탄 질문: "${bomb}"

"${character}"로서 이 폭탄 질문에 당신의 캐릭터답게 반응하고 답변해주세요. 놀라거나 흥미로워하는 반응을 먼저 보이고, 캐릭터의 관점에서 답변하세요.`;
    } else {
      // 일반 토론 응답
      userPrompt = `토론 주제: "${topic}"

이전 대화:
${context || '(토론 시작)'}

"${character}"로서 위 주제에 대해 당신의 캐릭터답게 의견을 말해주세요.`;
    }

    // Google AI API 호출 (재시도 로직 포함)
    const response = await fetchWithRetry(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: systemPrompt + '\n\n' + userPrompt }] }],
          generationConfig: {
            maxOutputTokens: config.maxTokens,
            temperature: config.temp
          },
        }),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      let errorData = {};
      try {
        errorData = JSON.parse(errorText);
      } catch (e) {
        console.error('Failed to parse error response:', errorText);
      }
      console.error('Google AI Error:', response.status, errorData);
      const code = ERROR_CODES[response.status] || 'SERVER';
      const errorMessage = errorData.error?.message || errorData.error?.status || `API 오류 (${response.status})`;
      return {
        statusCode: response.status,
        headers,
        body: JSON.stringify({
          error: errorMessage,
          code,
          details: errorData.error?.details || null,
        }),
      };
    }

    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!text) {
      return {
        statusCode: 500,
        headers,
        body: JSON.stringify({ error: '응답이 비어있습니다', code: 'EMPTY_RESPONSE' }),
      };
    }

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ response: text.trim() }),
    };

  } catch (error) {
    console.error('Function error:', error);

    // fetchWithRetry에서 던진 에러 처리
    if (error.code) {
      return {
        statusCode: error.code === 'TIMEOUT' ? 504 : 500,
        headers,
        body: JSON.stringify({
          error: error.message || '서버 오류',
          code: error.code,
        }),
      };
    }

    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: error.message || '서버 오류', code: 'SERVER' }),
    };
  }
}
