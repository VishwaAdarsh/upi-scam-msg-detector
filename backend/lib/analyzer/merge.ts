import { RESULT_TEMPLATES } from "./i18n/resultTemplates";
import {
  AnalysisSource,
  LlmClassificationResult,
  MlClassificationResult,
  RiskLevel,
  RuleAnalysis,
  ScamCategory,
  Verdict,
} from "./types";

const VERDICT_SEVERITY: Record<Verdict, number> = {
  ok: 0,
  unsure: 1,
  suspicious: 2,
  scam: 3,
};

function enforceRiskConsistency(verdict: Verdict, candidateRisk: RiskLevel): RiskLevel {
  if (verdict === "scam") {
    return "high";
  }
  if (verdict === "suspicious") {
    return candidateRisk === "high" ? "high" : "medium";
  }
  if (verdict === "ok") {
    return "low";
  }
  return candidateRisk === "high" ? "medium" : "low";
}

/**
 * Conservatively merges deterministic rule analysis with optional local ML baseline
 * and optional validated LLM result.
 * - Never downgrades an LLM or rule-engine `scam` verdict to `ok`.
 * - Escalates `ok` -> `suspicious` when local ML strongly flags scam (>= 0.70) without
 *   overriding protective safety-advisory logic.
 */
export function mergeRuleAndLlmResults(
  ruleResult: RuleAnalysis,
  llmResult: LlmClassificationResult | null,
  mlResult: MlClassificationResult | null = null
): RuleAnalysis {
  const tpl = RESULT_TEMPLATES[ruleResult.language];

  let mergedVerdict: Verdict = ruleResult.verdict;
  let mergedRisk: RiskLevel = ruleResult.risk;
  const extraFlags: string[] = [];
  const extraExplanations: string[] = [];

  // 1. Incorporate local ML baseline conservatively (only if ML is confident)
  const mlActive = Boolean(mlResult && mlResult.label !== "uncertain");
  if (
    mlResult &&
    mlResult.label === "scam" &&
    typeof mlResult.scam_score === "number" &&
    mlResult.scam_score >= 0.7
  ) {
    if (mergedVerdict === "ok") {
      mergedVerdict = "suspicious";
      mergedRisk = "medium";
    }
    extraFlags.push(tpl.mlFlaggedNote);
    extraExplanations.push(tpl.mlFlaggedNote);
  }

  // 2. Incorporate optional LLM result
  if (llmResult) {
    const ruleSeverity = VERDICT_SEVERITY[mergedVerdict];
    const llmSeverity = VERDICT_SEVERITY[llmResult.verdict];

    if (llmResult.verdict === "scam" || mergedVerdict === "scam") {
      mergedVerdict = "scam";
      mergedRisk = "high";
    } else if (
      (mergedVerdict === "ok" && llmResult.verdict === "suspicious") ||
      (llmResult.verdict === "ok" && mergedVerdict === "suspicious")
    ) {
      mergedVerdict = "suspicious";
      mergedRisk = "medium";
      extraFlags.push(tpl.disagreementNote);
    } else if (llmSeverity > ruleSeverity) {
      mergedVerdict = llmResult.verdict;
      mergedRisk = llmResult.risk;
    } else if (mergedVerdict === "unsure" && llmResult.verdict === "ok") {
      mergedVerdict = "unsure";
      mergedRisk = "low";
    }
  }

  mergedRisk = enforceRiskConsistency(mergedVerdict, mergedRisk);

  const analysisSource: AnalysisSource = llmResult
    ? "hybrid"
    : mlActive
      ? "rules+ml"
      : "rules";

  const status = llmResult || mlActive ? "completed" : "rules_only";

  const mergedCategories = Array.from(
    new Set<ScamCategory>([
      ...ruleResult.categories,
      ...(llmResult &&
      llmResult.scam_type !== "NONE" &&
      llmResult.scam_type !== "OTHER"
        ? [llmResult.scam_type]
        : []),
    ])
  );

  const mergedRedFlags = Array.from(
    new Set([
      ...ruleResult.redFlags,
      ...(llmResult?.red_flags ?? []),
      ...extraFlags,
    ])
  ).slice(0, 4);

  const baseExplanations =
    ruleResult.matchedRules.length === 0 && extraExplanations.length > 0
      ? extraExplanations
      : Array.from(
          new Set([
            ...ruleResult.explanation,
            ...extraExplanations,
            ...(llmResult?.red_flags ?? []),
          ])
        );

  return {
    ...ruleResult,
    status,
    verdict: mergedVerdict,
    risk: mergedRisk,
    categories: mergedCategories,
    redFlags: mergedRedFlags,
    explanation: baseExplanations.slice(0, 4),
    analysisSource,
  };
}
