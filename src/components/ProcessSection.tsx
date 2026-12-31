import {
  PiChatCircleDotsDuotone,
  PiLightbulbDuotone,
  PiRocketLaunchDuotone,
  PiSlidersHorizontalDuotone,
} from 'react-icons/pi';
import type { IconType } from 'react-icons';
import {
  DEFAULT_PROCESS_STEPS,
  type Lang,
  type SiteItemAccent,
  type SiteItemData,
} from '../data/profileData';

const ICON_MAP: Record<string, IconType> = {
  chat: PiChatCircleDotsDuotone,
  lightbulb: PiLightbulbDuotone,
  sliders: PiSlidersHorizontalDuotone,
  rocket: PiRocketLaunchDuotone,
};

const ACCENT_STYLES: Record<
  SiteItemAccent,
  { accent: string; iconBg: string; hoverBorder: string; glow: string }
> = {
  cyan: {
    accent: 'text-cyan-400 group-hover:text-cyan-300',
    iconBg: 'bg-cyan-500/10 border-cyan-400/30 group-hover:border-cyan-400',
    hoverBorder: 'group-hover:border-cyan-400/55',
    glow: 'rgba(6, 182, 212, 0.28)',
  },
  blue: {
    accent: 'text-blue-400 group-hover:text-blue-300',
    iconBg: 'bg-blue-500/10 border-blue-400/30 group-hover:border-blue-400',
    hoverBorder: 'group-hover:border-blue-400/55',
    glow: 'rgba(59, 130, 246, 0.28)',
  },
  indigo: {
    accent: 'text-indigo-400 group-hover:text-indigo-300',
    iconBg: 'bg-indigo-500/10 border-indigo-400/30 group-hover:border-indigo-400',
    hoverBorder: 'group-hover:border-indigo-400/55',
    glow: 'rgba(99, 102, 241, 0.28)',
  },
  purple: {
    accent: 'text-purple-400 group-hover:text-purple-300',
    iconBg: 'bg-purple-500/10 border-purple-400/30 group-hover:border-purple-400',
    hoverBorder: 'group-hover:border-purple-400/55',
    glow: 'rgba(168, 85, 247, 0.28)',
  },
  teal: {
    accent: 'text-teal-400 group-hover:text-emerald-300',
    iconBg: 'bg-teal-500/10 border-teal-400/30 group-hover:border-teal-400',
    hoverBorder: 'group-hover:border-teal-400/55',
    glow: 'rgba(20, 184, 166, 0.28)',
  },
  amber: {
    accent: 'text-amber-400 group-hover:text-amber-300',
    iconBg: 'bg-amber-500/10 border-amber-400/30 group-hover:border-amber-400',
    hoverBorder: 'group-hover:border-amber-400/55',
    glow: 'rgba(245, 158, 11, 0.28)',
  },
};

interface ProcessSectionProps {
  lang: Lang;
  steps?: SiteItemData[];
}

export function ProcessSection({ lang, steps }: ProcessSectionProps) {
  const list = steps ?? DEFAULT_PROCESS_STEPS;
  if (list.length === 0) return null;

  return (
    <section
      id="process"
      className="relative overflow-hidden bg-[#060b17] py-16 sm:py-24"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[320px] w-[720px] rounded-full bg-gradient-to-r from-blue-600/12 via-cyan-500/10 to-indigo-600/12 blur-[140px]"
      />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 sm:mb-12 text-center sm:text-left">
          <span className="mb-2 block text-xs sm:text-sm font-bold uppercase tracking-[0.28em] text-cyan-400 drop-shadow-[0_0_12px_rgba(6,182,212,0.45)]">
            {lang === 'en' ? 'Workflow' : 'কাজের প্রক্রিয়া'}
          </span>
          <h2 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white">
            {lang === 'en' ? 'How I Work' : 'আমি যেভাবে কাজ করি'}
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          {list.map((step, idx) => {
            const Icon = ICON_MAP[step.icon] ?? PiLightbulbDuotone;
            const style = ACCENT_STYLES[step.accent] ?? ACCENT_STYLES.cyan;
            const num = step.meta || String(idx + 1).padStart(2, '0');
            return (
              <div
                key={step.id}
                className="group relative flex flex-col rounded-2xl transition-transform duration-500 hover:-translate-y-1"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-2 left-1/2 -translate-x-1/2 h-7 w-32 rounded-full opacity-0 blur-lg transition-opacity duration-700 group-hover:opacity-100"
                  style={{ backgroundColor: style.glow }}
                />

                <div
                  className={`relative flex h-full flex-col overflow-hidden rounded-2xl border border-white/14 bg-gradient-to-b from-white/[0.08] via-white/[0.03] to-white/[0.02] p-6 shadow-[inset_0_1px_1px_rgba(255,255,255,0.2),0_12px_34px_-10px_rgba(0,0,0,0.65)] backdrop-blur-2xl transition-all duration-500 ${style.hoverBorder}`}
                >
                  <div className="mb-5 flex items-center justify-between">
                    <div
                      className={`inline-flex h-11 w-11 items-center justify-center rounded-xl border transition-transform duration-300 group-hover:scale-105 ${style.iconBg}`}
                    >
                      <Icon className={`h-5 w-5 transition-colors ${style.accent}`} aria-hidden="true" />
                    </div>
                    <span className="font-mono-num text-xl font-bold text-white/25 transition-colors group-hover:text-cyan-400/70">
                      {num}
                    </span>
                  </div>

                  <h3 className="mb-2 text-lg font-bold tracking-tight text-white">
                    {lang === 'en' ? step.title : step.titleBn || step.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-slate-300/85">
                    {lang === 'en' ? step.body : step.bodyBn || step.body}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

