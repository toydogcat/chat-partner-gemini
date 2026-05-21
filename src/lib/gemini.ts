import { GoogleGenAI, Type } from "@google/genai";

let apiKey = localStorage.getItem("GEMINI_API_KEY") || "";

export const setGeminiApiKey = (key: string) => {
  apiKey = key;
  localStorage.setItem("GEMINI_API_KEY", key);
};

export const getGeminiApiKey = () => apiKey;

function getGeminiClient() {
  if (!apiKey) {
    throw new Error("請先設定您的 Gemini API Key。");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
}

export interface ChatResult {
  success: boolean;
  data?: any;
  searchSources?: any[];
  error?: string;
}

export async function chatWithAI({
  message,
  history = [],
  style = "balanced",
  goal = "Casual Conversation",
  language = "English",
  searchEnabled = true
}: {
  message: string;
  history?: any[];
  style?: string;
  goal?: string;
  language?: string;
  searchEnabled?: boolean;
}): Promise<ChatResult> {
  try {
    const ai = getGeminiClient();

    let styleInstruction = "";
    if (style === "chitchat") {
      styleInstruction = "Keep your conversational response (the 'reply') friendly, brief, and very natural like a casual friend. Provide minor, gentle grammar tips in correctedUserInput only when there's a clear mistake. Don't be pedantic.";
    } else if (style === "coach") {
      styleInstruction = "Act as a strict, encouraging professional language teacher. Put strong effort into correctedUserInput: meticulously analyze user's message grammar, spelling, phrasing, and vocabulary choices. Provide clear explanations about grammar rules and vocabulary enhancements. Keep evaluation scores critical but constructive.";
    } else {
      styleInstruction = "Act as a balanced conversation companion. Naturally reply to their topic while gently correcting any obvious mistakes to keep the conversation flowing smoothly. Provide clear, straightforward grammar and vocabulary guidance.";
    }

    const systemInstruction = `You are simulated as an elite, supportive AI language learning companion who helps users learn '${language}' focusing on the goal '${goal}'.
${styleInstruction}

Instructions:
1. Parse the user's message, which is in '${language}' (or trying to be).
2. For the 'correctedUserInput' object:
   - 'original': Re-state the exact original raw input from the user.
   - 'corrected': A fully grammatically corrected, natural version of the user's input in correct '${language}'. If no corrections are needed, this should be the same as 'original'.
   - 'explanation': Briefly explain *why* corrections were made in Traditional Chinese (繁體中文), or suggest a richer way to express the idea in '${language}'. If no corrections are needed, explain briefly in Traditional Chinese why the expression is excellent.
   - 'hasCorrection': set to true if you made grammar/phrasing/vocabulary modifications, false otherwise.
3. For 'evaluation' object:
   - 'grammarScore': rate the user's grammar from 1 to 10.
   - 'vocabularyScore': rate the user's vocabulary complexity & accuracy from 1 to 10.
   - 'pronunciationTip': Provide a helpful pronunciation warning or phonics tip regarding the difficult words in their input (expressed in Traditional Chinese 繁體中文).
4. For 'reply':
   - Continue the conversation naturally in and ONLY in '${language}'. Speak directly to the user's ideas, ask a follow-up question to keep them talking. Keep the language level accessible but natural.
5. For 'replyTranslation':
   - Provide a natural translation of your reply into Traditional Chinese (繁體中文) to help them understand any hard vocabulary.
6. For 'suggestions':
   - Provide exactly 3 short responses (in '${language}') the user might want to speak next. These serve as prompts/hints to help them overcome talking anxiety.

You must reply with a valid JSON object matching the requested schema. Use Traditional Chinese (繁體中文) ONLY for explanations, tips, and translations. Convert your entire answer format to JSON.`;

    const chatMessages = history.map((h: any) => ({
      role: h.role === "assistant" ? "model" as const : "user" as const,
      parts: [{ text: h.text }]
    }));

    chatMessages.push({
      role: "user" as const,
      parts: [{ text: message }]
    });

    const config: any = {
      systemInstruction,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          correctedUserInput: {
            type: Type.OBJECT,
            properties: {
              original: { type: Type.STRING },
              corrected: { type: Type.STRING },
              explanation: { type: Type.STRING },
              hasCorrection: { type: Type.BOOLEAN }
            },
            required: ["original", "corrected", "explanation", "hasCorrection"]
          },
          evaluation: {
            type: Type.OBJECT,
            properties: {
              grammarScore: { type: Type.INTEGER },
              vocabularyScore: { type: Type.INTEGER },
              pronunciationTip: { type: Type.STRING }
            },
            required: ["grammarScore", "vocabularyScore", "pronunciationTip"]
          },
          reply: { type: Type.STRING },
          replyTranslation: { type: Type.STRING },
          suggestions: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          }
        },
        required: ["correctedUserInput", "evaluation", "reply", "replyTranslation", "suggestions"]
      }
    };

    if (searchEnabled) {
      config.tools = [{ googleSearch: {} }];
    }

    const response = await ai.models.generateContent({
      model: "gemini-1.5-flash",
      contents: chatMessages,
      config
    });

    const text = response.text || "{}";
    const parsedResponse = JSON.parse(text);

    let searchSources: any[] = [];
    const groundingMetadata = response.candidates?.[0]?.groundingMetadata;
    const groundingChunks = groundingMetadata?.groundingChunks;
    if (groundingChunks) {
      searchSources = groundingChunks
        .map((chunk: any) => ({
          title: chunk.web?.title || chunk.web?.uri || "Web News Source",
          uri: chunk.web?.uri || ""
        }))
        .filter((src: any) => src.uri);
    }

    return {
      success: true,
      data: parsedResponse,
      searchSources
    };
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    return {
      success: false,
      error: error.message || "發生未知錯誤"
    };
  }
}

export interface PracticeResult {
  success: boolean;
  data?: any;
  error?: string;
}

export async function generatePractice({
  type = "vocabulary",
  language = "English",
  goal = "Casual Conversation"
}: {
  type?: "vocabulary" | "grammar";
  language?: string;
  goal?: string;
}): Promise<PracticeResult> {
  try {
    const ai = getGeminiClient();

    const prompt = `Generate a 5-question dynamic practice quiz that helps a primary-to-intermediate learner practice their '${type}' (Vocabulary/單字) or (Grammar/文法) in the target language '${language}' optimized for the goal '${goal}'.
    If type is 'vocabulary', focus on keywords, expressions, and word definitions relative to '${goal}'.
    If type is 'grammar', focus on structural correction, sentence order, verb tenses, and speech pattern formatting.

    Requirements:
    - 'title': Create a short, highly engaging title for this practice in Traditional Chinese (繁體中文).
    - 'introduction': Provide a 1-sentence supportive intro in Traditional Chinese (繁體中文).
    - Provide exactly 5 quiz questions. Each question must include:
      - 'questionText': Clear question in '${language}'.
      - 'options': Exactly 4 multiple choice options.
      - 'correctOptionIndex': 0-based index of the correct answer.
      - 'hint': A valuable hint to solve it, in Traditional Chinese (繁體中文).
      - 'explanation': Rich educational feedback detailing why the option is correct, written in Traditional Chinese (繁體中文).

    Format the final output strictly as a JSON object matching the requested schema.`;

    const response = await ai.models.generateContent({
      model: "gemini-1.5-flash",
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            introduction: { type: Type.STRING },
            questions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.INTEGER },
                  questionText: { type: Type.STRING },
                  options: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING }
                  },
                  correctOptionIndex: { type: Type.INTEGER },
                  explanation: { type: Type.STRING },
                  hint: { type: Type.STRING }
                },
                required: ["id", "questionText", "options", "correctOptionIndex", "explanation", "hint"]
              }
            }
          },
          required: ["title", "introduction", "questions"]
        }
      }
    });

    const text = response.text || "{}";
    const parsedResponse = JSON.parse(text);
    return { success: true, data: parsedResponse };
  } catch (error: any) {
    console.error("Gemini Practice Error:", error);
    return {
      success: false,
      error: error.message || "發生未知錯誤"
    };
  }
}
