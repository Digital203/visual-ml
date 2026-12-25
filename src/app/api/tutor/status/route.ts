import { connection } from "next/server";
import {
  getLLMConfig,
  probeUpstream,
  MISSING_CONFIG_MESSAGES,
} from "@/lib/tutor/config";

const NO_STORE = { "Cache-Control": "no-store" };

/**
 * Public capability probe for the AI Tutor.
 * Intentionally returns only availability — never the API key, base URL,
 * model name or network topology.
 */
export async function GET() {
  await connection();
  const result = getLLMConfig();
  if (!result.ok) {
    return Response.json(
      {
        configured: false,
        available: false,
        message: MISSING_CONFIG_MESSAGES[result.missing],
      },
      { headers: NO_STORE }
    );
  }

  const reachable = await probeUpstream(result.config.baseUrl);
  if (!reachable) {
    return Response.json(
      {
        configured: true,
        available: false,
        message: "AI Tutor 服务暂时不可用，请稍后再试。",
      },
      { headers: NO_STORE }
    );
  }

  return Response.json({ configured: true, available: true }, { headers: NO_STORE });
}
