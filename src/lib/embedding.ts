/**
 * 임베딩 모델 설정 — 관리자 앱(osw_chatbot_admin/osw_admin/embedding.py)과 글자 하나까지 같은 요청을 만든다.
 *
 * 모델 이름과 방식은 DB(bot_settings.embed_model·embed_style)에 있고 관리자 앱이 지식을 같은 설정으로 임베딩한다.
 * 교체는 관리자 앱 [AI 키·모델 → 임베딩 모델 교체]로만 한다(지식 전체를 다시 계산한 뒤 설정을 바꿈).
 * - task_type: gemini-embedding-001 — taskType(RETRIEVAL_QUERY)을 넣는다.
 * - prefix   : gemini-embedding-2 — taskType 없이 "task: search result | query: {질문}"
 * tests/parity_cases.json 의 embed_requests 로 관리자 앱과 같은지 검사한다.
 */
export const EMBED_DIM = 1536;
export const DEFAULT_EMBED_MODEL = "gemini-embedding-001";

export type EmbedStyle = "task_type" | "prefix";
export type EmbedKind = "query" | "document";

export interface EmbedProfile {
  model: string;
  style: EmbedStyle;
}

const KNOWN_STYLES: Record<string, EmbedStyle> = {
  "gemini-embedding-001": "task_type",
  "gemini-embedding-2": "prefix",
};
const TASK_TYPES: Record<EmbedKind, string> = {
  document: "RETRIEVAL_DOCUMENT",
  query: "RETRIEVAL_QUERY",
};

/** 모르는(새) 모델은 gemini-embedding-2와 같은 지시문 방식으로 본다. */
export function styleFor(model: string): EmbedStyle {
  return KNOWN_STYLES[model.trim()] || "prefix";
}

export function profileFromSettings(s: {
  embed_model?: string | null;
  embed_style?: string | null;
}): EmbedProfile {
  const model = (s.embed_model || DEFAULT_EMBED_MODEL).trim();
  const style = s.embed_style === "task_type" || s.embed_style === "prefix" ? s.embed_style : styleFor(model);
  return { model, style };
}

export function formatText(text: string, kind: EmbedKind, style: EmbedStyle): string {
  if (style === "prefix") {
    return kind === "query" ? `task: search result | query: ${text}` : `title: none | text: ${text}`;
  }
  return text;
}

/** batchEmbedContents 요청 1건 (관리자 앱 embedding.request와 같은 키 순서·값). */
export function embedRequest(text: string, kind: EmbedKind, profile: EmbedProfile): Record<string, unknown> {
  const req: Record<string, unknown> = {
    model: `models/${profile.model}`,
    content: { parts: [{ text: formatText(text, kind, profile.style) }] },
    outputDimensionality: EMBED_DIM,
  };
  if (profile.style === "task_type") {
    req.taskType = TASK_TYPES[kind];
  }
  return req;
}
