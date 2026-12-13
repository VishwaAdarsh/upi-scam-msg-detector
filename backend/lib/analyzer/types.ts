export type ScamCategory =
  | "COLLECT_REQUEST"
  | "FAKE_KYC"
  | "FAKE_CUSTOMER_SUPPORT"
  | "PRIZE_CASHBACK"
  | "FAKE_JOB_TASK"
  | "BILL_THREAT";

export type Verdict = "scam" | "suspicious" | "ok" | "unsure";

export type RiskLevel = "high" | "medium" | "low";

export type OutputLanguage = "en" | "hi" | "mr";

export type AnalysisStatus = "completed" | "rules_only" | "unavailable";

export type AnalysisSource = "rules" | "rules+ml" | "hybrid";

export interface RuleSignal {
  ruleId: string;
  category?: ScamCategory;
  weight: number;
  redFlag: string;
  explanation: string;
  highRiskTrigger?: boolean;
}

export interface MlClassificationResult {
  label: "scam" | "legitimate" | "uncertain";
  scam_score: number | null;
}

export interface LlmClassificationResult {
  verdict: Verdict;
  risk: RiskLevel;
  scam_type: ScamCategory | "OTHER" | "NONE";
  red_flags: string[];
}

export interface RuleAnalysis {
  status: AnalysisStatus;
  verdict: Verdict;
  risk: RiskLevel;
  categories: ScamCategory[];
  redFlags: string[];
  matchedRules: string[];
  explanation: string[];
  nextSteps: string[];
  language: OutputLanguage;
  disclaimer: string;
  analysisSource: AnalysisSource;
}
