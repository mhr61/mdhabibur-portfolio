import { PROFILE, type Lang } from '../data/profileData';
import type { SiteSettings } from '../lib/portfolioStore';
import { resolveMediaSrc } from '../lib/mediaUtils';

interface FooterProps {
  lang: Lang;
  settings?: SiteSettings;
  onOpenAdmin?: () => void;
}

export function Footer({ lang, settings, onOpenAdmin }: FooterProps) {
  const s = settings;
  const year = new Date().getFullYear();
  return (
    <footer className="border-t border-slate-800/80 bg-[#040812] py-10 text-xs text-slate-400">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-5 sm:px-6 md:flex-row md:items-center">
        <div className="max-w-lg space-y-3">
          <a
            href="#hero"
            aria-label={lang === 'en' ? s?.name ?? PROFILE.name : s?.nameBn ?? PROFILE.nameBn}
            className="inline-block transition-opacity hover:opacity-90"
          >
            <img
              src={resolveMediaSrc(s?.logoPng) || PROFILE.logoPng}
              alt={lang === 'en' ? s?.name ?? PROFILE.name : s?.nameBn ?? PROFILE.nameBn}
              className="h-12 sm:h-14 w-auto object-contain"
            />
          </a>
          <p className="text-xs leading-relaxed text-slate-400 sm:text-sm">
            {lang === 'en' ? (
              <>
                © {year} {s?.name ?? PROFILE.name}. All rights reserved. — Design and developed by{' '}
              </>
            ) : (
              <>
                © {year} {s?.nameBn ?? PROFILE.nameBn}। সর্বস্বত্ব সংরক্ষিত। — ডিজাইন ও ডেভেলপমেন্ট:{' '}
              </>
            )}
            {onOpenAdmin ? (
              <button
                type="button"
                onClick={onOpenAdmin}
                className="font-semibold text-slate-300 underline decoration-white/20 underline-offset-4 transition-colors hover:text-cyan-400 hover:decoration-cyan-400 cursor-pointer"
              >
                Admin
              </button>
            ) : (
              <span className="font-semibold text-slate-300">Admin</span>
            )}
          </p>
        </div>

        <nav aria-label="Footer Navigation" className="flex flex-wrap items-center gap-6 text-xs font-semibold text-slate-300 sm:text-sm">
          <a href="#hero" className="transition-colors hover:text-cyan-400">
            {lang === 'en' ? 'Home' : 'হোম'}
          </a>
          <a href="#work" className="transition-colors hover:text-cyan-400">
            {lang === 'en' ? 'Designs' : 'ডিজাইন'}
          </a>
          <a href="#services" className="transition-colors hover:text-cyan-400">
            {lang === 'en' ? 'Services' : 'সেবাসমূহ'}
          </a>
          <a href="#process" className="transition-colors hover:text-cyan-400">
            {lang === 'en' ? 'Process' : 'প্রক্রিয়া'}
          </a>
          <a href="#publications" className="transition-colors hover:text-cyan-400">
            {lang === 'en' ? 'Articles & Reviews' : 'আর্টিকেল ও রিভিউ'}
          </a>
          <a href="#profile" className="transition-colors hover:text-cyan-400">
            {lang === 'en' ? 'Education' : 'শিক্ষা'}
          </a>
          <a href="#faq" className="transition-colors hover:text-cyan-400">
            {lang === 'en' ? 'FAQ' : 'প্রশ্নোত্তর'}
          </a>
          <a href="#contact" className="transition-colors hover:text-cyan-400">
            {lang === 'en' ? 'Contact' : 'যোগাযোগ'}
          </a>
        </nav>
      </div>
    </footer>
  );
}
