import type { Language } from "../i18n/translations";
import type { AnalysisSource, RiskLevel } from "../types/analyzer";

interface RiskVisualProps {
  risk: RiskLevel;
  matchedRules: string[];
  analysisSource: AnalysisSource;
  language: Language;
}

const VISUAL_COPY: Record<
  Language,
  {
    howAnalyzedTitle: string;
    stage1: string;
    stage2: string;
    stage3: string;
    rulesMatched: string;
    mlActive: string;
    mlFallback: string;
    aiActive: string;
    aiOff: string;
    ringTitle: string;
    checksLabel: string;
    meterTitle: string;
    low: string;
    medium: string;
    high: string;
    breakdownTitle: string;
    groups: {
      payment: string;
      credentials: string;
      links: string;
      urgency: string;
      ml: string;
    };
    active: string;
    none: string;
  }
> = {
  en: {
    howAnalyzedTitle: "How This Message Was Analyzed",
    stage1: "1. Rules Engine",
    stage2: "2. ML Baseline",
    stage3: "3. Decision Merge",
    rulesMatched: "rules matched",
    mlActive: "AI Pattern Check Active",
    mlFallback: "Rules-only fallback",
    aiActive: "Rules + ML + AI",
    aiOff: "Conservative Merge",
    ringTitle: "Signal Checks Triggered",
    checksLabel: "checks",
    meterTitle: "Risk Level Indicator",
    low: "Low",
    medium: "Medium",
    high: "High",
    breakdownTitle: "Detected Signal Breakdown",
    groups: {
      payment: "Payment / Prize / Job",
      credentials: "PIN / OTP / Support",
      links: "Suspicious Link",
      urgency: "Urgency / Threat",
      ml: "ML Pattern Check",
    },
    active: "Detected",
    none: "Not triggered",
  },
  hi: {
    howAnalyzedTitle: "इस संदेश का विश्लेषण कैसे हुआ",
    stage1: "1. नियम इंजन",
    stage2: "2. ML मॉडल",
    stage3: "3. अंतिम निर्णय",
    rulesMatched: "नियम मिले",
    mlActive: "AI पैटर्न जांच सक्रिय",
    mlFallback: "केवल नियम",
    aiActive: "नियम + ML + AI",
    aiOff: "सुरक्षित मर्ज",
    ringTitle: "सक्रिय संकेत जांच",
    checksLabel: "जांच",
    meterTitle: "जोखिम स्तर संकेतक",
    low: "कम",
    medium: "मध्यम",
    high: "उच्च",
    breakdownTitle: "पाए गए संकेतों का विश्लेषण",
    groups: {
      payment: "भुगतान / इनाम / नौकरी",
      credentials: "PIN / OTP / सपोर्ट",
      links: "संदिग्ध लिंक",
      urgency: "जल्दबाज़ी / धमकी",
      ml: "ML पैटर्न जांच",
    },
    active: "पाया गया",
    none: "नहीं मिला",
  },
  mr: {
    howAnalyzedTitle: "या संदेशाचे विश्लेषण कसे झाले",
    stage1: "1. नियम इंजिन",
    stage2: "2. ML मॉडेल",
    stage3: "3. अंतिम निर्णय",
    rulesMatched: "नियम जुळले",
    mlActive: "AI पॅटर्न तपासणी सक्रिय",
    mlFallback: "फक्त नियम",
    aiActive: "नियम + ML + AI",
    aiOff: "सुरक्षित विलीनीकरण",
    ringTitle: "सक्रिय संकेत तपासणी",
    checksLabel: "तपासण्या",
    meterTitle: "धोका पातळी दर्शक",
    low: "कमी",
    medium: "मध्यम",
    high: "उच्च",
    breakdownTitle: "आढळलेल्या संकेतांचे विश्लेषण",
    groups: {
      payment: "पेमेंट / बक्षीस / नोकरी",
      credentials: "PIN / OTP / सपोर्ट",
      links: "संशयास्पद लिंक",
      urgency: "घाई / धमकी",
      ml: "ML पॅटर्न तपासणी",
    },
    active: "आढळले",
    none: "नाही",
  },
};

export function RiskVisual({
  risk,
  matchedRules,
  analysisSource,
  language,
}: RiskVisualProps) {
  const t = VISUAL_COPY[language];
  const ruleSet = new Set(matchedRules);

  const paymentHit =
    ruleSet.has("COLLECT_PIN_TO_RECEIVE") ||
    ruleSet.has("ADVANCE_FEE_PAYMENT") ||
    ruleSet.has("PRIZE_OR_REWARD_CLAIM") ||
    ruleSet.has("FAKE_JOB_OR_TASK_OFFER");

  const credHit =
    ruleSet.has("CREDENTIAL_HARVESTING_REQUEST") ||
    ruleSet.has("UNVERIFIED_SUPPORT_NUMBER");

  const linkHit = ruleSet.has("SUSPICIOUS_LINK_WITH_URGENCY");

  const urgencyHit =
    ruleSet.has("ACCOUNT_BLOCK_THREAT") ||
    ruleSet.has("URGENT_KYC_UPDATE") ||
    ruleSet.has("BILL_DISCONNECTION_THREAT") ||
    ruleSet.has("GENERIC_URGENCY_PRESSURE");

  const mlHit =
    analysisSource === "rules+ml" || analysisSource === "hybrid";

  const bars = [
    { label: t.groups.payment, hit: paymentHit, color: "bg-[#BA1A1A]" },
    { label: t.groups.credentials, hit: credHit, color: "bg-[#DC2626]" },
    { label: t.groups.links, hit: linkHit, color: "bg-[#92400E]" },
    { label: t.groups.urgency, hit: urgencyHit, color: "bg-[#9A3412]" },
    { label: t.groups.ml, hit: mlHit, color: "bg-[#065F46]" },
  ];

  const triggeredCount = bars.filter((b) => b.hit).length;
  const ringRadius = 32;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset =
    ringCircumference * (1 - triggeredCount / bars.length);
  const ringColor =
    risk === "high" ? "#BA1A1A" : risk === "medium" ? "#92400E" : "#065F46";

  const activeSegments = risk === "high" ? 3 : risk === "medium" ? 2 : 1;

  return (
    <div className="mt-5 space-y-4">
      {/* How This Message Was Analyzed — Pipeline Flow Graph */}
      <div className="stitch-card-warm rounded-xl p-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#4A463F]">
          {t.howAnalyzedTitle}
        </p>
        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          <div className="rounded-lg border border-[#E2D5C5] bg-[#FFFDF9] px-3 py-2.5">
            <p className="text-xs font-semibold text-[#1E1B15]">{t.stage1}</p>
            <p className="mt-0.5 font-mono text-[11px] font-semibold text-[#BA1A1A]">
              {matchedRules.length} {t.rulesMatched}
            </p>
          </div>
          <div className="rounded-lg border border-[#E2D5C5] bg-[#FFFDF9] px-3 py-2.5">
            <p className="text-xs font-semibold text-[#1E1B15]">{t.stage2}</p>
            <p
              className={`mt-0.5 font-mono text-[11px] font-semibold ${
                mlHit ? "text-[#065F46]" : "text-[#7C766E]"
              }`}
            >
              {mlHit ? t.mlActive : t.mlFallback}
            </p>
          </div>
          <div className="rounded-lg border border-[#E2D5C5] bg-[#FFFDF9] px-3 py-2.5">
            <p className="text-xs font-semibold text-[#1E1B15]">{t.stage3}</p>
            <p className="mt-0.5 font-mono text-[11px] font-semibold text-[#9A3412]">
              {analysisSource === "hybrid" ? t.aiActive : t.aiOff}
            </p>
          </div>
        </div>
      </div>

      {/* Ring Chart + Risk Meter + Signal Breakdown Bars */}
      <div className="stitch-card-warm grid gap-5 rounded-xl p-4 sm:grid-cols-12">
        {/* Left: SVG Donut Ring + 3-tier Risk Meter */}
        <div className="flex flex-col justify-between gap-4 sm:col-span-5">
          <div className="flex items-center gap-4">
            <svg
              width="80"
              height="80"
              viewBox="0 0 80 80"
              className="shrink-0 -rotate-90"
              aria-label={`${t.ringTitle}: ${triggeredCount} of ${bars.length}`}
            >
              <circle
                cx="40"
                cy="40"
                r={ringRadius}
                fill="none"
                stroke="#E2D5C5"
                strokeWidth="8"
              />
              <circle
                cx="40"
                cy="40"
                r={ringRadius}
                fill="none"
                stroke={ringColor}
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={ringCircumference}
                strokeDashoffset={ringOffset}
                style={{ transition: "stroke-dashoffset 450ms ease-out" }}
              />
            </svg>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#4A463F]">
                {t.ringTitle}
              </p>
              <p className="mt-1 font-mono text-2xl font-bold text-[#1E1B15]">
                {triggeredCount} / {bars.length}
              </p>
              <p className="text-[11px] text-[#4A463F]">{t.checksLabel}</p>
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#4A463F]">
              {t.meterTitle}
            </p>
            <div
              aria-label={`${t.meterTitle}: ${risk}`}
              className="mt-2 grid grid-cols-3 gap-2"
            >
              <div
                className={`h-2.5 rounded-full transition-all ${
                  activeSegments >= 1 ? "bg-[#065F46]" : "bg-[#E2D5C5]"
                }`}
              />
              <div
                className={`h-2.5 rounded-full transition-all ${
                  activeSegments >= 2 ? "bg-[#92400E]" : "bg-[#E2D5C5]"
                }`}
              />
              <div
                className={`h-2.5 rounded-full transition-all ${
                  activeSegments >= 3 ? "bg-[#BA1A1A]" : "bg-[#E2D5C5]"
                }`}
              />
            </div>
            <div className="mt-1.5 flex justify-between text-[11px] font-semibold text-[#4A463F]">
              <span className={risk === "low" ? "text-[#065F46]" : ""}>{t.low}</span>
              <span className={risk === "medium" ? "text-[#92400E]" : ""}>{t.medium}</span>
              <span className={risk === "high" ? "text-[#BA1A1A]" : ""}>{t.high}</span>
            </div>
          </div>
        </div>

        {/* Right: Signal Breakdown Bar Chart */}
        <div className="sm:col-span-7">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#4A463F]">
            {t.breakdownTitle}
          </p>
          <div className="mt-2.5 space-y-2">
            {bars.map((bar) => (
              <div key={bar.label} className="space-y-1">
                <div className="flex justify-between text-[11px]">
                  <span className="font-medium text-[#1E1B15]">{bar.label}</span>
                  <span className={bar.hit ? "font-semibold text-[#1E1B15]" : "text-[#7C766E]"}>
                    {bar.hit ? t.active : t.none}
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E2D5C5]">
                  <div
                    className={`h-full rounded-full ${
                      bar.hit ? `animate-bar-fill ${bar.color} w-full` : "w-0"
                    }`}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
