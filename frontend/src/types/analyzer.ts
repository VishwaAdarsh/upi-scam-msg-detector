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
