import type { TranslationContent } from "../i18n/translations";

interface FooterProps {
  footerCopy: TranslationContent["footer"];
  navCopy: TranslationContent["nav"];
}

export function Footer({ footerCopy, navCopy }: FooterProps) {
  return (
    <footer className="mt-auto border-t border-[#E2D5C5] bg-[#F2E6D8] py-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid gap-8 md:grid-cols-12">
          <div className="md:col-span-8">
            <p className="text-base font-bold text-[#1E1B15]">
              {footerCopy.brand}
            </p>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#4A463F]">
              {footerCopy.purpose}
            </p>
            <p className="mt-4 max-w-2xl rounded-xl border border-[#E2D5C5] bg-[#FFFDF9] px-3.5 py-2.5 text-xs leading-relaxed text-[#4A463F]">
              {footerCopy.disclaimer}
            </p>
          </div>

          <div className="md:col-span-4 md:justify-self-end">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#4A463F]">
              {footerCopy.navHeading}
            </p>
            <ul className="mt-3 space-y-2 text-sm font-medium text-[#1E1B15]">
              <li>
                <a
                  href="#home"
                  className="rounded hover:text-[#BA1A1A] focus-visible:outline-2 focus-visible:outline-[#BA1A1A]"
                >
                  {navCopy.home}
                </a>
              </li>
              <li>
                <a
                  href="#how-it-works"
                  className="rounded hover:text-[#BA1A1A] focus-visible:outline-2 focus-visible:outline-[#BA1A1A]"
                >
                  {navCopy.howItWorks}
                </a>
              </li>
              <li>
                <a
                  href="#safety-tips"
                  className="rounded hover:text-[#BA1A1A] focus-visible:outline-2 focus-visible:outline-[#BA1A1A]"
                >
                  {navCopy.safetyTips}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t border-[#E2D5C5] pt-5 text-xs text-[#4A463F]">
          {footerCopy.copyright}
        </div>
      </div>
    </footer>
  );
}
