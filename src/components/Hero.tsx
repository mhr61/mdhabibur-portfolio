import { motion } from 'motion/react';
import { FaWhatsapp } from 'react-icons/fa6';
import { PROFILE, type Lang } from '../data/profileData';
import type { SiteSettings } from '../lib/portfolioStore';
import { ResilientImage } from './ResilientImage';
import { TypingRoles } from './TypingRoles';

const EXTRA_ROLES_EN = [
  'Motion Graphics Designer',
  'Video Editor',
  'Script Writer',
  'Teacher',
];

const EXTRA_ROLES_BN = [
  'মোশন গ্রাফিক্স ডিজাইনার',
  'ভিডিও এডিটর',
  'স্ক্রিপ্ট রাইটার',
  'শিক্ষক',
];

interface HeroProps {
  lang: Lang;
  onExploreWork: () => void;
  settings?: SiteSettings;
}

export function Hero({ lang, onExploreWork, settings }: HeroProps) {
  const s = settings;
  const stats = s
    ? [
        { value: s.stat1Value, label: s.stat1Label, labelBn: s.stat1LabelBn },
        { value: s.stat2Value, label: s.stat2Label, labelBn: s.stat2LabelBn },
        { value: s.stat3Value, label: s.stat3Label, labelBn: s.stat3LabelBn },
      ]
    : PROFILE.stats;
  return (
    <section
      id="hero"
      className="relative flex min-h-[calc(100vh-4rem)] items-center overflow-x-clip bg-[#060b17] pt-28 pb-12 sm:pt-36 lg:pt-40 lg:pb-20"
    >
      {/* Signature Talha Jobaer Ambient Cyan / Blue / Indigo Blooms */}
      <motion.div
        animate={{ scale: [1, 1.12, 1], opacity: [0.24, 0.38, 0.24] }}
        transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 right-0 lg:right-[6%] -translate-y-1/2 h-[300px] w-[300px] sm:h-[520px] sm:w-[520px] lg:h-[600px] lg:w-[600px] rounded-full bg-gradient-to-br from-blue-600/35 via-cyan-500/25 to-indigo-600/30 blur-[90px] sm:blur-[140px]"
      />
      <motion.div
        animate={{ scale: [1.06, 0.94, 1.06], opacity: [0.16, 0.28, 0.16] }}
        transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
        aria-hidden="true"
        className="pointer-events-none absolute top-1/4 left-[2%] -translate-y-1/2 h-[220px] w-[220px] sm:h-[420px] sm:w-[420px] rounded-full bg-gradient-to-tr from-cyan-500/25 via-sky-400/20 to-blue-600/20 blur-[80px] sm:blur-[120px]"
      />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Exact Talha Jobaer 12-Col Hero Split */}
        <div className="grid grid-cols-1 items-center gap-8 sm:gap-10 lg:grid-cols-12">
          {/* Right Floating Portrait Column */}
          <div className="order-1 relative flex items-center justify-center lg:order-2 lg:col-span-5 lg:justify-end">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-1/2 lg:left-auto lg:right-6 -translate-x-1/2 lg:translate-x-0 -translate-y-1/2 h-[280px] w-[280px] sm:h-[380px] sm:w-[380px] rounded-full bg-gradient-to-tr from-blue-600/30 via-sky-500/20 to-cyan-400/25 blur-[65px]"
            />
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.85, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="relative w-full max-w-[260px] sm:max-w-[320px] lg:max-w-[360px]"
            >
              <motion.div
                animate={{ y: [0, -6, 0] }}
                transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                className="relative aspect-square rounded-full bg-gradient-to-br from-sky-400/70 via-blue-500/45 to-cyan-400/70 p-[3px] shadow-[0_24px_60px_-18px_rgba(14,165,233,0.32)] dark:shadow-[0_24px_64px_-16px_rgba(2,132,199,0.5)]"
              >
                <div className="h-full w-full overflow-hidden rounded-full border-[4px] border-white bg-white dark:border-[#0a1326]">
                  <ResilientImage
                    src={s?.portrait || PROFILE.portrait}
                    alt={`${s?.name ?? PROFILE.name} — ${s?.role ?? PROFILE.role}`}
                    title={s?.name ?? PROFILE.name}
                    loading="eager"
                    className="h-full w-full object-cover object-top"
                  />
                </div>
              </motion.div>
            </motion.div>
          </div>

          {/* Left Bold Gradient Typographic Column */}
          <div className="order-2 text-center lg:order-1 lg:col-span-7 lg:text-left">
            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
              className="bg-gradient-to-r from-white via-slate-100 to-sky-200 bg-clip-text text-4xl font-extrabold tracking-tight text-transparent drop-shadow-[0_2px_14px_rgba(0,0,0,0.5)] text-balance sm:text-5xl lg:text-7xl"
            >
              {lang === 'en' ? s?.name ?? PROFILE.name : s?.nameBn ?? PROFILE.nameBn}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
              className="mt-3 sm:mt-4 bg-gradient-to-r from-sky-400 via-blue-400 to-indigo-300 bg-clip-text text-lg font-bold text-transparent drop-shadow-[0_0_24px_rgba(56,189,248,0.35)] sm:text-2xl lg:text-3xl"
            >
              {lang === 'en'
                ? 'Graphic Designer & UI/UX Designer'
                : 'গ্রাফিক ডিজাইনার ও UI/UX ডিজাইনার'}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="mt-2 min-h-[1.6rem] text-sm font-medium text-slate-300/90 sm:text-base"
            >
              <span className="text-slate-400">
                {lang === 'en' ? 'also a ' : 'পাশাপাশি একজন '}
              </span>
              <TypingRoles
                roles={lang === 'en' ? EXTRA_ROLES_EN : EXTRA_ROLES_BN}
                className="font-semibold text-cyan-300"
              />
            </motion.div>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.26, ease: [0.22, 1, 0.36, 1] }}
              className="mx-auto mt-6 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-lg lg:mx-0 lg:text-xl"
            >
              {lang === 'en' ? (
                <>
                  {s?.heroLeadLine1 ?? PROFILE.heroLeadLine1}
                  <br className="hidden sm:inline" /> {s?.heroLeadLine2 ?? PROFILE.heroLeadLine2}
                </>
              ) : (
                <>
                  {s?.heroLeadLine1Bn ?? PROFILE.heroLeadLine1Bn}
                  <br className="hidden sm:inline" /> {s?.heroLeadLine2Bn ?? PROFILE.heroLeadLine2Bn}
                </>
              )}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.34, ease: [0.22, 1, 0.36, 1] }}
              className="mt-8 flex flex-row flex-wrap items-center justify-center gap-3 sm:gap-4 lg:justify-start"
            >
              <motion.button
                type="button"
                whileHover={{ scale: 1.03, y: -2 }}
                whileTap={{ scale: 0.98 }}
                onClick={onExploreWork}
                className="inline-flex h-11 sm:h-12 items-center justify-center rounded-full border border-blue-400/35 bg-gradient-to-r from-blue-600 via-blue-500 to-sky-500 px-6 sm:px-8 text-xs sm:text-base font-bold text-white shadow-lg shadow-blue-500/35 transition-shadow hover:shadow-cyan-400/45 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {lang === 'en' ? 'View My Work' : 'আমার কাজ দেখুন'}
              </motion.button>

              <motion.a
                href={s?.whatsappUrl || PROFILE.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                whileHover={{ scale: 1.03, y: -2 }}
                whileTap={{ scale: 0.98 }}
                className="inline-flex h-11 sm:h-12 items-center justify-center gap-2 rounded-full border border-slate-700/80 bg-slate-900/80 px-6 sm:px-8 text-xs sm:text-base font-semibold text-slate-200 transition-all hover:border-cyan-400/60 hover:bg-slate-800/90 hover:text-white hover:shadow-md hover:shadow-cyan-500/15 whitespace-nowrap shrink-0"
              >
                <FaWhatsapp className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                <span>{lang === 'en' ? 'WhatsApp' : 'হোয়াটসঅ্যাপ'}</span>
              </motion.a>
            </motion.div>
          </div>
        </div>

        {/* Full-Width 3-Column Metrics Strip (exact real stats from Blogger) */}
        <div className="mt-14 grid grid-cols-3 gap-6 border-t border-white/10 pt-8">
          {stats.map((st) => (
            <div key={st.label} className="text-center lg:text-left">
              <div className="font-mono-num bg-gradient-to-r from-white to-cyan-200 bg-clip-text text-2xl font-extrabold text-transparent sm:text-4xl">
                {st.value}
              </div>
              <div className="mt-1 text-xs font-medium text-slate-400 sm:text-sm">
                {lang === 'en' ? st.label : st.labelBn}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
