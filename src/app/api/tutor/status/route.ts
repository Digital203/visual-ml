import { connection } from "next/server";
import { getLLMConfig, MISSING_CONFIG_MESSAGES } from "@/lib/tutor/config";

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
  return Response.json({
    configured: true,
    model: result.config.model,
  });
}
