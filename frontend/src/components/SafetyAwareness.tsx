import { useState } from "react";
import type { Language, TranslationContent } from "../i18n/translations";

interface SafetyAwarenessProps {
  copy: TranslationContent["safety"];
  language: Language;
}

const QUIZ_COPY: Record<
  Language,
  {
    progressLabel: string;
    quizTitle: string;
    quizPrompt: string;
    optWrong: string;
    optRight: string;
    feedbackWrong: string;
    feedbackRight: string;
  }
> = {
  en: {
    progressLabel: "Safety Habits Confirmed",
    quizTitle: "Quick Check: Spot the UPI Trap",
    quizPrompt:
      "A buyer says: 'I sent you a ₹2,000 collect request. Enter your UPI PIN to receive the money.' What should you do?",
    optWrong: "Enter UPI PIN to receive ₹2,000",
    optRight: "Decline — UPI PIN is only for sending money",
    feedbackWrong:
      "Trap! Entering your UPI PIN on a collect request actually sends ₹2,000 OUT of your account.",
    feedbackRight:
      "Correct! You never need to enter a UPI PIN or approve a collect request to receive money.",
  },
  hi: {
    progressLabel: "सुरक्षा नियम जांचे गए",
    quizTitle: "त्वरित जांच: UPI जाल पहचानें",
    quizPrompt:
      "एक खरीदार कहता है: 'मैंने आपको ₹2,000 की कलेक्ट रिक्वेस्ट भेजी है। पैसे पाने के लिए अपना UPI PIN डालें।' आप क्या करेंगे?",
    optWrong: "₹2,000 पाने के लिए UPI PIN डालें",
    optRight: "मना करें — UPI PIN केवल पैसे भेजने के लिए होता है",
    feedbackWrong:
      "सावधान! कलेक्ट रिक्वेस्ट पर UPI PIN डालने से आपके खाते से ₹2,000 कट जाएंगे।",
    feedbackRight:
      "बिल्कुल सही! पैसे प्राप्त करने के लिए कभी भी UPI PIN नहीं डालना पड़ता।",
  },
  mr: {
    progressLabel: "सुरक्षा सवयी तपासल्या",
    quizTitle: "त्वरित तपासणी: UPI सापळा ओळखा",
    quizPrompt:
      "एक खरेदीदार म्हणतो: 'मी तुम्हाला ₹२,००० ची कलेक्ट रिक्वेस्ट पाठवली आहे. पैसे मिळवण्यासाठी तुमचा UPI PIN टाका.' तुम्ही काय कराल?",
    optWrong: "₹२,००० मिळवण्यासाठी UPI PIN टाका",
    optRight: "नाकारा — UPI PIN फक्त पैसे पाठवण्यासाठी असतो",
    feedbackWrong:
      "सावधान! कलेक्ट रिक्वेस्टवर UPI PIN टाकल्यास तुमच्या खात्यातून ₹२,००० वजा होतील.",
    feedbackRight:
      "अगदी बरोबर! पैसे मिळवण्यासाठी कधीही UPI PIN टाकावा लागत नाही.",
  },
};

export function SafetyAwareness({ copy, language }: SafetyAwarenessProps) {
  const [checkedTips, setCheckedTips] = useState<number[]>([]);
  const [quizAnswer, setQuizAnswer] = useState<"right" | "wrong" | null>(null);

  const q = QUIZ_COPY[language];

  function toggleTip(idx: number) {
    setCheckedTips((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  }

  const progressPct = Math.round((checkedTips.length / copy.tips.length) * 100);

  return (
    <section
      id="safety-tips"
      className="border-t border-[#E2D5C5] py-12 sm:py-16"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-2xl font-bold tracking-tight text-[#1E1B15] sm:text-3xl">
            {copy.title}
          </h2>
          <p className="mt-2 text-sm text-[#4A463F] sm:text-base">
            {copy.subtitle}
          </p>

          {/* Interactive Progress Bar */}
          <div className="mt-5 mx-auto max-w-sm">
            <div className="flex justify-between text-xs font-semibold text-[#4A463F]">
              <span>{q.progressLabel}</span>
              <span className="tabular-nums text-[#065F46]">
                {checkedTips.length} / {copy.tips.length}
              </span>
            </div>
            <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#E2D5C5]">
              <div
                className="h-full rounded-full bg-[#065F46] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2">
          {copy.tips.map((tip, idx) => {
            const checked = checkedTips.includes(idx);
            return (
              <button
                key={idx}
                type="button"
                onClick={() => toggleTip(idx)}
                aria-pressed={checked}
                className={`stitch-card flex items-start gap-4 rounded-2xl p-5 text-left transition-all duration-150 focus-visible:outline-2 focus-visible:outline-[#065F46] ${
                  checked
                    ? "border-[#065F46] bg-[#D1FAE5]/35"
                    : "hover:border-[#065F46]/60"
                }`}
              >
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition-colors ${
                    checked
                      ? "border-[#065F46] bg-[#065F46] text-white"
                      : "border-[#065F46] bg-[#D1FAE5] text-[#064E3B]"
                  }`}
                >
                  <svg
                    aria-hidden="true"
                    className="h-5 w-5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </span>
                <div>
                  <h3 className="text-base font-semibold text-[#1E1B15]">
                    {tip.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#4A463F]">
                    {tip.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Interactive Spot-the-Trap Mini Quiz */}
        <div className="stitch-card mx-auto mt-8 max-w-3xl rounded-2xl p-5 sm:p-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#BA1A1A]">
            {q.quizTitle}
          </p>
          <p className="mt-2 text-sm font-medium text-[#1E1B15] sm:text-base">
            {q.quizPrompt}
          </p>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setQuizAnswer("wrong")}
              className={`rounded-xl border px-4 py-3 text-left text-xs font-semibold transition-colors sm:text-sm ${
                quizAnswer === "wrong"
                  ? "border-[#BA1A1A] bg-[#FFDAD6] text-[#410002]"
                  : "border-[#E2D5C5] bg-[#F2E6D8] text-[#1E1B15] hover:border-[#BA1A1A]"
              }`}
            >
              {q.optWrong}
            </button>
            <button
              type="button"
              onClick={() => setQuizAnswer("right")}
              className={`rounded-xl border px-4 py-3 text-left text-xs font-semibold transition-colors sm:text-sm ${
                quizAnswer === "right"
                  ? "border-[#065F46] bg-[#D1FAE5] text-[#064E3B]"
                  : "border-[#E2D5C5] bg-[#F2E6D8] text-[#1E1B15] hover:border-[#065F46]"
              }`}
            >
              {q.optRight}
            </button>
          </div>

          {quizAnswer && (
            <div
              role="status"
              className={`animate-surface-enter mt-4 rounded-xl border px-4 py-3 text-xs font-medium sm:text-sm ${
                quizAnswer === "right"
                  ? "border-[#065F46] bg-[#D1FAE5] text-[#064E3B]"
                  : "border-[#BA1A1A] bg-[#FFDAD6] text-[#410002]"
              }`}
            >
              {quizAnswer === "right" ? q.feedbackRight : q.feedbackWrong}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
