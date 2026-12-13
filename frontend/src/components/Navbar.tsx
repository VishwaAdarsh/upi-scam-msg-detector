import { useState } from "react";
import { LANGUAGE_OPTIONS, type Language, type TranslationContent } from "../i18n/translations";

interface NavbarProps {
  language: Language;
  onLanguageChange: (lang: Language) => void;
  copy: TranslationContent["nav"];
}

export function Navbar({ language, onLanguageChange, copy }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { href: "#home", label: copy.home },
    { href: "#how-it-works", label: copy.howItWorks },
    { href: "#safety-tips", label: copy.safetyTips },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-[#E2D5C5] bg-[#F8F0E6]/90 backdrop-blur-md">
      <nav
        aria-label="Primary navigation"
        className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6"
      >
        <a
          href="#home"
          className="flex items-center gap-2.5 rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#BA1A1A]"
        >
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#BA1A1A] bg-[#FFDAD6] text-[#BA1A1A]">
            <svg
              aria-hidden="true"
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d="M12 2 4 5v6.09c0 5.05 3.41 9.76 8 10.91 4.59-1.15 8-5.86 8-10.91V5l-8-3Zm-1.06 13.54-3.18-3.18 1.41-1.41 1.77 1.77 4.24-4.24 1.41 1.41-5.65 5.65Z" />
            </svg>
          </span>
          <span className="text-base font-semibold tracking-tight text-[#1E1B15]">
            {copy.brand}
          </span>
        </a>

        {/* Desktop links & segmented language switcher */}
        <div className="hidden items-center gap-6 md:flex">
          <ul className="flex items-center gap-6 text-sm font-semibold">
            {navLinks.map((link, idx) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  className={`rounded-md px-1 py-1 transition-colors duration-120 focus-visible:outline-2 focus-visible:outline-[#BA1A1A] ${
                    idx === 0
                      ? "text-[#1E1B15] hover:text-[#BA1A1A]"
                      : "text-[#4A463F] hover:text-[#1E1B15]"
                  }`}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>

          <div
            role="group"
            aria-label={copy.languageLabel}
            className="inline-flex items-center rounded-full border border-[#E2D5C5] bg-[#FFFDF9] p-1"
          >
            {LANGUAGE_OPTIONS.map((opt) => {
              const active = language === opt.code;
              return (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => onLanguageChange(opt.code)}
                  aria-pressed={active}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors duration-120 focus-visible:outline-2 focus-visible:outline-[#BA1A1A] ${
                    active
                      ? "bg-[#BA1A1A] text-white"
                      : "text-[#4A463F] hover:text-[#1E1B15]"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Mobile controls */}
        <div className="flex items-center gap-2 md:hidden">
          <label htmlFor="mobile-lang-select" className="sr-only">
            {copy.languageLabel}
          </label>
          <select
            id="mobile-lang-select"
            value={language}
            onChange={(e) => onLanguageChange(e.target.value as Language)}
            className="rounded-full border border-[#E2D5C5] bg-[#FFFDF9] px-3 py-1.5 text-xs font-semibold text-[#1E1B15] focus-visible:outline-2 focus-visible:outline-[#BA1A1A]"
          >
            {LANGUAGE_OPTIONS.map((opt) => (
              <option key={opt.code} value={opt.code}>
                {opt.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-menu"
            aria-label="Toggle navigation menu"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#E2D5C5] bg-[#FFFDF9] text-[#1E1B15] hover:bg-[#F2E6D8] focus-visible:outline-2 focus-visible:outline-[#BA1A1A]"
          >
            <svg
              aria-hidden="true"
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              {mobileMenuOpen ? (
                <path d="M18 6 6 18M6 6l12 12" />
              ) : (
                <path d="M4 7h16M4 12h16M4 17h16" />
              )}
            </svg>
          </button>
        </div>
      </nav>

      {mobileMenuOpen && (
        <div
          id="mobile-nav-menu"
          className="animate-surface-enter border-t border-[#E2D5C5] bg-[#FFFDF9] px-4 py-3 md:hidden"
        >
          <ul className="flex flex-col gap-1.5 text-sm font-semibold text-[#1E1B15]">
            {navLinks.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block rounded-lg px-3 py-2 transition-colors hover:bg-[#F2E6D8] hover:text-[#BA1A1A]"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </header>
  );
}
