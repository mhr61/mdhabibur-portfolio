import {
  PiFilmSlateDuotone,
  PiMegaphoneDuotone,
  PiPaletteDuotone,
  PiPenNibDuotone,
  PiPrinterDuotone,
  PiStackDuotone,
} from 'react-icons/pi';
import type { IconType } from 'react-icons';
import { EXPERTISE_ITEMS, type ExpertiseItem, type Lang } from '../data/profileData';

interface ExpertiseSectionProps {
  lang: Lang;
  services?: ExpertiseItem[];
}

const STYLE_MAP: Record<
  ExpertiseItem['accent'],
  {
    icon: IconType;
    accentColor: string;
    iconBg: string;
    hoverBorder: string;
    glowColor: string;
    titleHover: string;
  }
> = {
  cyan: {
    icon: PiStackDuotone,
    accentColor: 'text-sky-400 group-hover:text-cyan-300',
    iconBg: 'bg-cyan-500/10 border-cyan-400/30 group-hover:border-cyan-400',
    hoverBorder: 'group-hover:border-cyan-400/60',
    glowColor: 'rgba(6, 182, 212, 0.35)',
    titleHover: 'group-hover:text-cyan-300 group-hover:drop-shadow-[0_0_16px_rgba(6,182,212,0.65)]',
  },
  blue: {
    icon: PiPrinterDuotone,
    accentColor: 'text-blue-400 group-hover:text-blue-300',
    iconBg: 'bg-blue-500/10 border-blue-400/30 group-hover:border-blue-400',
    hoverBorder: 'group-hover:border-blue-400/60',
    glowColor: 'rgba(59, 130, 246, 0.35)',
    titleHover: 'group-hover:text-blue-300 group-hover:drop-shadow-[0_0_16px_rgba(59,130,246,0.65)]',
  },
  indigo: {
    icon: PiPaletteDuotone,
    accentColor: 'text-indigo-400 group-hover:text-indigo-300',
    iconBg: 'bg-indigo-500/10 border-indigo-400/30 group-hover:border-indigo-400',
    hoverBorder: 'group-hover:border-indigo-400/60',
    glowColor: 'rgba(99, 102, 241, 0.35)',
    titleHover: 'group-hover:text-indigo-300 group-hover:drop-shadow-[0_0_16px_rgba(99,102,241,0.65)]',
  },
  purple: {
    icon: PiPenNibDuotone,
    accentColor: 'text-purple-400 group-hover:text-fuchsia-300',
    iconBg: 'bg-purple-500/10 border-purple-400/30 group-hover:border-purple-400',
    hoverBorder: 'group-hover:border-purple-400/60',
    glowColor: 'rgba(168, 85, 247, 0.35)',
    titleHover: 'group-hover:text-fuchsia-300 group-hover:drop-shadow-[0_0_16px_rgba(168,85,247,0.65)]',
  },
  teal: {
    icon: PiFilmSlateDuotone,
    accentColor: 'text-teal-400 group-hover:text-emerald-300',
    iconBg: 'bg-teal-500/10 border-teal-400/30 group-hover:border-teal-400',
    hoverBorder: 'group-hover:border-teal-400/60',
    glowColor: 'rgba(20, 184, 166, 0.35)',
    titleHover: 'group-hover:text-emerald-300 group-hover:drop-shadow-[0_0_16px_rgba(20,184,166,0.65)]',
  },
  amber: {
    icon: PiMegaphoneDuotone,
    accentColor: 'text-amber-400 group-hover:text-orange-300',
    iconBg: 'bg-amber-500/10 border-amber-400/30 group-hover:border-amber-400',
    hoverBorder: 'group-hover:border-amber-400/60',
    glowColor: 'rgba(245, 158, 11, 0.35)',
    titleHover: 'group-hover:text-orange-300 group-hover:drop-shadow-[0_0_16px_rgba(245,158,11,0.65)]',
  },
};

export function ExpertiseSection({ lang, services }: ExpertiseSectionProps) {
  const list = services && services.length > 0 ? services : EXPERTISE_ITEMS;
  return (
    <section
      id="services"
      className="relative overflow-hidden bg-[#050914] py-16 sm:py-24 lg:py-28"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/4 right-4 h-[34rem] w-[34rem] rounded-full bg-cyan-600/15 blur-[140px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-1/4 left-4 h-[34rem] w-[34rem] rounded-full bg-blue-600/15 blur-[140px]"
      />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 sm:mb-12 text-center sm:text-left">
          <span className="mb-2 block text-xs sm:text-sm font-bold uppercase tracking-[0.28em] text-cyan-400 drop-shadow-[0_0_12px_rgba(6,182,212,0.45)]">
            {lang === 'en' ? 'Expertise' : 'দক্ষতা'}
          </span>
          <h2 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.5)]">
            {lang === 'en' ? 'What I Create' : 'যা আমি তৈরি করি'}
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-7">
          {list.map((item) => {
            const st = STYLE_MAP[item.accent];
            const Icon = st.icon;
            return (
              <div
                key={item.id}
                className="group relative flex flex-col rounded-2xl transition-all duration-500 hover:-translate-y-1 select-none"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-2 left-1/2 -translate-x-1/2 h-8 w-40 rounded-full opacity-0 blur-lg transition-opacity duration-700 group-hover:opacity-100"
                  style={{ backgroundColor: st.glowColor }}
                />

                <div
                  className={`relative flex h-full min-h-[220px] flex-col justify-between overflow-hidden rounded-2xl border border-white/15 bg-gradient-to-b from-white/[0.09] via-white/[0.04] to-white/[0.02] p-6 sm:p-8 shadow-[inset_0_1px_2px_rgba(255,255,255,0.22),0_12px_36px_-8px_rgba(0,0,0,0.6)] backdrop-blur-2xl transition-all duration-500 ${st.hoverBorder}`}
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-white/10 to-transparent opacity-60 transition-opacity group-hover:opacity-90"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-700 ease-out group-hover:opacity-100"
                    style={{
                      background: `radial-gradient(55% 45% at 50% 100%, ${st.glowColor} 0%, transparent 75%)`,
                    }}
                  />

                  <div className="relative z-10 flex h-full flex-col justify-between">
                    <div>
                      <div
                        className={`mb-5 inline-flex h-11 w-11 items-center justify-center rounded-xl border shadow-[inset_0_1px_1px_rgba(255,255,255,0.25)] backdrop-blur-md transition-transform duration-300 group-hover:scale-105 ${st.iconBg}`}
                      >
                        <Icon className={`h-5 w-5 transition-colors ${st.accentColor}`} aria-hidden="true" />
                      </div>
                      <h3
                        className={`mb-2.5 text-lg lg:text-xl font-bold tracking-tight text-white transition-all duration-300 ${st.titleHover}`}
                      >
                        {lang === 'en' ? item.title : item.titleBn}
                      </h3>
                    </div>

                    <p className="mt-auto text-sm leading-relaxed text-slate-300/85">
                      {lang === 'en' ? item.desc : item.descBn}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
