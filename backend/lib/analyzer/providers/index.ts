import { GeminiProvider } from "./gemini";
import { LlmProvider } from "./types";

export function getConfiguredLlmProvider(): LlmProvider | null {
  const providerName = (process.env.LLM_PROVIDER || "gemini").toLowerCase();

  if (providerName === "none" || providerName === "disabled") {
    return null;
  }

  if (providerName === "gemini") {
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      return null;
    }
    return new GeminiProvider(apiKey);
  }

  return null;
}
