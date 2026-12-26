/**
 * Bring-your-own-model (BYOK) helpers shared by browser and server.
 * No Node built-ins here so the module can be imported from client components.
 */

export interface ByokConfig {
  baseUrl: string;
  model: string;
  apiKey: string;
}

export const BYOK_STORAGE_KEY = "vml:byok:v1";

/** Window event fired in the same tab whenever the stored config changes. */
export const BYOK_CHANGE_EVENT = "vml:byok-changed";

/** Headers the browser sends to /api/chat and /api/tutor/test when BYOK is on. */
export const BYOK_HEADERS = {
  baseUrl: "x-vml-llm-base-url",
  model: "x-vml-llm-model",
  key: "x-vml-llm-key",
} as const;

export const BYOK_LIMITS = {
  maxBaseUrlChars: 300,
  maxModelChars: 120,
  maxKeyChars: 500,
} as const;

const MODEL_PATTERN = /^[A-Za-z0-9._:\/~@+-]+$/;
const KEY_PATTERN = /^[\x21-\x7E]+$/;

/**
 * Accept what people actually paste: trailing slashes, a full
 * `/chat/completions` endpoint, or a `/models` URL.
 */
export function normalizeBaseUrl(input: string): string {
  let url = input.trim();
  url = url.replace(/\/+$/, "");
  url = url.replace(/\/chat\/completions$/i, "");
  url = url.replace(/\/models$/i, "");
  return url.replace(/\/+$/, "");
}

export interface ByokValidationError {
  ok: false;
  code: "invalid_base_url" | "invalid_model" | "invalid_api_key";
  message: string;
}

export type ByokValidationResult =
  | { ok: true; value: ByokConfig }
  | ByokValidationError;

function fail(code: ByokValidationError["code"], message: string): ByokValidationError {
  return { ok: false, code, message };
}

/** Shape-only validation (protocol, length, characters). Host policy lives in checkByokHost. */
export function validateByokShape(raw: unknown): ByokValidationResult {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return fail("invalid_base_url", "配置格式不正确。");
  }
  const { baseUrl, model, apiKey } = raw as Record<string, unknown>;

  if (typeof baseUrl !== "string" || baseUrl.trim().length === 0) {
    return fail("invalid_base_url", "请填写 Base URL，例如 https://api.deepseek.com/v1。");
  }
  const normalized = normalizeBaseUrl(baseUrl);
  if (normalized.length > BYOK_LIMITS.maxBaseUrlChars) {
    return fail("invalid_base_url", "Base URL 太长了。");
  }
  let parsed: URL;
  try {
    parsed = new URL(normalized);
  } catch {
    return fail("invalid_base_url", "Base URL 不是合法的网址。");
  }
  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    return fail("invalid_base_url", "Base URL 只支持 http:// 或 https://。");
  }
  if (parsed.username || parsed.password) {
    return fail("invalid_base_url", "请不要把账号密码写在 URL 里。");
  }

  if (typeof model !== "string" || model.trim().length === 0) {
    return fail("invalid_model", "请填写模型名，例如 deepseek-chat 或 qwen2.5:7b。");
  }
  const cleanModel = model.trim();
  if (cleanModel.length > BYOK_LIMITS.maxModelChars || !MODEL_PATTERN.test(cleanModel)) {
    return fail("invalid_model", "模型名只能包含字母、数字和 . _ : / ~ @ + - 等字符。");
  }

  const key = typeof apiKey === "string" ? apiKey.trim() : "";
  if (key.length > BYOK_LIMITS.maxKeyChars) {
    return fail("invalid_api_key", "API Key 太长了。");
  }
  if (key.length > 0 && !KEY_PATTERN.test(key)) {
    return fail("invalid_api_key", "API Key 不能包含空格或换行。");
  }

  return { ok: true, value: { baseUrl: normalized, model: cleanModel, apiKey: key } };
}

function isPrivateIpv4(host: string): boolean {
  const parts = host.split(".");
  if (parts.length !== 4) return false;
  const nums = parts.map((p) => Number.parseInt(p, 10));
  if (nums.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) return false;
  const [a, b] = nums;
  if (a === 0 || a === 10 || a === 127) return true;
  if (a === 169 && b === 254) return true; // link-local / cloud metadata
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT
  if (a === 198 && (b === 18 || b === 19)) return true;
  if (a >= 224) return true; // multicast / reserved
  return false;
}

function isPrivateIpv6(host: string): boolean {
  const h = host.toLowerCase();
  if (h === "::1" || h === "::" || h === "0:0:0:0:0:0:0:1" || h === "0:0:0:0:0:0:0:0") return true;
  if (h.startsWith("::ffff:")) return isPrivateIpv4(h.slice(7));
  if (/^f[cd][0-9a-f]{0,2}:/.test(h)) return true; // unique local fc00::/7
  if (/^fe[89ab][0-9a-f]?:/.test(h)) return true; // link-local fe80::/10
  return false;
}

/** True for localhost, private LAN ranges, link-local and IPv6 equivalents. */
export function isPrivateHost(hostname: string): boolean {
  const host = hostname.trim().toLowerCase().replace(/^\[|\]$/g, "").replace(/\.$/, "");
  if (!host) return true;
  if (host === "localhost" || host.endsWith(".localhost")) return true;
  if (host.endsWith(".local") || host.endsWith(".internal") || host.endsWith(".home.arpa")) return true;
  if (host.includes(":")) return isPrivateIpv6(host);
  if (/^\d+(\.\d+){3}$/.test(host)) return isPrivateIpv4(host);
  return false;
}

export interface HostPolicyOptions {
  /** allow http and private hosts (local development / self-hosted lab testing) */
  allowLocal: boolean;
}

export type HostPolicyResult =
  | { ok: true }
  | { ok: false; code: "insecure_url" | "private_host"; message: string };

/** Decide whether the server is allowed to call this URL (SSRF guard). */
export function checkByokHost(url: URL, { allowLocal }: HostPolicyOptions): HostPolicyResult {
  const host = url.hostname.trim().toLowerCase().replace(/^\[|\]$/g, "");
  if (isPrivateHost(host)) {
    if (!allowLocal) {
      return {
        ok: false,
        code: "private_host",
        message:
          "公网站点不能访问本机或内网地址；若是校园网/公司内网的模型，请在本机运行 npm run dev 后打开 http://localhost:3000/setup 配置，否则请填写公网可访问的 https 地址。",
      };
    }
    return { ok: true };
  }
  if (url.protocol !== "https:" && !allowLocal) {
    return {
      ok: false,
      code: "insecure_url",
      message: "请使用 https:// 开头的地址（本地开发时可使用 http://localhost）。",
    };
  }
  return { ok: true };
}

export function buildByokHeaders(config: ByokConfig): Record<string, string> {
  return {
    [BYOK_HEADERS.baseUrl]: config.baseUrl,
    [BYOK_HEADERS.model]: config.model,
    [BYOK_HEADERS.key]: config.apiKey,
  };
}

export interface ByokPreset {
  id: "ollama" | "vllm" | "deepseek" | "openrouter" | "openai";
  baseUrl: string;
  model: string;
  needsKey: boolean;
}

export const BYOK_PRESETS: ByokPreset[] = [
  { id: "ollama", baseUrl: "http://localhost:11434/v1", model: "qwen2.5:7b", needsKey: false },
  { id: "vllm", baseUrl: "http://localhost:8000/v1", model: "Qwen/Qwen2.5-7B-Instruct", needsKey: false },
  { id: "deepseek", baseUrl: "https://api.deepseek.com/v1", model: "deepseek-chat", needsKey: true },
  { id: "openrouter", baseUrl: "https://openrouter.ai/api/v1", model: "openai/gpt-4o-mini", needsKey: true },
  { id: "openai", baseUrl: "https://api.openai.com/v1", model: "gpt-4o-mini", needsKey: true },
];

/* ---------------- Browser storage (no-op on the server) ---------------- */

export function loadByok(): ByokConfig | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(BYOK_STORAGE_KEY);
    if (!raw) return null;
    const parsed = validateByokShape(JSON.parse(raw));
    return parsed.ok ? parsed.value : null;
  } catch {
    return null;
  }
}

function notifyByokChange(): void {
  if (typeof window === "undefined") return;
  try {
    window.dispatchEvent(new Event(BYOK_CHANGE_EVENT));
  } catch {
    // dispatch unavailable — listeners will catch up on next load
  }
}

export function saveByok(config: ByokConfig): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(BYOK_STORAGE_KEY, JSON.stringify(config));
  notifyByokChange();
}

export function clearByok(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(BYOK_STORAGE_KEY);
  notifyByokChange();
}
