import { GoogleGenAI, Type } from "@google/genai";
import { Action, KR, HistoryEntry, NightReflection } from "../types";

const getAI = () => new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function generateDailyComment(objective: string, actions: Action[]): Promise<string> {
  try {
    const ai = getAI();
    const completed = actions.filter(a => a.completed).map(a => a.title).join(', ');
    const pending = actions.filter(a => !a.completed).map(a => a.title).join(', ');
    
    const prompt = `당신은 사용자의 일상 실행을 돕는 차분하고 성찰적인 가이드입니다. 생산성을 강요하거나 게임처럼 다루지 마세요.
    사용자의 오늘 기준(목표): "${objective || '없음'}"
    완료한 행동: ${completed || '없음'}
    남은 행동: ${pending || '없음'}
    
    위 상황을 바탕으로, 판단하지 않는 어조로 현재 상태를 짚어주거나 가볍게 격려하는 2문장 이내의 코멘트를 작성해주세요. 한국어로 작성하세요.`;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
    });
    return response.text || "흐름이 유지되고 있습니다.\n오늘도 이어가봅시다.";
  } catch (e) {
    console.error(e);
    return "흐름이 유지되고 있습니다.\n오늘도 이어가봅시다.";
  }
}

export async function generateKRSuggestion(actionTitle: string): Promise<{title: string, description: string}> {
  try {
    const ai = getAI();
    const prompt = `사용자가 최근 "${actionTitle}" 행동을 반복해서 실행했습니다. 
    이 반복된 행동이 궁극적으로 지향하는 가치나 상태를 나타내는 목표(KR)를 제안해주세요.
    생산성 향상보다는 내면의 안정, 정렬, 성장을 중시하는 차분한 톤을 유지하세요. 한국어로 작성하세요.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING, description: "제안하는 KR의 짧은 이름 (예: 신체적 균형 회복)" },
            description: { type: Type.STRING, description: "이 KR을 제안하는 이유를 차분하게 설명하는 1~2문장" }
          },
          required: ["title", "description"]
        }
      }
    });
    
    const text = response.text || "{}";
    const cleanText = text.replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(cleanText);
  } catch (e) {
    console.error(e);
    return {
      title: "새로운 방향성 탐색",
      description: `반복된 "${actionTitle}" 실행이 새로운 목표의 씨앗이 될 수 있습니다.`
    };
  }
}

export async function generatePatternCommentary(history: HistoryEntry[], currentActions: Action[]): Promise<string> {
  try {
    const ai = getAI();
    const historySummary = history.map(h => `${h.date}: ${h.totalAp} AP`).join('\n');
    const actionSummary = currentActions.map(a => `${a.title} (${a.weeklyCount}회)`).join(', ');

    const prompt = `당신은 사용자의 행동 패턴을 분석하는 차분한 분석가입니다. 
    최근 실행 기록:
    ${historySummary}
    
    현재 주간 실행 현황:
    ${actionSummary}
    
    위 데이터를 바탕으로 이번 주의 실행 변동, 강도, 반복되는 패턴에 대해 분석적인 어조로 5~6문장의 코멘트를 작성해주세요. 한국어로 작성하세요.`;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
    });
    return response.text || "데이터를 분석 중입니다. 더 많은 실행이 쌓이면 구체적인 패턴을 보여드릴 수 있습니다.";
  } catch (e) {
    console.error(e);
    return "데이터를 분석 중입니다. 더 많은 실행이 쌓이면 구체적인 패턴을 보여드릴 수 있습니다.";
  }
}

export async function generateChatResponse(
  message: string, 
  history: HistoryEntry[], 
  actions: Action[], 
  krs: KR[],
  chatHistory: { role: 'user' | 'model', parts: { text: string }[] }[]
): Promise<string> {
  try {
    const ai = getAI();
    const systemInstruction = `
    당신은 사용자의 '정렬(Alignment)'과 '안정(Stability)'을 돕는 '3:6 AI 가이드'입니다.
    사용자의 실행 데이터를 바탕으로 깊이 있는 통찰을 제공하고, 실행이 가치와 연결되도록 돕는 것이 목적입니다.

    [사용자 현재 데이터]
    - 오늘의 목표: ${actions.length > 0 ? "설정됨" : "미설정"}
    - 현재 실행 중인 행동: ${actions.map(a => `${a.title}(${a.importance}AP)`).join(', ') || "없음"}
    - 설정된 KR: ${krs.map(k => k.title).join(', ') || "없음"}
    - 최근 7일 AP 기록: ${history.slice(-7).map(h => `${h.date}: ${h.totalAp}AP`).join(', ') || "기록 없음"}

    [대화 원칙]
    1. 차분하고 구조적인 어조를 유지하세요.
    2. 단순히 할 일을 권하는 것이 아니라, 현재 행동이 어떤 의미(KR)와 연결되는지 짚어주세요.
    3. 사용자가 흔들리지 않고 중심을 잡을 수 있도록 돕는 질문을 던지세요.
    4. 답변은 마크다운 형식을 사용하여 가독성 있게 작성하세요.
    5. 한국어로 답변하세요.
    `;

    const chat = ai.chats.create({
      model: "gemini-3.1-pro-preview",
      config: {
        systemInstruction,
      },
      history: chatHistory,
    });

    const response = await chat.sendMessage({ message });
    return response.text || "죄송합니다. 대화를 이어가는데 문제가 발생했습니다.";
  } catch (e) {
    console.error(e);
    return "죄송합니다. 대화를 이어가는데 문제가 발생했습니다.";
  }
}

export async function generateNightReflection(objective: string, actions: Action[]): Promise<NightReflection> {
  try {
    const ai = getAI();
    const completed = actions.filter(a => a.completed).map(a => a.title).join(', ');
    const totalAp = actions.filter(a => a.completed).reduce((sum, a) => sum + a.importance, 0);

    const prompt = `당신은 사용자의 하루 마무리를 돕는 가이드입니다.
    오늘의 기준: "${objective || '없음'}"
    완료한 행동: ${completed || '없음'}
    획득 AP: ${totalAp}

    위 데이터를 바탕으로 다음을 포함하는 JSON을 작성해주세요:
    1. summary: 오늘 하루를 한 줄로 정리하는 문장 (예: "작은 실행으로 평안을 쌓은 하루")
    2. commentary: 오늘을 돌아보는 차분하고 격려하는 3~4문장의 코멘트.
    3. verse: 밤에 읽기 좋은 성경 구절 (text, reference 포함). onboarding 구절과는 다른 구절이어야 합니다.

    한국어로 작성하세요.`;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            commentary: { type: Type.STRING },
            verse: {
              type: Type.OBJECT,
              properties: {
                text: { type: Type.STRING },
                reference: { type: Type.STRING }
              },
              required: ["text", "reference"]
            }
          },
          required: ["summary", "commentary", "verse"]
        }
      }
    });

    const text = response.text || "{}";
    const cleanText = text.replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(cleanText);
  } catch (e) {
    console.error(e);
    return {
      summary: "오늘 하루도 수고하셨습니다.",
      commentary: "오늘의 작은 실행들이 당신의 길을 준비합니다. 완벽하지 않아도 괜찮습니다. 오늘을 맡기고 쉬십시오.",
      verse: {
        text: "내가 평안히 눕고 자기도 하리니 나를 안전히 살게 하시는 이는 오직 여호와이시니이다.",
        reference: "시편 4:8"
      }
    };
  }
}

export async function generateNightImage(verseText: string): Promise<string> {
  try {
    const ai = getAI();
    const prompt = `A calm night-themed image, soft light, minimal, reflective mood. 
    Soft illustration style, gentle night sky, subtle light. 
    No dramatic religious imagery. Peaceful atmosphere.
    Loosely inspired by the theme: "${verseText}"`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-image",
      contents: prompt,
      config: {
        imageConfig: {
          aspectRatio: "16:9",
        }
      }
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    return "";
  } catch (e) {
    console.error(e);
    return "";
  }
}

export async function generateShortPrayer(objective: string, actions: Action[], verse: string): Promise<string> {
  try {
    const ai = getAI();
    const completed = actions.filter(a => a.completed).map(a => a.title).join(', ');
    const totalAp = actions.filter(a => a.completed).reduce((sum, a) => sum + a.importance, 0);

    const prompt = `당신은 사용자의 하루를 기도로 마무리하는 가이드입니다.
    오늘의 기준: "${objective || '없음'}"
    완료한 행동: ${completed || '없음'}
    획득 AP: ${totalAp}
    오늘의 말씀: "${verse}"

    위 내용을 바탕으로 짧은 기도문(3~5줄)을 작성해주세요. 
    어조는 개인적이고, 겸손하며, 감사하는 마음이 담겨야 합니다. 
    한국어로 작성하세요.`;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
    });
    return response.text || "오늘 하루를 인도하신 주님께 감사합니다. 내일도 당신의 길을 걷게 하소서.";
  } catch (e) {
    console.error(e);
    return "오늘 하루를 인도하신 주님께 감사합니다. 내일도 당신의 길을 걷게 하소서.";
  }
}
