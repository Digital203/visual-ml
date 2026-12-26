import { promises as dns } from "node:dns";
import {
  checkByokHost,
  isPrivateHost,
  validateByokShape,
  type ByokConfig,
} from "./byok";

/** Local/private endpoints are only allowed outside production or with an explicit opt-in. */
export function allowLocalEndpoints(env: NodeJS.ProcessEnv = process.env): boolean {
  return env.NODE_ENV !== "production" || env.BYOK_ALLOW_LOCAL === "1";
}

export interface ByokFailure {
  ok: false;
  code: string;
  message: string;
  /** HTTP status our own API should answer with */
  status: number;
}

export type ByokResolveResult = { ok: true; value: ByokConfig } | ByokFailure;

/**
 * Validate a user-supplied endpoint and make sure the server cannot be used
 * as an SSRF proxy: https-only in production, private/metadata addresses
 * blocked at both the literal-IP and DNS level.
 */
export async function resolveByokConfig(
  raw: unknown,
  env: NodeJS.ProcessEnv = process.env
): Promise<ByokResolveResult> {
  const shape = validateByokShape(raw);
  if (!shape.ok) {
    return { ok: false, code: shape.code, message: shape.message, status: 400 };
  }
  let url: URL;
  try {
    url = new URL(shape.value.baseUrl);
  } catch {
    return { ok: false, code: "invalid_base_url", message: "Base URL 不是合法的网址。", status: 400 };
  }

  const allowLocal = allowLocalEndpoints(env);
  const hostCheck = checkByokHost(url, { allowLocal });
  if (!hostCheck.ok) {
    return {
      ok: false,
      code: `byok_${hostCheck.code}`,
      message: hostCheck.message,
      status: 400,
    };
  }

  const host = url.hostname.replace(/^\[|\]$/g, "");
  const isIpLiteral = /^\d+(\.\d+){3}$/.test(host) || host.includes(":");
  if (!allowLocal && !isIpLiteral) {
    try {
      const records = await dns.lookup(host, { all: true, verbatim: true });
      if (records.length === 0 || records.some((r) => isPrivateHost(r.address))) {
        return {
          ok: false,
          code: "byok_private_host",
          message:
        "该域名解析到本机或内网地址，公网站点不能访问；若是校园网/公司内网的模型，请在本机运行 npm run dev 后打开 http://localhost:3000/setup 配置，否则请改用公网 https 地址。",
          status: 400,
        };
      }
    } catch {
      return {
        ok: false,
        code: "byok_dns_failed",
        message:
          "无法解析该域名：请检查拼写；若这是校园网/公司内网域名（公网无法解析），请在本机运行 npm run dev 后打开 http://localhost:3000/setup 配置，或把该服务映射为公网 https 地址。",
        status: 400,
      };
    }
  }

  return { ok: true, value: shape.value };
}

export interface ByokUpstreamError {
  code: string;
  message: string;
  status: number;
}

/** Turn an upstream HTTP status into a short, actionable message for the user. */
export function describeByokUpstreamHttpError(status: number): ByokUpstreamError {
  if (status === 401 || status === 403) {
    return {
      status: 502,
      code: "byok_auth_failed",
      message: "你的模型服务鉴权失败（401/403）：请到「接入模型」检查 API Key。",
    };
  }
  if (status === 404) {
    return {
      status: 502,
      code: "byok_not_found",
      message: "你的模型服务返回 404：请检查 Base URL（通常以 /v1 结尾）与模型名。",
    };
  }
  if (status === 400 || status === 422) {
    return {
      status: 502,
      code: "byok_bad_request",
      message: "模型服务拒绝了请求（400）：请检查模型名是否被该服务支持。",
    };
  }
  if (status === 429) {
    return {
      status: 503,
      code: "byok_rate_limited",
      message: "你的模型服务限流或余额不足（429），请稍后再试。",
    };
  }
  if (status >= 500) {
    return {
      status: 502,
      code: "byok_upstream_error",
      message: `你的模型服务返回错误（${status}），请稍后重试。`,
    };
  }
  return {
    status: 502,
    code: "byok_upstream_error",
    message: `你的模型服务返回异常状态（${status}）。`,
  };
}

export const BYOK_UNREACHABLE_MESSAGE =
  "连不上你的模型服务：请检查 Base URL 是否正确、服务是否已启动、是否允许本站服务器访问。";

export const BYOK_TIMEOUT_MESSAGE =
  "连接超时（12 秒）：请检查地址能否从本站服务器访问，或服务是否过慢。";
