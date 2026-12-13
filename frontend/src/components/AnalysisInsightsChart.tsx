import { useState } from "react";
import type { Language } from "../i18n/translations";

interface AnalysisInsightsChartProps {
  language: Language;
}

const CHART_COPY: Record<
  Language,
  {
    title: string;
    subtitle: string;
    tabMetrics: string;
    tabCounts: string;
    recall: string;
    precision: string;
    f1: string;
    tp: string;
    fp: string;
    fn: string;
    note: string;
    engines: { rules: string; ml: string; hybrid: string };
  }
> = {
  en: {
    title: "How Our Detection Engines Perform (Measured Benchmark)",
    subtitle:
      "Evaluated on 3,612 held-out real-world messages (0 synthetic rows, 0 duplicate leakage).",
    tabMetrics: "Recall, Precision & F1",
    tabCounts: "Caught vs Missed (TP / FP / FN)",
    recall: "Scam Recall",
    precision: "Precision",
    f1: "F1-Score",
    tp: "Scams Caught (TP)",
    fp: "False Alarms (FP)",
    fn: "Missed Scams (FN)",
    note: "Limitation: 97.9% of this real-world test set (3,535 / 3,612) is English; Hinglish (15) & Hindi (62) are growing, while Marathi real-world coverage requires further collection.",
    engines: {
      rules: "Rule Engine",
      ml: "AI Pattern Model",
      hybrid: "Combined Shield",
    },
  },
  hi: {
    title: "हमारा जांच इंजन कैसे काम करता है (मापा गया बेंचमार्क)",
    subtitle:
      "3,612 वास्तविक संदेशों के टेस्ट सेट पर मूल्यांकन (0 सिंथेटिक संदेश, 0 डेटा लीकेज)।",
    tabMetrics: "रिकॉल, प्रिसिशन और F1",
    tabCounts: "सही बनाम गलत (TP / FP / FN)",
    recall: "स्कैम रिकॉल",
    precision: "प्रिसिशन",
    f1: "F1-स्कोर",
    tp: "पकड़े गए स्कैम (TP)",
    fp: "गलत अलार्म (FP)",
    fn: "छूटे हुए स्कैम (FN)",
    note: "सीमा: इस टेस्ट सेट का 99.9% हिस्सा (2,834 / 2,837) अंग्रेज़ी में है; हिंदी/मराठी वास्तविक डेटा अभी सीमित है।",
    engines: {
      rules: "नियम इंजन",
      ml: "AI पैटर्न मॉडल",
      hybrid: "संयुक्त शील्ड",
    },
  },
  mr: {
    title: "आमचे तपासणी इंजिन कसे कार्य करते (मोजलेले बेंचमार्क)",
    subtitle:
      "3,612 वास्तविक संदेशांच्या टेस्ट सेटवर मूल्यांकन (0 सिंथेटिक संदेश, 0 डेटा लीकेज).",
    tabMetrics: "रिकॉल, प्रिसिशन आणि F1",
    tabCounts: "अचूक बनाम चुकलेले (TP / FP / FN)",
    recall: "स्कॅम रिकॉल",
    precision: "प्रिसिशन",
    f1: "F1-स्कोर",
    tp: "पकडलेले स्कॅम (TP)",
    fp: "चुकीचे अलर्ट (FP)",
    fn: "सुटलेले स्कॅम (FN)",
    note: "मर्यादा: या टेस्ट सेटमधील 99.9% संदेश (2,834 / 2,837) इंग्रजी आहेत; हिंदी/मराठी वास्तविक डेटा संकलन आवश्यक आहे.",
    engines: {
      rules: "नियम इंजिन",
      ml: "AI पॅटर्न मॉडेल",
      hybrid: "संयुक्त शील्ड",
    },
  },
};

const BENCHMARK_DATA = [
  {
    key: "rules" as const,
    recall: 74.1,
    precision: 89.3,
    f1: 81.0,
    tp: 758,
    fp: 91,
    fn: 265,
  },
  {
    key: "ml" as const,
    recall: 99.4,
    precision: 99.4,
    f1: 99.4,
    tp: 1017,
    fp: 6,
    fn: 6,
  },
  {
    key: "hybrid" as const,
    recall: 98.4,
    precision: 91.5,
    f1: 94.8,
    tp: 1007,
    fp: 94,
    fn: 16,
  },
];

export function AnalysisInsightsChart({ language }: AnalysisInsightsChartProps) {
  const [mode, setMode] = useState<"metrics" | "counts">("metrics");
  const t = CHART_COPY[language];

  return (
    <section className="border-t border-[#E2D5C5] py-12 sm:py-16">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="stitch-card rounded-2xl p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-2xl">
              <h2 className="text-xl font-bold tracking-tight text-[#1E1B15] sm:text-2xl">
                {t.title}
              </h2>
              <p className="mt-1.5 text-xs text-[#4A463F] sm:text-sm">
                {t.subtitle}
              </p>
            </div>

            <div className="inline-flex rounded-full border border-[#E2D5C5] bg-[#F2E6D8] p-1">
              <button
                type="button"
                onClick={() => setMode("metrics")}
                aria-pressed={mode === "metrics"}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                  mode === "metrics"
                    ? "bg-[#BA1A1A] text-white"
                    : "text-[#4A463F] hover:text-[#1E1B15]"
                }`}
              >
                {t.tabMetrics}
              </button>
              <button
                type="button"
                onClick={() => setMode("counts")}
                aria-pressed={mode === "counts"}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                  mode === "counts"
                    ? "bg-[#BA1A1A] text-white"
                    : "text-[#4A463F] hover:text-[#1E1B15]"
                }`}
              >
                {t.tabCounts}
              </button>
            </div>
          </div>

          {/* Chart Bars */}
          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {BENCHMARK_DATA.map((row) => (
              <div
                key={row.key}
                className="stitch-card-warm rounded-xl p-4 space-y-3"
              >
                <h3 className="text-sm font-bold text-[#1E1B15]">
                  {t.engines[row.key]}
                </h3>

                {mode === "metrics" ? (
                  <div className="space-y-2.5">
                    {[
                      { label: t.recall, val: row.recall, color: "bg-[#BA1A1A]" },
                      { label: t.precision, val: row.precision, color: "bg-[#065F46]" },
                      { label: t.f1, val: row.f1, color: "bg-[#9A3412]" },
                    ].map((m) => (
                      <div key={m.label} className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="text-[#4A463F]">{m.label}</span>
                          <span className="font-mono font-semibold text-[#1E1B15]">
                            {m.val.toFixed(1)}%
                          </span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-[#E2D5C5]">
                          <div
                            className={`animate-bar-fill h-full rounded-full ${m.color}`}
                            style={{ width: `${m.val}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="space-y-2 text-xs">
                    <div className="flex items-center justify-between rounded-lg bg-[#FFFDF9] px-3 py-2 border border-[#E2D5C5]">
                      <span className="text-[#4A463F]">{t.tp}</span>
                      <span className="font-mono font-bold text-[#065F46]">{row.tp}</span>
                    </div>
                    <div className="flex items-center justify-between rounded-lg bg-[#FFFDF9] px-3 py-2 border border-[#E2D5C5]">
                      <span className="text-[#4A463F]">{t.fp}</span>
                      <span className="font-mono font-bold text-[#92400E]">{row.fp}</span>
                    </div>
                    <div className="flex items-center justify-between rounded-lg bg-[#FFFDF9] px-3 py-2 border border-[#E2D5C5]">
                      <span className="text-[#4A463F]">{t.fn}</span>
                      <span className="font-mono font-bold text-[#BA1A1A]">{row.fn}</span>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          <p className="mt-5 rounded-xl border border-[#E2D5C5] bg-[#F2E6D8] px-3.5 py-2.5 text-xs text-[#4A463F]">
            {t.note}
          </p>
        </div>
      </div>
    </section>
  );
}
