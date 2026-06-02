import type { MoodAnalysis } from "../types";

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const GEMINI_MODEL = "gemini-3.1-flash-lite";
const GEMINI_RETRY_DELAYS = [0, 350];
const GEMINI_COOLDOWN_KEY = `moodio:geminiCooldownUntil:${GEMINI_MODEL}`;

class GeminiRequestError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = String(status);
    this.status = status;
  }
}

const responseSchema = {
  type: "OBJECT",
  properties: {
    title: { type: "STRING" },
    description: { type: "STRING" },
    moodTags: {
      type: "ARRAY",
      items: { type: "STRING" },
    },
    searchKeywords: {
      type: "ARRAY",
      items: { type: "STRING" },
    },
    trackSearchKeywords: {
      type: "ARRAY",
      items: { type: "STRING" },
    },
    playlistSearchKeywords: {
      type: "ARRAY",
      items: { type: "STRING" },
    },
  },
  required: ["title", "description", "moodTags", "searchKeywords", "trackSearchKeywords", "playlistSearchKeywords"],
};

function isMoodAnalysis(value: unknown): value is MoodAnalysis {
  if (!value || typeof value !== "object") {
    return false;
  }

  const candidate = value as MoodAnalysis;
  return (
    typeof candidate.title === "string" &&
    typeof candidate.description === "string" &&
    Array.isArray(candidate.moodTags) &&
    candidate.moodTags.every((tag) => typeof tag === "string") &&
    Array.isArray(candidate.searchKeywords) &&
    candidate.searchKeywords.every((keyword) => typeof keyword === "string") &&
    (!candidate.trackSearchKeywords ||
      (Array.isArray(candidate.trackSearchKeywords) &&
        candidate.trackSearchKeywords.every((keyword) => typeof keyword === "string"))) &&
    (!candidate.playlistSearchKeywords ||
      (Array.isArray(candidate.playlistSearchKeywords) &&
        candidate.playlistSearchKeywords.every((keyword) => typeof keyword === "string")))
  );
}

function parseJsonResponse(text: string): MoodAnalysis {
  const cleanedText = text.replace(/```json|```/g, "").trim();
  const jsonStart = cleanedText.indexOf("{");
  const jsonEnd = cleanedText.lastIndexOf("}");
  const jsonText = jsonStart >= 0 && jsonEnd >= 0 ? cleanedText.slice(jsonStart, jsonEnd + 1) : cleanedText;
  const parsed = JSON.parse(jsonText) as unknown;

  if (!isMoodAnalysis(parsed)) {
    throw new Error("AI 응답 형식이 올바르지 않습니다.");
  }

  return {
    title: parsed.title.trim(),
    description: parsed.description.trim(),
    moodTags: parsed.moodTags.map((tag) => tag.trim()).filter(Boolean).slice(0, 6),
    searchKeywords: parsed.searchKeywords.map((keyword) => keyword.trim()).filter(Boolean).slice(0, 5),
    trackSearchKeywords: parsed.trackSearchKeywords?.map((keyword) => keyword.trim()).filter(Boolean).slice(0, 4),
    playlistSearchKeywords: parsed.playlistSearchKeywords
      ?.map((keyword) => keyword.trim())
      .filter(Boolean)
      .slice(0, 3),
  };
}

function wait(ms: number) {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

function getCooldownRemainingSeconds() {
  const cooldownUntil = Number(localStorage.getItem(GEMINI_COOLDOWN_KEY) ?? 0);
  const remainingMs = cooldownUntil - Date.now();

  if (!Number.isFinite(cooldownUntil) || remainingMs <= 0) {
    localStorage.removeItem(GEMINI_COOLDOWN_KEY);
    return 0;
  }

  return Math.ceil(remainingMs / 1000);
}

function setGeminiCooldown(seconds: number) {
  localStorage.setItem(GEMINI_COOLDOWN_KEY, String(Date.now() + seconds * 1000));
}

function extractRetryDelaySeconds(errorBody: unknown) {
  if (!errorBody || typeof errorBody !== "object") {
    return null;
  }

  const details = (errorBody as { error?: { details?: unknown[] } }).error?.details;

  if (!Array.isArray(details)) {
    return null;
  }

  for (const detail of details) {
    if (!detail || typeof detail !== "object") {
      continue;
    }

    const retryDelay = (detail as { retryDelay?: unknown }).retryDelay;

    if (typeof retryDelay === "string") {
      const seconds = Number(retryDelay.replace("s", ""));
      return Number.isFinite(seconds) ? seconds : null;
    }
  }

  return null;
}

function parseGeminiError(errorText: string, status: number, model: string) {
  try {
    const parsed = JSON.parse(errorText) as unknown;
    const retryDelaySeconds = extractRetryDelaySeconds(parsed);

    if (status === 429) {
      if (retryDelaySeconds) {
        setGeminiCooldown(retryDelaySeconds);
      }

      return new GeminiRequestError(
        retryDelaySeconds
          ? `Gemini 무료 사용량 또는 요청 한도를 초과했습니다. 약 ${retryDelaySeconds}초 후 다시 시도해 주세요.`
          : "Gemini 무료 사용량 또는 요청 한도를 초과했습니다. 잠시 후 다시 시도해 주세요.",
        status,
      );
    }

    const apiMessage = (parsed as { error?: { message?: unknown } }).error?.message;

    return new GeminiRequestError(
      typeof apiMessage === "string"
        ? `Gemini ${model} 요청 실패: ${status} ${apiMessage}`
        : `Gemini ${model} 요청 실패: ${status}`,
      status,
    );
  } catch {
    return new GeminiRequestError(`Gemini ${model} 요청 실패: ${status}`, status);
  }
}

async function requestMoodAnalysis(model: string, requestPrompt: string): Promise<MoodAnalysis> {
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${GEMINI_API_KEY}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [{ text: requestPrompt }],
          },
        ],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 700,
          response_mime_type: "application/json",
          response_schema: responseSchema,
        },
      }),
    },
  );

  if (!response.ok) {
    const errorText = await response.text();
    throw parseGeminiError(errorText, response.status, model);
  }

  const data = await response.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;

  if (typeof text !== "string") {
    throw new Error(`Gemini ${model} 응답을 읽을 수 없습니다.`);
  }

  return parseJsonResponse(text);
}

export async function analyzeMoodPrompt(prompt: string): Promise<MoodAnalysis> {
  if (!GEMINI_API_KEY) {
    throw new Error(".env.local에 VITE_GEMINI_API_KEY가 없습니다.");
  }

  const remainingCooldownSeconds = getCooldownRemainingSeconds();

  if (remainingCooldownSeconds > 0) {
    throw new Error(`Gemini 요청 제한 중입니다. 약 ${remainingCooldownSeconds}초 후 다시 시도해 주세요.`);
  }

  const requestPrompt = `
사용자의 음악 요청을 분석해 Spotify 추천에 쓸 JSON만 반환해.
규칙:
- 마크다운 금지, JSON만 반환.
- 입력에 코딩/개발 표현이 없으면 coding, lofi coding, programming 금지.
- searchKeywords는 화면 표시용 3개.
- trackSearchKeywords는 실제 곡 검색용 3~4개. 상황 문장보다 장르, 아티스트, 곡명 중심으로 작성.
- playlistSearchKeywords는 플레이리스트 검색용 3개. 상황/분위기 문장을 써도 됨.
- 필요하면 trackSearchKeywords에 genre:, artist:, track: 필터 사용.
- 국가, 언어, 장르 요청이 있으면 대표 장르/아티스트/곡명을 섞기.

응답 형식:
{
  "title": "영문 또는 국문 플레이리스트 제목",
  "description": "한국어 설명 1문장",
  "moodTags": ["태그1", "태그2", "태그3", "태그4"],
  "searchKeywords": ["화면에 보여줄 검색어1", "화면에 보여줄 검색어2", "화면에 보여줄 검색어3"],
  "trackSearchKeywords": ["Spotify 곡 검색어1", "Spotify 곡 검색어2", "Spotify 곡 검색어3"],
  "playlistSearchKeywords": ["Spotify 플레이리스트 검색어1", "Spotify 플레이리스트 검색어2", "Spotify 플레이리스트 검색어3"]
}

사용자 입력: ${prompt}
`;

  let lastError: unknown;

  for (const delay of GEMINI_RETRY_DELAYS) {
    if (delay > 0) {
      await wait(delay);
    }

    try {
      return await requestMoodAnalysis(GEMINI_MODEL, requestPrompt);
    } catch (error) {
      lastError = error;
      const status = error instanceof GeminiRequestError ? error.status : Number(error instanceof Error ? error.name : 0);

      if (status > 0 && status < 500) {
        break;
      }
    }
  }

  throw new Error(
    lastError instanceof Error
      ? `Gemini 분석에 실패했습니다. ${lastError.message}`
      : "Gemini 분석에 실패했습니다.",
  );
}
