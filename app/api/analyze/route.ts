import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';
import { logger } from '@/lib/logger';
import { GenerateRequest, GenerateResponse } from '@/types';

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

/**
 * 문제 이미지를 분석하고 유사 문제와 개념 요약을 생성하는 API
 */
export async function POST(req: NextRequest) {
  try {
    const body: GenerateRequest = await req.json();
    const { imageBase64, subject, count } = body;

    if (!imageBase64 || !subject || !count) {
      return NextResponse.json({ error: '필수 파라미터가 누락되었습니다.' }, { status: 400 });
    }

    logger.info(`문제 분석 시작 - 과목: ${subject}, 개수: ${count}`);

    const systemPrompt = `당신은 대한민국 중학교 ${subject} 전문 교사입니다.
학생이 업로드한 문제 이미지를 분석하여 다음을 수행하세요:
1. 문제의 주제와 핵심 개념을 파악
2. 해당 단원의 중점 개념 요약
3. 유사한 유형의 문제 생성
4. 빈칸 뚫기 문제 10개 생성

반드시 JSON 형식으로만 응답하세요.`;

    const userPrompt = `이 ${subject} 문제 이미지를 분석해주세요.

다음 JSON 형식으로 정확히 응답하세요:
{
  "analysis": {
    "subject": "${subject}",
    "topic": "문제의 주제/단원명",
    "concepts": ["핵심개념1", "핵심개념2", "핵심개념3"],
    "summary": "이 문제와 관련된 개념 설명 (2-3문장)"
  },
  "problems": [
    ${Array.from({ length: count }, (_, i) => `{
      "id": ${i + 1},
      "question": "유사 문제 ${i + 1}",
      "answer": "정답",
      "hint": "힌트 (선택사항)",
      "type": "multiple_choice 또는 fill_blank 또는 short_answer",
      "options": ["①선택지1", "②선택지2", "③선택지3", "④선택지4", "⑤선택지5"]
    }`).join(',')}
  ],
  "conceptSummary": {
    "unit": "단원명",
    "keyConcepts": ["중점개념1", "중점개념2", "중점개념3"],
    "fillBlankProblems": [
      {"id": 1, "sentence": "___은(는) ~이다.", "blanks": ["정답"]},
      {"id": 2, "sentence": "___은(는) ~이다.", "blanks": ["정답"]},
      {"id": 3, "sentence": "___은(는) ~이다.", "blanks": ["정답"]},
      {"id": 4, "sentence": "___은(는) ~이다.", "blanks": ["정답"]},
      {"id": 5, "sentence": "___은(는) ~이다.", "blanks": ["정답"]},
      {"id": 6, "sentence": "___은(는) ~이다.", "blanks": ["정답"]},
      {"id": 7, "sentence": "___은(는) ~이다.", "blanks": ["정답"]},
      {"id": 8, "sentence": "___은(는) ~이다.", "blanks": ["정답"]},
      {"id": 9, "sentence": "___은(는) ~이다.", "blanks": ["정답"]},
      {"id": 10, "sentence": "___은(는) ~이다.", "blanks": ["정답"]}
    ]
  }
}`;

    const response = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        { role: 'system', content: systemPrompt },
        {
          role: 'user',
          content: [
            {
              type: 'image_url',
              image_url: { url: `data:image/jpeg;base64,${imageBase64}`, detail: 'high' },
            },
            { type: 'text', text: userPrompt },
          ],
        },
      ],
      response_format: { type: 'json_object' },
      max_tokens: 4096,
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new Error('OpenAI 응답이 비어있습니다.');
    }

    logger.info('문제 분석 완료');
    const result: GenerateResponse = JSON.parse(content);

    return NextResponse.json(result);
  } catch (error) {
    logger.error('문제 분석 오류:', error);
    const message = error instanceof Error ? error.message : '알 수 없는 오류가 발생했습니다.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
