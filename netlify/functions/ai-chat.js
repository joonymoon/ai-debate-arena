// Netlify Function - AI Chat API (API 키 서버 사이드 보호)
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
    return { statusCode: 405, headers, body: JSON.stringify({ error: 'Method not allowed' }) };
  }

  try {
    const { character, topic, level, context, bomb } = JSON.parse(event.body);
    
    // 환경 변수에서 API 키 가져오기
    const apiKey = process.env.GOOGLE_AI_API_KEY;
    
    if (!apiKey) {
      return {
        statusCode: 500,
        headers,
        body: JSON.stringify({ error: 'API key not configured' }),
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

    // Google AI API 호출
    const response = await fetch(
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
      const errorData = await response.json().catch(() => ({}));
      console.error('Google AI Error:', errorData);
      return {
        statusCode: response.status,
        headers,
        body: JSON.stringify({ 
          error: errorData.error?.message || `API 오류 (${response.status})` 
        }),
      };
    }

    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!text) {
      return {
        statusCode: 500,
        headers,
        body: JSON.stringify({ error: '응답이 비어있습니다' }),
      };
    }

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ response: text.trim() }),
    };
    
  } catch (error) {
    console.error('Function error:', error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: error.message || '서버 오류' }),
    };
  }
}
