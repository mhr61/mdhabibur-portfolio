import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { PROFILE, type Lang } from '../data/profileData';
import type { SiteSettings } from '../lib/portfolioStore';
import { resolveMediaSrc } from '../lib/mediaUtils';

export type ThemeMode = 'dark' | 'light';

interface NavbarProps {
  lang: Lang;
  setLang: (lang: Lang) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  settings?: SiteSettings;
}

export function Navbar({ lang, setLang, theme, onToggleTheme, settings }: NavbarProps) {
  const isDark = theme === 'dark';
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState('#hero');
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { href: '#hero', label: lang === 'en' ? 'Home' : 'হোম' },
    { href: '#work', label: lang === 'en' ? 'Work' : 'ডিজাইন' },
    { href: '#services', label: lang === 'en' ? 'Expertise' : 'দক্ষতা' },
    { href: '#profile', label: lang === 'en' ? 'Education' : 'শিক্ষা' },
    { href: '#contact', label: lang === 'en' ? 'Contact' : 'যোগাযোগ' },
  ];

  useEffect(() => {
    const sections: { id: string; nav: string }[] = [
      { id: 'hero', nav: '#hero' },
      { id: 'work', nav: '#work' },
      { id: 'services', nav: '#services' },
      { id: 'process', nav: '#services' },
      { id: 'publications', nav: '#work' },
      { id: 'profile', nav: '#profile' },
      { id: 'faq', nav: '#profile' },
      { id: 'contact', nav: '#contact' },
    ];
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 60);

      if (y < 120) {
        setActive('#hero');
        return;
      }

      const nearBottom =
        window.innerHeight + y >= document.documentElement.scrollHeight - 60;
      if (nearBottom) {
        setActive('#contact');
        return;
      }

      const triggerLine = Math.min(260, window.innerHeight * 0.35);
      let current = '#hero';
      for (let i = 0; i < sections.length; i++) {
        const el = document.getElementById(sections[i].id);
        if (el && el.getBoundingClientRect().top <= triggerLine) {
          current = sections[i].nav;
        }
      }
      setActive(current);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <header
      id="main-navbar"
      className="fixed inset-x-0 top-0 z-50 pointer-events-none py-3 sm:py-5"
    >
      <div className="mx-auto flex max-w-7xl items-center justify-center px-3 sm:px-6 lg:px-8 pointer-events-auto">
        <motion.div
          animate={{
            backgroundColor: isDark
              ? scrolled
                ? 'rgba(5, 11, 24, 0.88)'
                : 'rgba(5, 11, 24, 0.45)'
              : scrolled
                ? 'rgba(255, 255, 255, 0.92)'
                : 'rgba(255, 255, 255, 0.78)',
            borderColor: isDark
              ? scrolled
                ? 'rgba(56, 189, 248, 0.32)'
                : 'rgba(255, 255, 255, 0.14)'
              : scrolled
                ? 'rgba(14, 165, 233, 0.32)'
                : 'rgba(15, 23, 42, 0.12)',
            boxShadow: isDark
              ? scrolled
                ? '0 20px 45px -10px rgba(0, 0, 0, 0.85), 0 0 28px -6px rgba(14, 165, 233, 0.25), inset 0 1px 1px 0 rgba(255, 255, 255, 0.14)'
                : '0 8px 32px -8px rgba(0, 0, 0, 0.5), inset 0 1px 1px 0 rgba(255, 255, 255, 0.08)'
              : '0 14px 36px -14px rgba(15, 23, 42, 0.18), 0 2px 6px rgba(15, 23, 42, 0.05)',
          }}
          transition={{ duration: 0.25 }}
          className="flex w-full max-w-4xl items-center justify-between gap-4 sm:gap-8 rounded-full border px-4 sm:px-6 py-2 backdrop-blur-xl"
        >
          {/* Zone 1: Brand Wordmark Logo (PNG) */}
          <a
            href="#hero"
            onClick={() => setActive('#hero')}
            aria-label={lang === 'en' ? settings?.name ?? PROFILE.name : settings?.nameBn ?? PROFILE.nameBn}
            className="flex items-center shrink-0 transition-opacity duration-200 hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded-lg"
          >
            <img
              src={resolveMediaSrc(settings?.logoMarkPng) || PROFILE.logoMarkPng}
              alt={lang === 'en' ? settings?.name ?? PROFILE.name : settings?.nameBn ?? PROFILE.nameBn}
              className="h-8 sm:h-9 w-auto object-contain drop-shadow-[0_2px_10px_rgba(56,189,248,0.2)]"
            />
          </a>

          {/* Zone 2: Floating Pill Nav Links */}
          <nav
            className="hidden md:flex items-center gap-1"
            aria-label="Main Navigation"
          >
            {navLinks.map((link) => {
              const isActive = active === link.href;
              return (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setActive(link.href)}
                  className={`relative px-3.5 py-1.5 text-sm font-medium transition-colors duration-200 rounded-full select-none whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                    isActive ? 'text-white font-semibold' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="activeNavHighlight"
                      className="absolute inset-0 -z-10 rounded-full border border-blue-400/40 bg-blue-600/25 shadow-sm"
                      transition={{ type: 'spring', stiffness: 400, damping: 28 }}
                    />
                  )}
                  <span>{link.label}</span>
                </a>
              );
            })}
          </nav>

          {/* Zone 3: Theme Toggle, Compact Language Toggle & Primary Action */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              title={isDark ? 'Light Mode' : 'Dark Mode'}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-slate-900/70 text-slate-200 transition-colors hover:border-cyan-400/50 hover:text-cyan-300 shrink-0 cursor-pointer"
            >
              {isDark ? (
                <Sun className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
              ) : (
                <Moon className="h-3.5 w-3.5 text-sky-600" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setLang(lang === 'en' ? 'bn' : 'en')}
              aria-label={lang === 'en' ? 'Switch to Bengali' : 'Switch to English'}
              className="hidden sm:inline-flex h-8 items-center justify-center rounded-full border border-white/15 bg-slate-900/70 px-3 text-xs font-semibold text-slate-200 transition-colors hover:border-cyan-400/50 hover:text-cyan-300 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {lang === 'en' ? 'বাংলা' : 'EN'}
            </button>

            <a
              href="#contact"
              onClick={() => setActive('#contact')}
              className="hidden sm:inline-flex items-center justify-center rounded-full border border-slate-700/90 bg-slate-800/90 px-5 py-1.5 text-xs sm:text-sm font-semibold text-white shadow-sm transition-all duration-300 hover:border-cyan-400/60 hover:bg-gradient-to-r hover:from-blue-600 hover:via-sky-500 hover:to-cyan-500 hover:shadow-[0_0_22px_rgba(6,182,212,0.45)] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            >
              {lang === 'en' ? "Let's Talk" : 'কথা বলুন'}
            </a>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Toggle menu"
              aria-expanded={mobileOpen}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-700 bg-slate-800/80 text-slate-200 transition-colors hover:text-white md:hidden cursor-pointer"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </motion.div>
      </div>

      {/* Mobile Dropdown */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="pointer-events-auto mx-4 mt-3 flex flex-col gap-1.5 rounded-2xl border border-slate-800 bg-[#091124]/95 p-5 shadow-2xl backdrop-blur-xl md:hidden"
          >
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => {
                  setActive(link.href);
                  setMobileOpen(false);
                }}
                className="rounded-xl px-3.5 py-2.5 text-base font-medium text-slate-200 transition-all hover:bg-blue-600/10 hover:text-cyan-400"
              >
                {link.label}
              </a>
            ))}
            <div className="mt-2 flex flex-col gap-2 border-t border-slate-800 pt-3">
              <button
                type="button"
                onClick={() => {
                  onToggleTheme();
                  setMobileOpen(false);
                }}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] py-2.5 text-sm font-semibold text-slate-200 cursor-pointer"
              >
                {isDark ? (
                  <>
                    <Sun className="h-4 w-4 text-amber-300" aria-hidden="true" />
                    <span>{lang === 'en' ? 'Light Mode' : 'লাইট মোড'}</span>
                  </>
                ) : (
                  <>
                    <Moon className="h-4 w-4 text-sky-600" aria-hidden="true" />
                    <span>{lang === 'en' ? 'Dark Mode' : 'ডার্ক মোড'}</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  setLang(lang === 'en' ? 'bn' : 'en');
                  setMobileOpen(false);
                }}
                className="flex w-full items-center justify-center rounded-xl border border-white/15 bg-white/[0.04] py-2.5 text-sm font-semibold text-slate-200 cursor-pointer"
              >
                {lang === 'en' ? 'বাংলা ভাষায় দেখুন' : 'Switch to English'}
              </button>
              <a
                href="#contact"
                onClick={() => {
                  setActive('#contact');
                  setMobileOpen(false);
                }}
                className="flex w-full items-center justify-center rounded-xl bg-gradient-to-r from-blue-600 via-sky-500 to-cyan-500 py-3 text-sm font-semibold text-white shadow-md"
              >
                {lang === 'en' ? "Let's Talk" : 'কথা বলুন'}
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
