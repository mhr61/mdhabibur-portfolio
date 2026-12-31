import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown } from 'lucide-react';
import { DEFAULT_FAQS, type Lang, type SiteItemData } from '../data/profileData';

interface FAQSectionProps {
  lang: Lang;
  faqs?: SiteItemData[];
}

export function FAQSection({ lang, faqs }: FAQSectionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const list = faqs ?? DEFAULT_FAQS;
  if (list.length === 0) return null;

  return (
    <section
      id="faq"
      className="relative overflow-hidden bg-[#060b17] py-16 sm:py-24"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-10 left-1/4 h-[340px] w-[340px] rounded-full bg-cyan-600/12 blur-[140px]"
      />

      <div className="relative z-10 mx-auto w-full max-w-4xl px-4 sm:px-6">
        <div className="mb-10 sm:mb-12 text-center">
          <span className="mb-2 block text-xs sm:text-sm font-bold uppercase tracking-[0.28em] text-cyan-400 drop-shadow-[0_0_12px_rgba(6,182,212,0.45)]">
            {lang === 'en' ? 'FAQ' : 'প্রশ্নোত্তর'}
          </span>
          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
            {lang === 'en' ? 'Frequently Asked Questions' : 'সচরাচর জিজ্ঞাসিত প্রশ্ন'}
          </h2>
        </div>

        <div className="space-y-3.5">
          {list.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={item.id}
                className={`overflow-hidden rounded-2xl border transition-colors duration-300 backdrop-blur-xl ${
                  isOpen
                    ? 'border-cyan-400/40 bg-gradient-to-b from-white/[0.08] to-white/[0.03] shadow-[0_12px_32px_-12px_rgba(6,182,212,0.25)]'
                    : 'border-white/12 bg-white/[0.03] hover:border-white/25'
                }`}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 sm:px-6 sm:py-5 text-left cursor-pointer"
                >
                  <span className="text-sm sm:text-base font-bold text-white">
                    {lang === 'en' ? item.title : item.titleBn || item.title}
                  </span>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-cyan-400 transition-transform duration-300 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.24, ease: 'easeOut' }}
                      className="overflow-hidden"
                    >
                      <p className="border-t border-white/10 px-5 py-4 sm:px-6 sm:pb-5 text-sm leading-relaxed text-slate-300/90">
                        {lang === 'en' ? item.body : item.bodyBn || item.body}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

