import { connection } from "next/server";
import {
  getLLMConfig,
  probeUpstream,
  MISSING_CONFIG_MESSAGES,
} from "@/lib/tutor/config";

export async function GET() {
  // Read env config at request time rather than freezing it at build time.
  await connection();
  const result = getLLMConfig();
  if (!result.ok) {
    return Response.json({
      configured: false,
      missing: result.missing,
      message: MISSING_CONFIG_MESSAGES[result.missing],
    });
  }

  const { config } = result;
  const reachable = await probeUpstream(config.baseUrl);

  // When this server cannot reach the provider (e.g. an intranet-only endpoint
  // deployed abroad), hand the browser what it needs to call the provider
  // directly — the visitor's network is usually able to reach it.
  const direct = reachable
    ? null
    : { apiKey: config.apiKey, baseUrl: config.baseUrl, model: config.model };

  return Response.json({
    configured: true,
    model: config.model,
    reachable,
    direct,
    mode: reachable ? "proxy" : "browser",
    ...(reachable
      ? {}
      : {
          note: "服务器所在网络无法访问该 LLM 服务，已切换为浏览器直连模式。",
        }),
  });
}
