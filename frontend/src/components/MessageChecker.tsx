import { useCallback, useEffect, useState, type RefObject } from "react";
import type { Language, TranslationContent } from "../i18n/translations";
import type {
  AnalysisSource,
  RiskLevel,
  RuleAnalysis,
  ScamCategory,
  Verdict,
} from "../types/analyzer";
import { RiskVisual } from "./RiskVisual";

const MAX_MESSAGE_LENGTH = 5000;

const API_BASE =
  (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? "";

const VERDICT_LABELS: Record<Language, Record<Verdict, string>> = {
  en: {
    scam: "Likely Scam",
    suspicious: "Suspicious",
    ok: "No strong scam indicators found",
    unsure: "Not Sure — Be Careful",
  },
  hi: {
    scam: "संभावित स्कैम",
    suspicious: "संदिग्ध",
    ok: "कोई स्पष्ट स्कैम संकेत नहीं मिला",
    unsure: "निश्चित नहीं — सावधान रहें",
  },
  mr: {
    scam: "संभाव्य स्कॅम",
    suspicious: "संशयास्पद",
    ok: "कोणतेही स्पष्ट स्कॅम संकेत आढळले नाहीत",
    unsure: "खात्री नाही — सावध रहा",
  },
};

const RISK_LABELS: Record<Language, Record<RiskLevel, string>> = {
  en: { high: "High Risk", medium: "Medium Risk", low: "Low Risk" },
  hi: { high: "उच्च जोखिम", medium: "मध्यम जोखिम", low: "कम जोखिम" },
  mr: { high: "उच्च धोका", medium: "मध्यम धोका", low: "कमी धोका" },
};

const SOURCE_LABELS: Record<Language, Record<AnalysisSource, string>> = {
  en: {
    hybrid: "Source: Rules + ML + AI",
    "rules+ml": "Source: Rules + ML Baseline",
    rules: "Source: Rule Engine (Rules-only)",
  },
  hi: {
    hybrid: "स्रोत: नियम + ML + AI",
    "rules+ml": "स्रोत: नियम + ML मॉडल",
    rules: "स्रोत: नियम इंजन (केवल नियम)",
  },
  mr: {
    hybrid: "स्रोत: नियम + ML + AI",
    "rules+ml": "स्रोत: नियम + ML मॉडेल",
    rules: "स्रोत: नियम इंजिन (फक्त नियम)",
  },
};

const RESULT_SECTION_LABELS: Record<
  Language,
  {
    categories: string;
    redFlags: string;
    explanation: string;
    nextSteps: string;
    feedbackPrompt: string;
    helpful: string;
    notHelpful: string;
  }
> = {
  en: {
    categories: "Detected Categories",
    redFlags: "Warning Indicators",
    explanation: "Explanation",
    nextSteps: "Recommended Next Steps",
    feedbackPrompt: "Was this result helpful? (No message text is stored)",
    helpful: "Helpful",
    notHelpful: "Not helpful",
  },
  hi: {
    categories: "पहचानी गई श्रेणियां",
    redFlags: "चेतावनी संकेत",
    explanation: "स्पष्टीकरण",
    nextSteps: "सुझाए गए अगले कदम",
    feedbackPrompt: "क्या यह परिणाम उपयोगी था? (संदेश का टेक्स्ट सेव नहीं होता)",
    helpful: "उपयोगी",
    notHelpful: "उपयोगी नहीं",
  },
  mr: {
    categories: "ओळखलेले प्रकार",
    redFlags: "धोक्याची चिन्हे",
    explanation: "स्पष्टीकरण",
    nextSteps: "सुचवलेली पुढील पावले",
    feedbackPrompt: "हा निकाल उपयुक्त होता का? (संदेश मजकूर सेव्ह केला जात नाही)",
    helpful: "उपयुक्त",
    notHelpful: "उपयुक्त नाही",
  },
};

const CATEGORY_LABELS: Record<Language, Record<ScamCategory, string>> = {
  en: {
    COLLECT_REQUEST: "UPI Collect Request Scam",
    FAKE_KYC: "Fake KYC / Account Block",
    FAKE_CUSTOMER_SUPPORT: "Fake Customer Support",
    PRIZE_CASHBACK: "Lottery / Cashback Scam",
    FAKE_JOB_TASK: "Fake Job / Task Scam",
    BILL_THREAT: "Electricity / FASTag / Challan Threat",
  },
  hi: {
    COLLECT_REQUEST: "UPI कलेक्ट रिक्वेस्ट स्कैम",
    FAKE_KYC: "नकली KYC / खाता बंद धमकी",
    FAKE_CUSTOMER_SUPPORT: "नकली कस्टमर सपोर्ट",
    PRIZE_CASHBACK: "लॉटरी / कैशबैक स्कैम",
    FAKE_JOB_TASK: "नकली नौकरी / टास्क स्कैम",
    BILL_THREAT: "बिजली / FASTag / चालान धमकी",
  },
  mr: {
    COLLECT_REQUEST: "UPI कलेक्ट रिक्वेस्ट स्कॅम",
    FAKE_KYC: "बनावट KYC / खाते बंद धमकी",
    FAKE_CUSTOMER_SUPPORT: "बनावट कस्टमर सपोर्ट",
    PRIZE_CASHBACK: "लॉटरी / कॅशबॅक स्कॅम",
    FAKE_JOB_TASK: "बनावट नोकरी / टास्क स्कॅम",
    BILL_THREAT: "वीज / FASTag / चालान धमकी",
  },
};

const VERDICT_STYLES: Record<
  Verdict,
  { badgeClass: string; borderClass: string }
> = {
  scam: {
    badgeClass: "border-[#BA1A1A] bg-[#FFDAD6] text-[#410002]",
    borderClass: "border-[#BA1A1A]",
  },
  suspicious: {
    badgeClass: "border-[#92400E] bg-[#FEF3C7] text-[#78350F]",
    borderClass: "border-[#92400E]",
  },
  ok: {
    badgeClass: "border-[#065F46] bg-[#D1FAE5] text-[#064E3B]",
    borderClass: "border-[#065F46]",
  },
  unsure: {
    badgeClass: "border-[#7C766E] bg-[#EFE0CD] text-[#221A0F]",
    borderClass: "border-[#7C766E]",
  },
};

const RISK_STYLES: Record<RiskLevel, string> = {
  high: "border-[#BA1A1A] bg-[#F2E6D8] text-[#BA1A1A]",
  medium: "border-[#92400E] bg-[#F2E6D8] text-[#92400E]",
  low: "border-[#065F46] bg-[#F2E6D8] text-[#065F46]",
};

interface MessageCheckerProps {
  copy: TranslationContent["checker"];
  language: Language;
  textareaRef: RefObject<HTMLTextAreaElement | null>;
  externalCheck?: { text: string; nonce: number } | null;
}

export function MessageChecker({
  copy,
  language,
  textareaRef,
  externalCheck,
}: MessageCheckerProps) {
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [analysis, setAnalysis] = useState<RuleAnalysis | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [feedbackSent, setFeedbackSent] = useState<
    "helpful" | "not_helpful" | null
  >(null);

  const trimmedLength = message.trim().length;
  const charCount = message.length;
  const isOverLimit = charCount > MAX_MESSAGE_LENGTH;
  const isEmpty = trimmedLength === 0;

  function handleClear() {
    setMessage("");
    setAnalysis(null);
    setErrorMessage(null);
    setFeedbackSent(null);
    textareaRef.current?.focus();
  }

  function handleSampleSelect(sampleText: string) {
    setMessage(sampleText);
    setAnalysis(null);
    setErrorMessage(null);
    setFeedbackSent(null);
    textareaRef.current?.focus();
  }

  const runAnalysis = useCallback(
    async (textToAnalyze: string) => {
      const trimmed = textToAnalyze.trim();
      if (trimmed.length === 0 || textToAnalyze.length > MAX_MESSAGE_LENGTH) {
        return;
      }

      setIsLoading(true);
      setErrorMessage(null);
      setFeedbackSent(null);

      try {
        const response = await fetch(`${API_BASE}/api/analyze`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: textToAnalyze, language }),
        });

        const data = await response.json();

        if (!response.ok) {
          setAnalysis(null);
          setErrorMessage(
            typeof data?.error === "string"
              ? data.error
              : "Unable to analyze the message. Please check your input and try again."
          );
          return;
        }

        setAnalysis(data as RuleAnalysis);
      } catch {
        setAnalysis(null);
        setErrorMessage(
          "Unable to reach the analysis service right now. Please try again in a moment."
        );
      } finally {
        setIsLoading(false);
      }
    },
    [language]
  );

  useEffect(() => {
    if (externalCheck?.text) {
      setMessage(externalCheck.text);
      void runAnalysis(externalCheck.text);
    }
  }, [externalCheck, runAnalysis]);

  async function handleAnalyze(e: React.FormEvent) {
    e.preventDefault();
    if (isEmpty || isOverLimit || isLoading) {
      return;
    }
    await runAnalysis(message);
  }

  async function handleFeedback(helpful: boolean) {
    if (!analysis || feedbackSent) return;
    setFeedbackSent(helpful ? "helpful" : "not_helpful");

    try {
      await fetch(`${API_BASE}/api/feedback`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          helpful,
          language: analysis.language,
        }),
      });
    } catch {
      // Non-blocking feedback signal
    }
  }

  const verdictStyle = analysis ? VERDICT_STYLES[analysis.verdict] : null;
  const resultLang = analysis?.language ?? language;
  const labels = RESULT_SECTION_LABELS[resultLang];

  return (
    <section id="checker" className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="mb-8 text-center">
        <h2 className="text-2xl font-bold tracking-tight text-[#1E1B15] sm:text-3xl">
          {copy.sectionTitle}
        </h2>
        <p className="mt-2 text-sm text-[#4A463F] sm:text-base">
          {copy.sectionSubtitle}
        </p>
      </div>

      <form
        onSubmit={handleAnalyze}
        className="stitch-card mx-auto max-w-4xl rounded-2xl p-5 sm:p-7"
        noValidate
      >
        {/* Amber Privacy Reminder */}
        <div
          role="note"
          className="mb-4 flex items-start gap-2.5 rounded-xl border border-[#92400E] bg-[#FEF3C7] px-3.5 py-2.5 text-xs leading-relaxed text-[#78350F] sm:text-sm"
        >
          <svg
            aria-hidden="true"
            className="mt-0.5 h-4 w-4 shrink-0 text-[#92400E]"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
            <line x1="12" y1="9" x2="12" y2="13" />
            <line x1="12" y1="17" x2="12.01" y2="17" />
          </svg>
          <span className="font-medium">{copy.privacyWarning}</span>
        </div>

        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor="scam-message-input"
            className="text-xs font-semibold text-[#1E1B15]"
          >
            {copy.inputLabel}
          </label>
          <span
            id="message-char-count"
            className={`text-xs tabular-nums ${
              isOverLimit ? "font-semibold text-[#BA1A1A]" : "text-[#4A463F]"
            }`}
          >
            {charCount.toLocaleString()} / {MAX_MESSAGE_LENGTH.toLocaleString()}{" "}
            {copy.charCountSuffix}
          </span>
        </div>

        <textarea
          ref={textareaRef}
          id="scam-message-input"
          rows={6}
          value={message}
          onChange={(e) => {
            setMessage(e.target.value);
            if (errorMessage) setErrorMessage(null);
          }}
          placeholder={copy.placeholder}
          aria-describedby="message-char-count message-validation-error"
          aria-invalid={isOverLimit}
          className={`mt-2 w-full resize-y rounded-xl border bg-[#F2E6D8] px-4 py-3 text-sm leading-relaxed text-[#1E1B15] placeholder:text-[#7C766E] focus-visible:outline-2 focus-visible:outline-offset-1 ${
            isOverLimit
              ? "border-[#BA1A1A] focus-visible:outline-[#BA1A1A]"
              : "border-[#7C766E] focus-visible:border-[#BA1A1A] focus-visible:outline-[#BA1A1A]"
          }`}
        />

        {isOverLimit && (
          <p
            id="message-validation-error"
            role="alert"
            className="mt-1.5 text-xs font-semibold text-[#BA1A1A]"
          >
            {copy.overLimitError}
          </p>
        )}

        {/* Quick Sample Chips */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-[#4A463F]">
            {copy.sampleLabel}
          </span>
          {copy.samples.map((sample) => (
            <button
              key={sample.label}
              type="button"
              onClick={() => handleSampleSelect(sample.text)}
              className="rounded-full border border-[#E2D5C5] bg-[#F2E6D8] px-3 py-1 text-xs font-semibold text-[#1E1B15] transition-colors duration-120 hover:border-[#BA1A1A] hover:bg-[#FFDAD6] hover:text-[#410002] focus-visible:outline-2 focus-visible:outline-[#BA1A1A]"
            >
              {sample.label}
            </button>
          ))}
        </div>

        <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={handleClear}
            disabled={charCount === 0 || isLoading}
            className="inline-flex items-center justify-center rounded-xl border border-[#7C766E] bg-[#F2E6D8] px-5 py-2.5 text-sm font-semibold text-[#1E1B15] transition-colors duration-120 hover:bg-[#EFE0CD] disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-[#BA1A1A]"
          >
            {copy.clearButton}
          </button>

          <button
            type="submit"
            disabled={isEmpty || isOverLimit || isLoading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#BA1A1A] px-6 py-2.5 text-sm font-semibold text-white transition-colors duration-120 hover:bg-[#DC2626] disabled:cursor-not-allowed disabled:bg-[#E2D5C5] disabled:text-[#7C766E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#BA1A1A]"
          >
            {isLoading && (
              <svg
                aria-hidden="true"
                className="h-4 w-4 animate-spin"
                viewBox="0 0 24 24"
                fill="none"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                />
              </svg>
            )}
            {isLoading ? copy.analyzingButton : copy.analyzeButton}
          </button>
        </div>

        {/* Server or validation error */}
        {errorMessage && (
          <div
            role="alert"
            className="mt-5 rounded-xl border border-[#BA1A1A] bg-[#FFDAD6] p-4 text-sm font-medium text-[#410002]"
          >
            {errorMessage}
          </div>
        )}

        {/* Real analysis result */}
        {analysis && verdictStyle && (
          <div
            role="region"
            aria-live="polite"
            aria-label="Analysis Result"
            className={`animate-surface-enter mt-6 rounded-2xl border bg-[#FFFDF9] p-5 sm:p-6 ${verdictStyle.borderClass}`}
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2D5C5] pb-4">
              <div className="flex flex-wrap items-center gap-2.5">
                <span
                  className={`inline-flex items-center rounded-full border px-3.5 py-1 text-sm font-semibold ${verdictStyle.badgeClass}`}
                >
                  {VERDICT_LABELS[resultLang][analysis.verdict]}
                </span>
                <span
                  className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${RISK_STYLES[analysis.risk]}`}
                >
                  {RISK_LABELS[resultLang][analysis.risk]}
                </span>
              </div>

              <span className="rounded-full border border-[#BA1A1A] bg-[#FFDAD6] px-3 py-1 font-mono text-xs font-semibold text-[#410002]">
                {SOURCE_LABELS[resultLang][analysis.analysisSource]}
              </span>
            </div>

            <RiskVisual
              risk={analysis.risk}
              matchedRules={analysis.matchedRules}
              analysisSource={analysis.analysisSource}
              language={resultLang}
            />

            {analysis.categories.length > 0 && (
              <div className="mt-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#4A463F]">
                  {labels.categories}
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {analysis.categories.map((cat) => (
                    <span
                      key={cat}
                      className="rounded-full border border-[#E2D5C5] bg-[#EFE0CD] px-3 py-1 text-xs font-semibold text-[#221A0F]"
                    >
                      {CATEGORY_LABELS[resultLang][cat] ?? cat}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {analysis.redFlags.length > 0 && (
              <div className="mt-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#4A463F]">
                  {labels.redFlags}
                </p>
                <ul className="mt-2 space-y-1.5 text-sm text-[#1E1B15]">
                  {analysis.redFlags.map((flag, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#BA1A1A]" />
                      <span>{flag}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mt-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#4A463F]">
                {labels.explanation}
              </p>
              <ul className="mt-2 space-y-1.5 text-sm leading-relaxed text-[#4A463F]">
                {analysis.explanation.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#9A3412]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#4A463F]">
                {labels.nextSteps}
              </p>
              <ul className="mt-2 space-y-1.5 text-sm leading-relaxed text-[#1E1B15]">
                {analysis.nextSteps.map((step, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#065F46]" />
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </div>

            <p className="mt-5 rounded-xl border border-[#E2D5C5] bg-[#F2E6D8] px-3.5 py-2.5 text-xs leading-relaxed text-[#4A463F]">
              {analysis.disclaimer}
            </p>

            {/* Optional metadata-only feedback */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#E2D5C5] pt-4 text-xs text-[#4A463F]">
              <span>{labels.feedbackPrompt}</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={feedbackSent !== null}
                  onClick={() => handleFeedback(true)}
                  className={`rounded-full border px-3.5 py-1 font-semibold transition-colors ${
                    feedbackSent === "helpful"
                      ? "border-[#065F46] bg-[#D1FAE5] text-[#064E3B]"
                      : "border-[#E2D5C5] bg-[#F2E6D8] text-[#1E1B15] hover:border-[#065F46] disabled:opacity-50"
                  }`}
                >
                  {labels.helpful}
                </button>
                <button
                  type="button"
                  disabled={feedbackSent !== null}
                  onClick={() => handleFeedback(false)}
                  className={`rounded-full border px-3.5 py-1 font-semibold transition-colors ${
                    feedbackSent === "not_helpful"
                      ? "border-[#92400E] bg-[#FEF3C7] text-[#78350F]"
                      : "border-[#E2D5C5] bg-[#F2E6D8] text-[#1E1B15] hover:border-[#92400E] disabled:opacity-50"
                  }`}
                >
                  {labels.notHelpful}
                </button>
              </div>
            </div>
          </div>
        )}
      </form>
    </section>
  );
}
