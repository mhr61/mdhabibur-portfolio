import type { ReactNode } from 'react';
import { FaMicrosoft } from 'react-icons/fa6';
import { PiScissorsDuotone } from 'react-icons/pi';
import { SKILLS, type Lang, type SkillItem } from '../data/profileData';

const TOOL_STYLE: Record<
  string,
  {
    displayName?: string;
    icon: ReactNode;
    hoverBorder: string;
    hoverGlow: string;
    textHover: string;
  }
> = {
  capcut: {
    displayName: 'CapCut',
    hoverBorder: 'hover:border-white/30',
    hoverGlow: 'hover:shadow-[0_0_24px_rgba(255,255,255,0.14)]',
    textHover: 'group-hover:text-white',
    icon: (
      <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-slate-600/80 bg-[#0b101b] text-white shadow-inner">
        <PiScissorsDuotone className="h-4 w-4" aria-hidden="true" />
      </span>
    ),
  },
  pr: {
    displayName: 'Premiere Pro',
    hoverBorder: 'hover:border-[#818CF8]/55',
    hoverGlow: 'hover:shadow-[0_0_24px_rgba(129,140,248,0.28)]',
    textHover: 'group-hover:text-[#A5B4FC]',
    icon: (
      <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#818CF8]/80 bg-[#181242] text-[13px] font-extrabold tracking-tight text-[#A5B4FC] shadow-inner">
        Pr
      </span>
    ),
  },
  ae: {
    displayName: 'After Effects',
    hoverBorder: 'hover:border-[#C084FC]/55',
    hoverGlow: 'hover:shadow-[0_0_24px_rgba(168,85,247,0.28)]',
    textHover: 'group-hover:text-[#D8B4FE]',
    icon: (
      <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#B06BFF]/85 bg-[#23103D] text-[13px] font-extrabold tracking-tight text-[#D8B4FE] shadow-inner">
        Ae
      </span>
    ),
  },
  ps: {
    displayName: 'Photoshop',
    hoverBorder: 'hover:border-[#31A8FF]/55',
    hoverGlow: 'hover:shadow-[0_0_24px_rgba(49,168,255,0.28)]',
    textHover: 'group-hover:text-[#60C0FF]',
    icon: (
      <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#31A8FF]/85 bg-[#001E36] text-[13px] font-extrabold tracking-tight text-[#31A8FF] shadow-inner">
        Ps
      </span>
    ),
  },
  ai: {
    displayName: 'Illustrator',
    hoverBorder: 'hover:border-[#FF9A00]/55',
    hoverGlow: 'hover:shadow-[0_0_24px_rgba(255,154,0,0.28)]',
    textHover: 'group-hover:text-[#FFB340]',
    icon: (
      <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#FF9A00]/85 bg-[#2E1000] text-[13px] font-extrabold tracking-tight text-[#FF9A00] shadow-inner">
        Ai
      </span>
    ),
  },
  canva: {
    displayName: 'Canva',
    hoverBorder: 'hover:border-[#00C4CC]/55',
    hoverGlow: 'hover:shadow-[0_0_24px_rgba(0,196,204,0.28)]',
    textHover: 'group-hover:text-[#4CE1E6]',
    icon: (
      <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#00C4CC] via-[#4F6EF7] to-[#7D2AE8] text-[15px] font-semibold italic leading-none text-white shadow-inner">
        C
      </span>
    ),
  },
  office: {
    displayName: 'MS Office',
    hoverBorder: 'hover:border-orange-400/50',
    hoverGlow: 'hover:shadow-[0_0_24px_rgba(251,146,60,0.24)]',
    textHover: 'group-hover:text-orange-300',
    icon: (
      <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-orange-400/70 bg-[#2A120A] text-orange-400 shadow-inner">
        <FaMicrosoft className="h-3.5 w-3.5" aria-hidden="true" />
      </span>
    ),
  },
};

const PREFERRED_ORDER = ['capcut', 'pr', 'ae', 'ps', 'ai', 'canva', 'office'];

function formatLabel(skill: SkillItem): string {
  const mapped = TOOL_STYLE[skill.id]?.displayName;
  if (mapped) return mapped;
  return skill.name.replace(/^Adobe\s+/i, '');
}

interface SoftwareMarqueeProps {
  lang: Lang;
  skills?: SkillItem[];
}

export function SoftwareMarquee({ lang, skills }: SoftwareMarqueeProps) {
  const raw = skills && skills.length > 0 ? skills : SKILLS;
  const ordered = [...raw].sort((a, b) => {
    const ai = PREFERRED_ORDER.indexOf(a.id);
    const bi = PREFERRED_ORDER.indexOf(b.id);
    if (ai === -1 && bi === -1) return 0;
    if (ai === -1) return 1;
    if (bi === -1) return -1;
    return ai - bi;
  });
  const repeated = [...ordered, ...ordered, ...ordered, ...ordered];

  return (
    <section
      className="relative w-full overflow-hidden bg-[#040812] py-8 sm:py-11 border-y border-white/[0.05] select-none"
      aria-label="Software & Tools"
    >
      {/* Left & Right Smooth Fade Masks */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-20 sm:w-56 bg-gradient-to-r from-[#040812] via-[#040812]/80 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-20 sm:w-56 bg-gradient-to-l from-[#040812] via-[#040812]/80 to-transparent"
      />

      <div className="mb-6 sm:mb-7 flex items-center justify-center px-4">
        <span className="text-[11px] font-semibold uppercase tracking-[0.28em] text-slate-400/80">
          {lang === 'en' ? 'Software & Tools' : 'সফটওয়্যার ও টুলস'}
        </span>
      </div>

      <div className="marquee-track items-center">
        {repeated.map((skill, idx) => {
          const st = TOOL_STYLE[skill.id] ?? {
            hoverBorder: 'hover:border-cyan-400/45',
            hoverGlow: 'hover:shadow-[0_0_24px_rgba(6,182,212,0.22)]',
            textHover: 'group-hover:text-cyan-300',
            icon: (
              <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-cyan-400/40 bg-cyan-950/60 text-[11px] font-extrabold text-cyan-300">
                {skill.label}
              </span>
            ),
          };
          return (
            <div
              key={`${skill.id}-${idx}`}
              className={`group mx-5 sm:mx-8 lg:mx-10 flex shrink-0 items-center gap-3.5 rounded-full border border-white/[0.08] bg-[#0d1424]/75 px-5 sm:px-6 py-2.5 sm:py-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] transition-all duration-300 hover:bg-[#131c31]/90 ${st.hoverBorder} ${st.hoverGlow}`}
            >
              <div className="transition-transform duration-300 group-hover:scale-105">
                {st.icon}
              </div>
              <span
                className={`whitespace-nowrap text-sm sm:text-[15px] font-semibold tracking-tight text-slate-100 transition-colors ${st.textHover}`}
              >
                {formatLabel(skill)}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
