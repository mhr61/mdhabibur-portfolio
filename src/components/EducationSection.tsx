import { FaMicrosoft } from 'react-icons/fa6';
import {
  PiCertificateDuotone,
  PiGraduationCapDuotone,
  PiScissorsDuotone,
} from 'react-icons/pi';
import {
  DEFAULT_PERSONAL_DETAIL_ITEMS,
  EDUCATION_ACADEMIC,
  EDUCATION_COURSES,
  SKILLS,
  type EducationEntry,
  type Lang,
  type SiteItemData,
  type SkillItem,
} from '../data/profileData';

interface EducationSectionProps {
  lang: Lang;
  academic?: EducationEntry[];
  courses?: EducationEntry[];
  skills?: SkillItem[];
  personalDetails?: SiteItemData[];
}

export function EducationSection({
  lang,
  academic,
  courses,
  skills,
  personalDetails,
}: EducationSectionProps) {
  const detailsList = personalDetails ?? DEFAULT_PERSONAL_DETAIL_ITEMS;
  const academicList = academic ?? EDUCATION_ACADEMIC;
  const coursesList = courses ?? EDUCATION_COURSES;
  const skillsList = skills ?? SKILLS;

  return (
    <section id="profile" className="relative overflow-hidden bg-[#060b17] py-16 sm:py-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/3 left-0 h-[360px] w-[360px] rounded-full bg-blue-600/12 blur-[150px]"
      />
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="text-center sm:text-left">
          <span className="mb-2 block text-xs sm:text-sm font-bold uppercase tracking-[0.28em] text-cyan-400 drop-shadow-[0_0_12px_rgba(6,182,212,0.45)]">
            {lang === 'en' ? 'Background' : 'পরিচিতি ও শিক্ষা'}
          </span>
          <h2 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white">
            {lang === 'en' ? 'Education & Courses' : 'শিক্ষাগত যোগ্যতা ও কোর্সসমূহ'}
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Academic Card */}
          <div className="rounded-3xl border border-white/15 bg-gradient-to-b from-white/[0.08] via-white/[0.03] to-white/[0.015] p-6 sm:p-8 shadow-[inset_0_1px_2px_rgba(255,255,255,0.2),0_16px_40px_-10px_rgba(0,0,0,0.6)] backdrop-blur-2xl">
            <div className="mb-6 flex items-center gap-3 border-b border-white/10 pb-4">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-400/30 bg-cyan-500/10 text-cyan-300">
                <PiGraduationCapDuotone className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="text-lg font-bold text-white">
                {lang === 'en' ? 'Academic Qualification' : 'শিক্ষাগত যোগ্যতা'}
              </h3>
            </div>

            <div className="space-y-4">
              {academicList.map((entry) => (
                <div
                  key={entry.degree}
                  className="rounded-2xl border border-white/10 bg-[#050b18]/75 p-4 space-y-1.5 transition-colors hover:border-cyan-400/35"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="text-sm font-bold text-white">
                      {lang === 'en' ? entry.degree : entry.degreeBn}
                    </h4>
                    <span className="font-mono-num text-xs font-semibold text-cyan-400">
                      {lang === 'en' ? entry.year : entry.yearBn}
                    </span>
                  </div>
                  <p className="text-xs font-medium text-slate-300">
                    {lang === 'en' ? entry.institute : entry.instituteBn}
                  </p>
                  <p className="text-xs text-slate-400">
                    {[
                      lang === 'en' ? entry.group : entry.groupBn,
                      lang === 'en' ? entry.gpa : entry.gpaBn,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                  {entry.note && (
                    <p className="text-xs text-emerald-400">
                      {lang === 'en' ? entry.note : entry.noteBn}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Courses Card */}
          <div className="rounded-3xl border border-white/15 bg-gradient-to-b from-white/[0.08] via-white/[0.03] to-white/[0.015] p-6 sm:p-8 shadow-[inset_0_1px_2px_rgba(255,255,255,0.2),0_16px_40px_-10px_rgba(0,0,0,0.6)] backdrop-blur-2xl">
            <div className="mb-6 flex items-center gap-3 border-b border-white/10 pb-4">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-blue-400/30 bg-blue-500/10 text-blue-300">
                <PiCertificateDuotone className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="text-lg font-bold text-white">
                {lang === 'en' ? 'Skill Development & Courses' : 'দক্ষতা উন্নয়ন ও কোর্স'}
              </h3>
            </div>

            <div className="space-y-3">
              {coursesList.map((entry) => (
                <div
                  key={entry.degree}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/10 bg-[#050b18]/75 p-4 transition-colors hover:border-blue-400/35"
                >
                  <div>
                    <h4 className="text-sm font-bold text-white">
                      {lang === 'en' ? entry.degree : entry.degreeBn}
                    </h4>
                    <p className="mt-0.5 text-xs text-slate-400">
                      {lang === 'en' ? entry.institute : entry.instituteBn}
                    </p>
                  </div>
                  <span className="font-mono-num text-xs font-semibold text-cyan-400">
                    {lang === 'en' ? entry.year : entry.yearBn}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Proficiency & Personal Row */}
        <div className="rounded-3xl border border-white/15 bg-gradient-to-b from-white/[0.08] via-white/[0.03] to-white/[0.015] p-6 sm:p-8 shadow-[inset_0_1px_2px_rgba(255,255,255,0.2)] backdrop-blur-2xl">
          <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="text-lg font-bold text-white">
              {lang === 'en' ? 'Software & Tools' : 'সফটওয়্যার ও টুলস'}
            </h3>
            <p className="text-xs text-slate-400">
              {lang === 'en'
                ? 'Tools and technologies I work with'
                : 'যে সকল টুলস ও প্রযুক্তিতে আমি কাজ করি'}
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4">
            {skillsList.map((skill) => (
              <div
                key={skill.id}
                className="flex items-center gap-3 rounded-2xl border border-white/10 bg-[#050b18]/75 px-4 py-3.5 transition-colors hover:border-cyan-400/40"
              >
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-cyan-400/25 bg-cyan-500/10 text-xs font-extrabold text-cyan-300">
                  {skill.id === 'capcut' ? (
                    <PiScissorsDuotone className="h-4 w-4" aria-hidden="true" />
                  ) : skill.id === 'office' ? (
                    <FaMicrosoft className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    skill.label
                  )}
                </span>
                <span className="text-sm font-semibold text-slate-100">{skill.name}</span>
              </div>
            ))}
          </div>
        </div>

        {detailsList.length > 0 && (
          <div className="rounded-3xl border border-white/15 bg-white/[0.04] p-6 sm:p-7 backdrop-blur-xl">
            <h3 className="text-lg font-bold text-white">
              {lang === 'en' ? 'Personal Details' : 'পার্সোনাল ডিটেইলস'}
            </h3>
            <dl className="mt-4 grid grid-cols-1 gap-4 text-sm leading-relaxed sm:grid-cols-2">
              {detailsList.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl border border-white/10 bg-[#050b18]/65 p-4"
                >
                  <dt className="text-xs font-semibold text-cyan-400">
                    {lang === 'en' ? item.title : item.titleBn || item.title}
                  </dt>
                  <dd className="mt-1 text-slate-300">
                    {lang === 'en' ? item.body : item.bodyBn || item.body}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        )}
      </div>
    </section>
  );
}
