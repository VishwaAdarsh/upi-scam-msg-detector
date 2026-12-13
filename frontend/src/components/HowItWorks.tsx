import type { TranslationContent } from "../i18n/translations";

interface HowItWorksProps {
  copy: TranslationContent["howItWorks"];
  onStepClick: (stepIndex: number) => void;
}

const STEP_ACTIONS = ["Try this step →", "Run live check →", "View safety tips →"];

export function HowItWorks({ copy, onStepClick }: HowItWorksProps) {
  return (
    <section
      id="how-it-works"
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
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {copy.steps.map((step, idx) => (
            <button
              key={step.stepNumber}
              type="button"
              onClick={() => onStepClick(idx)}
              className="stitch-card group flex flex-col justify-between rounded-2xl p-6 text-left transition-all duration-150 hover:-translate-y-0.5 hover:border-[#BA1A1A] hover:shadow-md focus-visible:outline-2 focus-visible:outline-[#BA1A1A]"
            >
              <div>
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#BA1A1A] bg-[#FFDAD6] font-mono text-sm font-bold text-[#410002]">
                  {step.stepNumber}
                </span>
                <h3 className="mt-4 text-lg font-semibold text-[#1E1B15] group-hover:text-[#BA1A1A]">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#4A463F]">
                  {step.description}
                </p>
              </div>

              <span className="mt-5 inline-flex items-center text-xs font-semibold text-[#BA1A1A]">
                {STEP_ACTIONS[idx] ?? "Explore →"}
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
