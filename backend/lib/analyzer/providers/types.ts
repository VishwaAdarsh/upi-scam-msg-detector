import { LlmClassificationResult } from "../types";

export interface LlmProvider {
  readonly name: string;
  classify(
    maskedMessage: string,
    ruleSignalsSummary: string[]
  ): Promise<LlmClassificationResult | null>;
}
