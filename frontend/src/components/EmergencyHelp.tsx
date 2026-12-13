import { useState } from "react";
import type { Language, TranslationContent } from "../i18n/translations";

interface EmergencyHelpProps {
  copy: TranslationContent["emergency"];
  language: Language;
}

const ACTION_GUIDE: Record<
  Language,
  {
    copyBtn: string;
    copiedBtn: string;
    checklistToggle: string;
    steps: [string, string, string];
  }
> = {
  en: {
    copyBtn: "Copy 1930",
    copiedBtn: "Copied 1930!",
    checklistToggle: "What to do immediately if money was lost",
    steps: [
      "1. Call your bank's official fraud helpline immediately to freeze your UPI / account.",
      "2. Call 1930 (India Cybercrime Helpline) with the transaction ID (UTR), time, and amount.",
      "3. File a detailed report on https://cybercrime.gov.in/ and save screenshots.",
    ],
  },
  hi: {
    copyBtn: "1930 कॉपी करें",
    copiedBtn: "1930 कॉपी हो गया!",
    checklistToggle: "पैसे कटने पर तुरंत क्या करें",
    steps: [
      "1. अपनी UPI / खाता फ्रीज़ कराने के लिए तुरंत बैंक की आधिकारिक हेल्पलाइन पर कॉल करें।",
      "2. ट्रांज़ैक्शन ID (UTR), समय और राशि के साथ 1930 पर कॉल करें।",
      "3. https://cybercrime.gov.in/ पर रिपोर्ट दर्ज करें और स्क्रीनशॉट सुरक्षित रखें।",
    ],
  },
  mr: {
    copyBtn: "1930 कॉपी करा",
    copiedBtn: "1930 कॉपी झाले!",
    checklistToggle: "पैसे गेल्यास तात्काळ काय करावे",
    steps: [
      "1. UPI / खाते फ्रीझ करण्यासाठी तात्काळ बँकेच्या अधिकृत हेल्पलाइनवर कॉल करा.",
      "2. व्यवहार क्रमांक (UTR), वेळ आणि रकमेसह 1930 वर कॉल करा.",
      "3. https://cybercrime.gov.in/ वर तक्रार नोंदवा आणि स्क्रीनशॉट जतन करा.",
    ],
  },
};

export function EmergencyHelp({ copy, language }: EmergencyHelpProps) {
  const [copied, setCopied] = useState(false);
  const [showSteps, setShowSteps] = useState(false);
  const guide = ACTION_GUIDE[language];

  async function handleCopy1930() {
    try {
      await navigator.clipboard.writeText("1930");
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored if clipboard permission unavailable
    }
  }

  return (
    <section className="border-t border-[#E2D5C5] py-12 sm:py-16">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="stitch-card rounded-2xl border-[#BA1A1A]/40 p-6 sm:p-8">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold tracking-tight text-[#1E1B15] sm:text-3xl">
              {copy.title}
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#4A463F] sm:text-base">
              {copy.subtitle}
            </p>
          </div>

          <div className="mt-7 grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col justify-between rounded-xl border border-[#BA1A1A] bg-[#FFDAD6] p-5">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-[#410002]">
                  {copy.helplineLabel}
                </span>
                <p className="mt-2 font-mono text-3xl font-bold text-[#410002]">
                  {copy.helplineValue}
                </p>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-[#410002]/90">
                {copy.helplineNote}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <a
                  href="tel:1930"
                  className="rounded-lg bg-[#BA1A1A] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#3B0A0E]"
                >
                  {copy.helplineValue}
                </a>
                <button
                  type="button"
                  onClick={handleCopy1930}
                  className="rounded-lg border border-[#410002]/30 bg-[#FFFDF9] px-3.5 py-1.5 text-xs font-semibold text-[#410002] transition-colors hover:bg-[#F2E6D8]"
                >
                  {copied ? guide.copiedBtn : guide.copyBtn}
                </button>
              </div>
            </div>

            <a
              href="https://cybercrime.gov.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col justify-between rounded-xl border border-[#E2D5C5] bg-[#F2E6D8] p-5 transition-colors hover:border-[#BA1A1A] hover:bg-[#EFE0CD] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#BA1A1A]"
            >
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-[#9A3412]">
                  {copy.portalLabel}
                </span>
                <p className="mt-2 inline-flex items-center gap-2 text-xl font-bold text-[#1E1B15] group-hover:text-[#BA1A1A] sm:text-2xl">
                  {copy.portalValue}
                  <svg
                    aria-hidden="true"
                    className="h-4 w-4"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                    <polyline points="15 3 21 3 21 9" />
                    <line x1="10" y1="14" x2="21" y2="3" />
                  </svg>
                </p>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-[#4A463F]">
                {copy.portalNote}
              </p>
            </a>
          </div>

          {/* Expandable 3-step emergency action checklist */}
          <div className="mt-5">
            <button
              type="button"
              onClick={() => setShowSteps((s) => !s)}
              aria-expanded={showSteps}
              className="text-xs font-semibold text-[#BA1A1A] underline underline-offset-4 hover:text-[#3B0A0E]"
            >
              {guide.checklistToggle} {showSteps ? "▲" : "▼"}
            </button>
            {showSteps && (
              <ul className="animate-surface-enter mt-3 space-y-2 rounded-xl border border-[#E2D5C5] bg-[#F2E6D8] p-4 text-xs leading-relaxed text-[#1E1B15] sm:text-sm">
                {guide.steps.map((st) => (
                  <li key={st}>{st}</li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
