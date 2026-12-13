import { RESULT_TEMPLATES } from "./i18n/resultTemplates";
import { detectMessageLanguage } from "./language";
import { maskSensitiveData } from "./masking";
import { mergeRuleAndLlmResults } from "./merge";
import { classifyWithLocalMl } from "./ml/classifier";
import { getConfiguredLlmProvider } from "./providers";
import { extractSignals } from "./rules/detectors";
import {
  OutputLanguage,
  RiskLevel,
  RuleAnalysis,
  ScamCategory,
  Verdict,
} from "./types";

/**
 * Deterministic rule-based scam analyzer with localized output templates.
 * Scoring weights are initial heuristics, not calibrated probabilities.
 */
export function analyzeMessage(
  rawMessage: string,
  language: OutputLanguage = "en"
): RuleAnalysis {
  const message = rawMessage.trim();
  const tpl = RESULT_TEMPLATES[language];

  const wordCount = message.split(/\s+/).filter(Boolean).length;
  const signals = extractSignals(message);

  // Keep language detection modular and separate from rule scoring
  detectMessageLanguage(message);

  if (message.length < 12 && signals.length === 0) {
    return {
      status: "rules_only",
      verdict: "unsure",
      risk: "low",
      categories: [],
      redFlags: [],
      matchedRules: [],
      explanation: [tpl.unsureShortExplanation],
      nextSteps: [tpl.unsureShortStep, ...tpl.defaultCautionSteps],
      language,
      disclaimer: tpl.disclaimer,
      analysisSource: "rules",
    };
  }

  if (wordCount < 3 && signals.length === 0) {
    return {
      status: "rules_only",
      verdict: "unsure",
      risk: "low",
      categories: [],
      redFlags: [],
      matchedRules: [],
      explanation: [tpl.unsureContextExplanation],
      nextSteps: [...tpl.defaultCautionSteps],
      language,
      disclaimer: tpl.disclaimer,
      analysisSource: "rules",
    };
  }

  const totalScore = signals.reduce((sum, s) => sum + s.weight, 0);
  const hasHighRiskTrigger = signals.some((s) => s.highRiskTrigger === true);

  const categories = Array.from(
    new Set(
      signals
        .map((s) => s.category)
        .filter((c): c is ScamCategory => Boolean(c))
    )
  );

  const matchedRules = signals.map((s) => s.ruleId);
  const redFlags = signals.map((s) => tpl.ruleRedFlags[s.ruleId] ?? s.redFlag);
  const localizedRuleExplanations = signals
    .map((s) => tpl.ruleExplanations[s.ruleId] ?? s.explanation)
    .slice(0, 4);

  let verdict: Verdict = "ok";
  let risk: RiskLevel = "low";

  if (totalScore >= 6 || (hasHighRiskTrigger && totalScore >= 4)) {
    verdict = "scam";
    risk = "high";
  } else if (totalScore >= 3 || (signals.length >= 2 && totalScore >= 2)) {
    verdict = "suspicious";
    risk = "medium";
  } else {
    verdict = "ok";
    risk = "low";
  }

  const finalExplanation =
    localizedRuleExplanations.length > 0
      ? localizedRuleExplanations
      : [...tpl.noStrongIndicators];

  const categorySteps = categories.flatMap(
    (cat) => tpl.nextStepsByCategory[cat] ?? []
  );

  const combinedNextSteps = Array.from(
    new Set([
      ...categorySteps,
      ...tpl.defaultCautionSteps,
      ...(risk === "high" || risk === "medium" ? [tpl.emergencyStep] : []),
    ])
  ).slice(0, 5);

  return {
    status: "rules_only",
    verdict,
    risk,
    categories,
    redFlags,
    matchedRules,
    explanation: finalExplanation,
    nextSteps: combinedNextSteps,
    language,
    disclaimer: tpl.disclaimer,
    analysisSource: "rules",
  };
}

/**
 * Full Phase 5 hybrid analysis pipeline:
 * 1. Deterministic rule engine
 * 2. Local Phase 4 TF-IDF + Logistic Regression baseline (no external call)
 * 3. Conservative sensitive-data masking + optional configured LLM provider
 * 4. Conservative decision merger
 */
export async function analyzeMessageHybrid(
  rawMessage: string,
  language: OutputLanguage = "en"
): Promise<RuleAnalysis> {
  const ruleResult = analyzeMessage(rawMessage, language);

  if (ruleResult.verdict === "unsure" && ruleResult.matchedRules.length === 0) {
    return ruleResult;
  }

  const provider = getConfiguredLlmProvider();
  const maskedMessage = maskSensitiveData(rawMessage);

  const [mlResult, llmResult] = await Promise.all([
    classifyWithLocalMl(rawMessage),
    provider
      ? provider.classify(maskedMessage, ruleResult.redFlags)
      : Promise.resolve(null),
  ]);

  return mergeRuleAndLlmResults(ruleResult, llmResult, mlResult);
}
