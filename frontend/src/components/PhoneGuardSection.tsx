import { useState, type FormEvent } from "react";

type Language = "en" | "hi" | "mr";

interface PhoneGuardSectionProps {
  language: Language;
}

interface CopyBlock {
  badge: string;
  title: string;
  subtitle: string;
  howTitle: string;
  method1Title: string;
  method1Desc: string;
  method2Title: string;
  method2Desc: string;
  securityTitle: string;
  securityPoints: string[];
  phoneLabel: string;
  phonePlaceholder: string;
  consentLabel: string;
  sendOtpBtn: string;
  sendingOtpBtn: string;
  otpLabel: string;
  otpPlaceholder: string;
  verifyBtn: string;
  verifyingBtn: string;
  changeNumberBtn: string;
  devPreviewNotice: string;
  smsSentNotice: string;
  connectedTitle: string;
  connectedSubtitle: string;
  maskedLabel: string;
  nextStepNote: string;
  disconnectBtn: string;
  disconnectingBtn: string;
  disconnectedNotice: string;
}

const COPY: Record<Language, CopyBlock> = {
  en: {
    badge: "OTP-VERIFIED PHONE GUARD",
    title: "Connect Your Mobile Number Safely",
    subtitle:
      "Browsers cannot silently read your carrier SMS. Verify your Indian mobile number with an OTP to link your WhatsApp Scam Shield or Android Auto-Monitor without exposing your raw number.",
    howTitle: "How Mobile Detection Works",
    method1Title: "1. WhatsApp Forward Shield (Android & iOS)",
    method1Desc:
      "Verify your +91 number once, then forward any suspicious SMS or payment alert to our WhatsApp Bot for instant risk verdicts.",
    method2Title: "2. Android Auto-Monitor App (Automatic)",
    method2Desc:
      "Our Android companion app uses smart notification protection to scan incoming SMS & WhatsApp alerts automatically and raise an instant warning.",
    securityTitle: "Strict Privacy & Security",
    securityPoints: [
      "OTP ownership check blocks anyone from registering your number",
      "Your mobile number is encrypted in memory—never stored or logged in plain text",
      "Protected against spam (max 3 OTPs / 10 min) with 5-attempt lockout",
      "One-tap disconnect immediately revokes your active protection session",
    ],
    phoneLabel: "Indian Mobile Number (+91)",
    phonePlaceholder: "9876543210",
    consentLabel:
      "I confirm this is my mobile number and consent to OTP verification for UPI Scam Shield alerts.",
    sendOtpBtn: "Send Verification OTP",
    sendingOtpBtn: "Sending OTP...",
    otpLabel: "Enter 6-Digit OTP",
    otpPlaceholder: "123456",
    verifyBtn: "Verify & Connect Number",
    verifyingBtn: "Verifying...",
    changeNumberBtn: "Change number",
    devPreviewNotice:
      "Local Dev Preview (no SMS gateway configured): Use verification code",
    smsSentNotice: "OTP sent via SMS to",
    connectedTitle: "Mobile Number Protected",
    connectedSubtitle:
      "Your number is verified with an encrypted session token. Your digits stay masked and are never logged.",
    maskedLabel: "Verified Number",
    nextStepNote:
      "Forward suspicious payment SMS to the UPI Scam Shield WhatsApp Bot or open the Android companion app for automatic background alerts.",
    disconnectBtn: "Disconnect Number",
    disconnectingBtn: "Disconnecting...",
    disconnectedNotice: "Your mobile number was disconnected and guard token revoked.",
  },
  hi: {
    badge: "OTP-सत्यापित फ़ोन गार्ड",
    title: "अपना मोबाइल नंबर सुरक्षित रूप से जोड़ें",
    subtitle:
      "वेब ब्राउज़र आपके SMS अपने आप नहीं पढ़ सकते। अपना +91 नंबर OTP से सत्यापित करें ताकि WhatsApp स्कैम शील्ड या Android ऑटो-मॉनिटर सुरक्षित रूप से जुड़ सके।",
    howTitle: "मोबाइल पर स्कैम पहचान कैसे काम करती है",
    method1Title: "1. WhatsApp फ़ॉरवर्ड शील्ड (Android और iOS)",
    method1Desc:
      "एक बार +91 नंबर सत्यापित करें, फिर कोई भी संदिग्ध SMS हमारे WhatsApp बॉट को फ़ॉरवर्ड करें और तुरंत जोखिम रिपोर्ट पाएं।",
    method2Title: "2. Android ऑटो-मॉनिटर ऐप (स्वचालित)",
    method2Desc:
      "हमारा Android ऐप स्मार्ट नोटिफिकेशन सुरक्षा से आने वाले SMS और WhatsApp संदेशों को अपने आप जांचकर तुरंत चेतावनी देता है।",
    securityTitle: "कड़ी गोपनीयता और सुरक्षा",
    securityPoints: [
      "OTP सत्यापन किसी और को आपका नंबर जोड़ने से रोकता है",
      "आपका मोबाइल नंबर एन्क्रिप्टेड रहता है—कभी सादे टेक्स्ट में सेव या लॉग नहीं होता",
      "स्पैम से सुरक्षा (10 मिनट में अधिकतम 3 OTP) और 5 गलत प्रयासों पर लॉकआउट",
      "एक क्लिक में डिस्कनेक्ट करें और सुरक्षा सत्र तुरंत रद्द करें",
    ],
    phoneLabel: "भारतीय मोबाइल नंबर (+91)",
    phonePlaceholder: "9876543210",
    consentLabel:
      "मैं पुष्टि करता/करती हूँ कि यह मेरा नंबर है और UPI Scam Shield अलर्ट के लिए OTP सत्यापन की अनुमति देता/देती हूँ।",
    sendOtpBtn: "सत्यापन OTP भेजें",
    sendingOtpBtn: "OTP भेजा जा रहा है...",
    otpLabel: "6-अंकीय OTP दर्ज करें",
    otpPlaceholder: "123456",
    verifyBtn: "सत्यापित करें और जोड़ें",
    verifyingBtn: "सत्यापित हो रहा है...",
    changeNumberBtn: "नंबर बदलें",
    devPreviewNotice:
      "लोकल डेव प्रीव्यू (SMS गेटवे सेट नहीं है): सत्यापन कोड उपयोग करें",
    smsSentNotice: "इस नंबर पर SMS OTP भेजा गया:",
    connectedTitle: "मोबाइल नंबर सुरक्षित रूप से जुड़ा",
    connectedSubtitle:
      "आपका नंबर एन्क्रिप्टेड सुरक्षा सत्र से सत्यापित है। आपका पूरा नंबर छिपा रहता है और लॉग नहीं होता।",
    maskedLabel: "सत्यापित नंबर",
    nextStepNote:
      "संदिग्ध संदेश UPI Scam Shield WhatsApp बॉट पर भेजें या स्वचालित अलर्ट के लिए Android ऐप उपयोग करें।",
    disconnectBtn: "नंबर डिस्कनेक्ट करें",
    disconnectingBtn: "डिस्कनेक्ट हो रहा है...",
    disconnectedNotice: "आपका मोबाइल नंबर डिस्कनेक्ट कर दिया गया और टोकन रद्द हो गया।",
  },
  mr: {
    badge: "OTP-पडताळणी केलेले फोन गार्ड",
    title: "तुमचा मोबाइल नंबर सुरक्षितपणे जोडा",
    subtitle:
      "ब्राउझर तुमचे SMS आपोआप वाचू शकत नाहीत. WhatsApp स्कॅम शील्ड किंवा Android ऑटो-मॉनिटर सुरक्षितपणे जोडण्यासाठी तुमचा +91 नंबर OTP ने पडताळा.",
    howTitle: "मोबाइलवर स्कॅम ओळख कशी काम करते",
    method1Title: "1. WhatsApp फॉरवर्ड शील्ड (Android आणि iOS)",
    method1Desc:
      "एकदा +91 नंबर पडताळा आणि कोणताही संशयास्पद SMS आमच्या WhatsApp बॉटकडे फॉरवर्ड करून त्वरित धोका रिपोर्ट मिळवा.",
    method2Title: "2. Android ऑटो-मॉनिटर अ‍ॅप (स्वयंचलित)",
    method2Desc:
      "आमचे Android अ‍ॅप स्मार्ट नोटिफिकेशन संरक्षणाद्वारे येणारे SMS व WhatsApp अलर्ट आपोआप तपासून तात्काळ सावध करते.",
    securityTitle: "कडक गोपनीयता आणि सुरक्षा",
    securityPoints: [
      "OTP पडताळणीमुळे इतर कोणीही तुमचा नंबर जोडू शकत नाही",
      "तुमचा मोबाइल नंबर एन्क्रिप्टेड राहतो—कधीही साध्या मजकुरात जतन किंवा लॉग होत नाही",
      "स्पॅमपासून संरक्षण (10 मिनिटांत कमाल 3 OTP) आणि 5 चुकीच्या प्रयत्नांनंतर लॉकआउट",
      "एका क्लिकवर डिस्कनेक्ट करा आणि सुरक्षा सत्र तात्काळ रद्द करा",
    ],
    phoneLabel: "भारतीय मोबाइल नंबर (+91)",
    phonePlaceholder: "9876543210",
    consentLabel:
      "हा माझा मोबाइल नंबर आहे आणि मी UPI Scam Shield अलर्टसाठी OTP पडताळणीला संमती देतो/देते.",
    sendOtpBtn: "पडताळणी OTP पाठवा",
    sendingOtpBtn: "OTP पाठवत आहे...",
    otpLabel: "6-अंकी OTP टाका",
    otpPlaceholder: "123456",
    verifyBtn: "पडताळा आणि जोडा",
    verifyingBtn: "पडताळणी सुरू आहे...",
    changeNumberBtn: "नंबर बदला",
    devPreviewNotice:
      "लोकल डेव्ह प्रिव्ह्यू (SMS गेटवे सेट नाही): पडताळणी कोड वापरा",
    smsSentNotice: "या नंबरवर SMS OTP पाठवला:",
    connectedTitle: "मोबाइल नंबर सुरक्षितपणे जोडला",
    connectedSubtitle:
      "तुमचा नंबर एन्क्रिप्टेड सुरक्षा सत्रासह पडताळलेला आहे. तुमचे अंक लपवलेले राहतात आणि कधीही लॉग होत नाहीत.",
    maskedLabel: "पडताळलेला नंबर",
    nextStepNote:
      "संशयास्पद संदेश UPI Scam Shield WhatsApp बॉटवर पाठवा किंवा स्वयंचलित अलर्टसाठी Android अ‍ॅप वापरा.",
    disconnectBtn: "नंबर डिस्कनेक्ट करा",
    disconnectingBtn: "डिस्कनेक्ट होत आहे...",
    disconnectedNotice: "तुमचा मोबाइल नंबर डिस्कनेक्ट झाला आणि टोकन रद्द केले.",
  },
};

export default function PhoneGuardSection({ language }: PhoneGuardSectionProps) {
  const t = COPY[language];

  const [phone, setPhone] = useState("");
  const [consent, setConsent] = useState(false);
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState<"idle" | "otp_sent" | "connected">("idle");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [maskedPhone, setMaskedPhone] = useState<string | null>(null);
  const [devPreviewOtp, setDevPreviewOtp] = useState<string | null>(null);
  const [guardToken, setGuardToken] = useState<string | null>(null);

  async function handleRequestOtp(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setDevPreviewOtp(null);
    setLoading(true);

    try {
      const res = await fetch("/api/phone-guard", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "request_otp",
          phone,
          consent,
          language,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to send OTP.");
        return;
      }

      setMaskedPhone(data.maskedPhone);
      if (data.deliveryMode === "dev_local_preview" && data.devPreviewOtp) {
        setDevPreviewOtp(data.devPreviewOtp);
      } else {
        setNotice(`${t.smsSentNotice} ${data.maskedPhone}`);
      }
      setStep("otp_sent");
    } catch {
      setError("Network error while requesting OTP. Please try again in a moment.");
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyOtp(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setLoading(true);

    try {
      const res = await fetch("/api/phone-guard", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "verify_otp",
          phone,
          otp,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid OTP.");
        return;
      }

      setMaskedPhone(data.maskedPhone);
      setGuardToken(data.guardToken);
      setDevPreviewOtp(null);
      setOtp("");
      setStep("connected");
    } catch {
      setError("Network error while verifying OTP.");
    } finally {
      setLoading(false);
    }
  }

  async function handleDisconnect() {
    if (!guardToken) return;
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/phone-guard", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${guardToken}`,
        },
        body: JSON.stringify({ guardToken }),
      });
      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "Unable to disconnect.");
        return;
      }

      setGuardToken(null);
      setMaskedPhone(null);
      setPhone("");
      setConsent(false);
      setStep("idle");
      setNotice(t.disconnectedNotice);
    } catch {
      setError("Network error while disconnecting.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section
      id="phone-guard"
      aria-labelledby="phone-guard-heading"
      className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8"
    >
      <div className="stitch-card animate-surface-enter p-6 sm:p-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#BA1A1A]/20 bg-[#BA1A1A]/10 px-3 py-1 text-xs font-semibold tracking-wider text-[#BA1A1A]">
            <span className="h-2 w-2 rounded-full bg-[#BA1A1A]" />
            {t.badge}
          </span>
          <span className="text-xs font-medium text-[#4A463F]">
            OTP Verified • Encrypted • Private
          </span>
        </div>

        <h2
          id="phone-guard-heading"
          className="text-2xl font-bold tracking-tight text-[#1E1B15] sm:text-3xl"
        >
          {t.title}
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#4A463F] sm:text-base">
          {t.subtitle}
        </p>

        <div className="mt-8 grid gap-6 lg:grid-cols-12">
          {/* Left column: Architecture + Security guarantees */}
          <div className="space-y-4 lg:col-span-6">
            <div className="stitch-card-warm p-5">
              <h3 className="text-sm font-semibold uppercase tracking-wide text-[#3B0A0E]">
                {t.howTitle}
              </h3>
              <div className="mt-3 space-y-3 text-sm text-[#4A463F]">
                <div>
                  <p className="font-semibold text-[#1E1B15]">{t.method1Title}</p>
                  <p className="mt-0.5 leading-relaxed">{t.method1Desc}</p>
                </div>
                <div className="border-t border-[#E2D5C5] pt-3">
                  <p className="font-semibold text-[#1E1B15]">{t.method2Title}</p>
                  <p className="mt-0.5 leading-relaxed">{t.method2Desc}</p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-[#E2D5C5] bg-[#FFFDF9] p-5">
              <h3 className="text-sm font-semibold uppercase tracking-wide text-[#065F46]">
                {t.securityTitle}
              </h3>
              <ul className="mt-3 space-y-2 text-xs text-[#4A463F] sm:text-sm">
                {t.securityPoints.map((point) => (
                  <li key={point} className="flex items-start gap-2">
                    <span
                      aria-hidden="true"
                      className="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#065F46]/10 text-[10px] font-bold text-[#065F46]"
                    >
                      ✓
                    </span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right column: Interactive OTP Verification Card */}
          <div className="lg:col-span-6">
            <div className="rounded-2xl border border-[#E2D5C5] bg-[#FFFDF9] p-5 shadow-sm sm:p-6">
              {error && (
                <div
                  role="alert"
                  className="mb-4 rounded-xl border border-[#BA1A1A]/30 bg-[#BA1A1A]/10 px-4 py-3 text-sm font-medium text-[#BA1A1A]"
                >
                  {error}
                </div>
              )}

              {notice && (
                <div
                  role="status"
                  className="mb-4 rounded-xl border border-[#065F46]/30 bg-[#065F46]/10 px-4 py-3 text-sm font-medium text-[#065F46]"
                >
                  {notice}
                </div>
              )}

              {step === "idle" && (
                <form onSubmit={handleRequestOtp} className="space-y-4">
                  <div>
                    <label
                      htmlFor="phone-guard-input"
                      className="block text-sm font-semibold text-[#1E1B15]"
                    >
                      {t.phoneLabel}
                    </label>
                    <div className="mt-1.5 flex items-center overflow-hidden rounded-xl border border-[#E2D5C5] bg-[#F8F0E6] focus-within:border-[#BA1A1A] focus-within:ring-2 focus-within:ring-[#BA1A1A]/20">
                      <span className="border-r border-[#E2D5C5] px-3 py-2.5 text-sm font-semibold text-[#3B0A0E]">
                        +91
                      </span>
                      <input
                        id="phone-guard-input"
                        type="tel"
                        inputMode="numeric"
                        autoComplete="tel-national"
                        maxLength={14}
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder={t.phonePlaceholder}
                        required
                        className="w-full bg-transparent px-3 py-2.5 text-sm text-[#1E1B15] placeholder:text-[#4A463F]/60 focus:outline-none"
                      />
                    </div>
                  </div>

                  <label className="flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-[#4A463F]">
                    <input
                      type="checkbox"
                      checked={consent}
                      onChange={(e) => setConsent(e.target.checked)}
                      className="mt-0.5 h-4 w-4 rounded border-[#E2D5C5] accent-[#BA1A1A]"
                    />
                    <span>{t.consentLabel}</span>
                  </label>

                  <button
                    type="submit"
                    disabled={loading || !phone.trim() || !consent}
                    className="interactive-press w-full rounded-xl bg-[#BA1A1A] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#991515] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {loading ? t.sendingOtpBtn : t.sendOtpBtn}
                  </button>
                </form>
              )}

              {step === "otp_sent" && (
                <form onSubmit={handleVerifyOtp} className="space-y-4">
                  {devPreviewOtp && (
                    <div
                      role="status"
                      className="rounded-xl border border-[#92400E]/30 bg-[#92400E]/10 px-4 py-3 text-xs text-[#92400E] sm:text-sm"
                    >
                      {t.devPreviewNotice}:{" "}
                      <strong className="font-mono text-base tracking-widest">
                        {devPreviewOtp}
                      </strong>
                    </div>
                  )}

                  <div>
                    <div className="flex items-center justify-between">
                      <label
                        htmlFor="phone-guard-otp"
                        className="block text-sm font-semibold text-[#1E1B15]"
                      >
                        {t.otpLabel}
                      </label>
                      {maskedPhone && (
                        <span className="font-mono text-xs text-[#4A463F]">
                          {maskedPhone}
                        </span>
                      )}
                    </div>
                    <input
                      id="phone-guard-otp"
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={otp}
                      onChange={(e) => setOtp(e.target.value.replace(/[^\d]/g, ""))}
                      placeholder={t.otpPlaceholder}
                      required
                      className="mt-1.5 w-full rounded-xl border border-[#E2D5C5] bg-[#F8F0E6] px-4 py-2.5 font-mono text-base tracking-[0.25em] text-[#1E1B15] placeholder:text-[#4A463F]/60 focus:border-[#BA1A1A] focus:outline-none focus:ring-2 focus:ring-[#BA1A1A]/20"
                    />
                  </div>

                  <div className="flex flex-wrap gap-3">
                    <button
                      type="submit"
                      disabled={loading || otp.length !== 6}
                      className="interactive-press flex-1 rounded-xl bg-[#BA1A1A] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#991515] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {loading ? t.verifyingBtn : t.verifyBtn}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setStep("idle");
                        setOtp("");
                        setError(null);
                        setDevPreviewOtp(null);
                      }}
                      className="rounded-xl border border-[#E2D5C5] bg-[#F8F0E6] px-4 py-3 text-sm font-medium text-[#1E1B15] transition hover:bg-[#F2E6D8]"
                    >
                      {t.changeNumberBtn}
                    </button>
                  </div>
                </form>
              )}

              {step === "connected" && (
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3 rounded-xl border border-[#065F46]/30 bg-[#065F46]/10 p-4">
                    <div>
                      <p className="text-sm font-bold text-[#065F46]">
                        ✓ {t.connectedTitle}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-[#1E1B15]/80">
                        {t.connectedSubtitle}
                      </p>
                    </div>
                  </div>

                  <div className="rounded-xl border border-[#E2D5C5] bg-[#F8F0E6] p-4">
                    <p className="text-xs font-medium uppercase tracking-wider text-[#4A463F]">
                      {t.maskedLabel}
                    </p>
                    <p className="mt-1 font-mono text-lg font-bold text-[#1E1B15]">
                      {maskedPhone}
                    </p>
                  </div>

                  <p className="text-xs leading-relaxed text-[#4A463F]">
                    {t.nextStepNote}
                  </p>

                  <button
                    type="button"
                    onClick={handleDisconnect}
                    disabled={loading}
                    className="interactive-press w-full rounded-xl border border-[#BA1A1A]/40 bg-white px-4 py-2.5 text-sm font-semibold text-[#BA1A1A] transition hover:bg-[#BA1A1A]/10 disabled:opacity-50"
                  >
                    {loading ? t.disconnectingBtn : t.disconnectBtn}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
