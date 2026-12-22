/** Client-side LLM config for browser-direct mode (used when the deployment
 *  server cannot reach the LLM endpoint, e.g. an intranet-only provider). */

export interface DirectLLMConfig {
  apiKey: string;
  baseUrl: string;
  model: string;
}
