import { useState } from "react";
import type { Language, TranslationContent } from "../i18n/translations";

interface ScamCategoriesProps {
  copy: TranslationContent["categories"];
  language: Language;
  onTestCategory: (sampleMessage: string) => void;
}

const CATEGORY_TEST_MESSAGES: Record<Language, Record<string, string>> = {
  en: {
    collect_request:
      "Congratulations! Approve this Rs. 5,000 collect request and enter your UPI PIN to receive your cashback immediately.",
    fake_kyc:
      "Your UPI bank account will be blocked today. Update your KYC immediately at http://bit.ly/kyc-update-now",
    fake_support:
      "Your UPI payment failed. Call our bank customer care helpline immediately on 9876543210 and share your OTP for instant refund.",
    prize:
      "You won Rs. 25,000 in KBC lucky draw! Pay Rs. 99 processing fee to claim your prize reward today.",
    job_task:
      "Part-time job work from home: earn Rs. 3,000 daily by completing online tasks. Deposit Rs. 1,000 to unlock earnings.",
    bill_threat:
      "FINAL NOTICE: Your electricity connection will be disconnected tonight at 9 PM due to unpaid bill. Pay immediately at http://electricity-pay.xyz",
  },
  hi: {
    collect_request:
      "बधाई हो! अपना ₹5,000 कैशबैक पाने के लिए इस कलेक्ट रिक्वेस्ट को अप्रूव करें और अपना UPI PIN डालें।",
    fake_kyc:
      "अंतिम चेतावनी: आपका बैंक खाता आज बंद हो जाएगा। तुरंत KYC अपडेट करें http://bit.ly/bank-kyc",
    fake_support:
      "आपका UPI भुगतान असफल रहा। रिफंड पाने के लिए तुरंत कस्टमर केयर 9876543210 पर कॉल करें और OTP बताएं।",
    prize:
      "बधाई हो! आपने ₹25,000 का इनाम जीता है। इनाम पाने के लिए अभी ₹99 प्रोसेसिंग शुल्क जमा करें।",
    job_task:
      "घर बैठे रोज़ ₹3,000 कमाएं। ऑनलाइन टास्क अनलॉक करने के लिए ₹1,000 जमा करें।",
    bill_threat:
      "अंतिम चेतावनी: आज रात 9 बजे आपकी बिजली काट दी जाएगी। तुरंत भुगतान करें http://bit.ly/bijli-bill",
  },
  mr: {
    collect_request:
      "अभिनंदन! ₹५,००० कॅशबॅक मिळवण्यासाठी ही कलेक्ट रिक्वेस्ट मंजूर करा आणि तुमचा UPI PIN टाका.",
    fake_kyc:
      "तुमचे बँक खाते आज बंद होणार आहे. लगेच KYC अपडेट करा http://bit.ly/bank-kyc",
    fake_support:
      "तुमचे UPI पेमेंट अयशस्वी झाले आहे. रिफंडसाठी तात्काळ हेल्पलाइन 9876543210 वर कॉल करून OTP सांगा.",
    prize:
      "अभिनंदन! तुम्हाला ₹२५,००० लॉटरी लागली आहे. बक्षीस मिळवण्यासाठी आधी ₹९९ शुल्क भरा.",
    job_task:
      "घरबसल्या दररोज ₹३,००० कमवा. ऑनलाइन टास्क सुरू करण्यासाठी ₹१,००० जमा करा.",
    bill_threat:
      "आज रात्री ९ वाजता तुमचे वीज कनेक्शन तोडले जाईल. थकीत बिल भरण्यासाठी http://bit.ly/mseb-pay उघडा.",
  },
};

const TEST_BUTTON_LABEL: Record<Language, string> = {
  en: "Test This Pattern Live →",
  hi: "लाइव जांचें →",
  mr: "थेट तपासा →",
};

const FILTER_ALL_LABEL: Record<Language, string> = {
  en: "All 6 Patterns",
  hi: "सभी 6 प्रकार",
  mr: "सर्व ६ प्रकार",
};

export function ScamCategories({
  copy,
  language,
  onTestCategory,
}: ScamCategoriesProps) {
  const [selectedId, setSelectedId] = useState<string>("all");

  const visibleItems =
    selectedId === "all"
      ? copy.items
      : copy.items.filter((item) => item.id === selectedId);

  return (
    <section className="border-t border-[#E2D5C5] py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-2xl font-bold tracking-tight text-[#1E1B15] sm:text-3xl">
            {copy.title}
          </h2>
          <p className="mt-2 text-sm text-[#4A463F] sm:text-base">
            {copy.subtitle}
          </p>
        </div>

        {/* Interactive category filter pills */}
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedId("all")}
            aria-pressed={selectedId === "all"}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              selectedId === "all"
                ? "border-[#BA1A1A] bg-[#BA1A1A] text-white"
                : "border-[#E2D5C5] bg-[#FFFDF9] text-[#4A463F] hover:border-[#BA1A1A]"
            }`}
          >
            {FILTER_ALL_LABEL[language]}
          </button>
          {copy.items.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedId(item.id)}
              aria-pressed={selectedId === item.id}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                selectedId === item.id
                  ? "border-[#BA1A1A] bg-[#FFDAD6] text-[#410002]"
                  : "border-[#E2D5C5] bg-[#FFFDF9] text-[#4A463F] hover:border-[#BA1A1A]"
              }`}
            >
              {item.title}
            </button>
          ))}
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visibleItems.map((item) => {
            const sampleMsg =
              CATEGORY_TEST_MESSAGES[language][item.id] ?? item.example;
            return (
              <article
                key={item.id}
                className="stitch-card flex flex-col justify-between rounded-2xl p-5 transition-all duration-150 hover:-translate-y-0.5 hover:border-[#BA1A1A] hover:shadow-md"
              >
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[#BA1A1A] bg-[#FFDAD6] text-[#BA1A1A]">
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
                        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                        <line x1="12" y1="8" x2="12" y2="12" />
                        <line x1="12" y1="16" x2="12.01" y2="16" />
                      </svg>
                    </span>
                    <h3 className="text-base font-semibold text-[#1E1B15]">
                      {item.title}
                    </h3>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-[#4A463F]">
                    {item.description}
                  </p>
                </div>

                <div className="mt-4 space-y-3">
                  <p className="rounded-xl border border-[#E2D5C5] bg-[#F2E6D8] px-3 py-2 text-xs italic text-[#221A0F]">
                    {item.example}
                  </p>
                  <button
                    type="button"
                    onClick={() => onTestCategory(sampleMsg)}
                    className="w-full rounded-xl border border-[#BA1A1A] bg-[#FFDAD6]/60 px-3 py-2 text-xs font-semibold text-[#410002] transition-colors hover:bg-[#BA1A1A] hover:text-white focus-visible:outline-2 focus-visible:outline-[#BA1A1A]"
                  >
                    {TEST_BUTTON_LABEL[language]}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
