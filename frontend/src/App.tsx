import { useRef, useState } from "react";
import { TRANSLATIONS, type Language } from "./i18n/translations";
import { Navbar } from "./components/Navbar";
import { HeroSection } from "./components/HeroSection";
import { MessageChecker } from "./components/MessageChecker";
import { HowItWorks } from "./components/HowItWorks";
import { AnalysisInsightsChart } from "./components/AnalysisInsightsChart";
import { ScamCategories } from "./components/ScamCategories";
import { SafetyAwareness } from "./components/SafetyAwareness";
import PhoneGuardSection from "./components/PhoneGuardSection";
import { EmergencyHelp } from "./components/EmergencyHelp";
import { Footer } from "./components/Footer";

export function App() {
  const [language, setLanguage] = useState<Language>("en");
  const [externalCheck, setExternalCheck] = useState<{
    text: string;
    nonce: number;
  } | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const copy = TRANSLATIONS[language];

  function scrollToChecker(focusInput = true) {
    const checkerSection = document.getElementById("checker");
    if (checkerSection) {
      checkerSection.scrollIntoView({ behavior: "smooth" });
    }
    if (focusInput) {
      setTimeout(() => {
        textareaRef.current?.focus();
      }, 300);
    }
  }

  function handleTestMessage(sampleMessage: string) {
    setExternalCheck({ text: sampleMessage, nonce: Date.now() });
    scrollToChecker(false);
  }

  function handleHowItWorksStep(stepIndex: number) {
    if (stepIndex === 0) {
      scrollToChecker(true);
    } else if (stepIndex === 1) {
      const sample = copy.checker.samples[0]?.text;
      if (sample) handleTestMessage(sample);
    } else {
      const safetySection = document.getElementById("safety-tips");
      safetySection?.scrollIntoView({ behavior: "smooth" });
    }
  }

  return (
    <div lang={language} className="flex min-h-screen flex-col">
      <Navbar
        language={language}
        onLanguageChange={setLanguage}
        copy={copy.nav}
      />

      <main className="flex-1">
        <HeroSection
          copy={copy.hero}
          onCheckMessageClick={() => scrollToChecker(true)}
        />
        <MessageChecker
          copy={copy.checker}
          language={language}
          textareaRef={textareaRef}
          externalCheck={externalCheck}
        />
        <HowItWorks copy={copy.howItWorks} onStepClick={handleHowItWorksStep} />
        <AnalysisInsightsChart language={language} />
        <ScamCategories
          copy={copy.categories}
          language={language}
          onTestCategory={handleTestMessage}
        />
        <SafetyAwareness copy={copy.safety} language={language} />
        <PhoneGuardSection language={language} />
        <EmergencyHelp copy={copy.emergency} language={language} />
      </main>

      <Footer footerCopy={copy.footer} navCopy={copy.nav} />
    </div>
  );
}

export default App;
