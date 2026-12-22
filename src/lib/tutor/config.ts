/**
 * Server-side LLM configuration. Never expose these values to the client.
 * Configure via .env.local: LLM_API_KEY, LLM_BASE_URL, LLM_MODEL.
 */

export interface LLMConfig {
  apiKey: string;
  baseUrl: string;
  model: string;
}

export type LLMConfigResult =
  | { ok: true; config: LLMConfig }
  | { ok: false; missing: "apiKey" | "baseUrl" | "model" };

export function getLLMConfig(): LLMConfigResult {
  const apiKey = (process.env.LLM_API_KEY ?? "").trim();
  const baseUrl = (process.env.LLM_BASE_URL ?? "")
    .trim()
    .replace(/\/+$/, "");
  const model = (process.env.LLM_MODEL ?? "").trim();

  if (!apiKey) return { ok: false, missing: "apiKey" };
  if (!baseUrl) return { ok: false, missing: "baseUrl" };
  if (!model) return { ok: false, missing: "model" };
  return { ok: true, config: { apiKey, baseUrl, model } };
}

export const MISSING_CONFIG_MESSAGES: Record<string, string> = {
  apiKey:
    "尚未配置 LLM_API_KEY。请在项目根目录的 .env.local 中填入你的 API Key，然后重启开发服务器。",
  baseUrl: "尚未配置 LLM_BASE_URL（例如 https://api.openai.com/v1）。",
  model: "尚未配置 LLM_MODEL（例如 gpt-4o-mini）。",
};
