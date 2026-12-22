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
    "尚未配置 LLM_API_KEY。请在项目根目录的 LLM_API_KEY 环境变量中填入你的 API Key。",
  baseUrl: "尚未配置 LLM_BASE_URL（例如 https://api.openai.com/v1）。",
  model: "尚未配置 LLM_MODEL（例如 gpt-4o-mini）。",
};

const PROBE_TTL_MS = 5 * 60 * 1000;
const PROBE_TIMEOUT_MS = 4000;
let probeCache: { reachable: boolean; checkedAt: number } | null = null;

/** Whether this server can open a connection to the LLM endpoint.
 *  Any HTTP response counts as reachable (even 401/404); only a network or
 *  timeout failure means the endpoint is unreachable from here. Cached per
 *  serverless instance because it only changes with the deployment's network. */
export async function probeUpstream(baseUrl: string): Promise<boolean> {
  if (probeCache && Date.now() - probeCache.checkedAt < PROBE_TTL_MS) {
    return probeCache.reachable;
  }
  let reachable = true;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), PROBE_TIMEOUT_MS);
  try {
    await fetch(`${baseUrl}/models`, { method: "GET", signal: controller.signal });
  } catch {
    reachable = false;
  } finally {
    clearTimeout(timer);
  }
  probeCache = { reachable, checkedAt: Date.now() };
  return reachable;
}
