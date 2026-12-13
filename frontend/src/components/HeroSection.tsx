import type { TranslationContent } from "../i18n/translations";

interface HeroSectionProps {
  copy: TranslationContent["hero"];
  onCheckMessageClick: () => void;
}

export function HeroSection({ copy, onCheckMessageClick }: HeroSectionProps) {
  return (
    <section id="home" className="mx-auto max-w-6xl px-4 pt-6 sm:px-6 sm:pt-8">
      <div className="animate-surface-enter grid items-center gap-8 rounded-2xl border border-[#BA1A1A] bg-gradient-to-br from-[#3B0A0E] via-[#BA1A1A] to-[#DC2626] p-6 text-[#F8F0E6] sm:p-8 lg:grid-cols-12">
        <div className="flex flex-col gap-6 lg:col-span-7">
          <div className="flex flex-col gap-4">
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-[#F8F0E6]/30 bg-[#3B0A0E]/60 px-3 py-1 text-xs font-medium text-[#F8F0E6]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#FFDAD6]" />
              {copy.badge}
            </span>

            <h1 className="text-3xl font-bold tracking-tight text-[#F8F0E6] sm:text-5xl">
              {copy.heading}
            </h1>

            <p className="max-w-prose text-base leading-relaxed text-[#F8F0E6]/95">
              {copy.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onCheckMessageClick}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#F8F0E6] px-6 py-3 text-sm font-semibold text-[#3B0A0E] transition-colors duration-120 hover:bg-[#F2E6D8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F8F0E6]"
            >
              {copy.primaryCta}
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
                <path d="M5 12h14" />
                <path d="m12 5 7 7-7 7" />
              </svg>
            </button>

            <a
              href="#how-it-works"
              className="inline-flex items-center justify-center rounded-xl border border-[#F8F0E6]/40 bg-[#3B0A0E]/50 px-6 py-3 text-sm font-semibold text-[#F8F0E6] transition-colors duration-120 hover:bg-[#3B0A0E]/75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F8F0E6]"
            >
              {copy.secondaryCta}
            </a>
          </div>
        </div>

        {/* Live Inspection Pipeline Card */}
        <div className="text-[#1E1B15] lg:col-span-5">
          <article className="stitch-card flex flex-col gap-4 rounded-2xl p-6">
            <header className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span
                  className="animate-soft-dot inline-block h-2.5 w-2.5 rounded-full bg-[#065F46]"
                  aria-hidden="true"
                />
                <h2 className="text-base font-semibold text-[#1E1B15]">
                  {copy.visualTitle}
                </h2>
              </div>
              <span className="rounded-full border border-[#BA1A1A] bg-[#FFDAD6] px-2.5 py-0.5 text-xs font-medium text-[#410002]">
                Active
              </span>
            </header>

            <p className="text-xs text-[#4A463F]">{copy.visualSubtitle}</p>

            <div className="flex flex-col gap-2">
              {copy.visualItems.map((item, idx) => (
                <div
                  key={idx}
                  className="stitch-card-warm flex items-center justify-between gap-3 rounded-xl px-3.5 py-3"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#FFDAD6] text-xs font-bold text-[#BA1A1A]">
                      {idx + 1}
                    </span>
                    <span className="text-xs font-medium text-[#1E1B15] sm:text-sm">
                      {item}
                    </span>
                  </div>
                  <span className="shrink-0 text-xs font-semibold text-[#065F46]">
                    Ready
                  </span>
                </div>
              ))}
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
