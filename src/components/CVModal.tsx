import { useEffect } from 'react';
import { Printer, X } from 'lucide-react';
import {
  EDUCATION_ACADEMIC,
  EDUCATION_COURSES,
  PROFILE,
  SKILLS,
  type Lang,
} from '../data/profileData';
import type { PublicPortfolioData } from '../lib/portfolioStore';

interface CVModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Lang;
  portfolio?: PublicPortfolioData;
}

export function CVModal({ isOpen, onClose, lang, portfolio }: CVModalProps) {
  const s = portfolio?.settings;
  const skillsList = portfolio?.skills ?? SKILLS;
  const academicList = portfolio?.educationAcademic ?? EDUCATION_ACADEMIC;
  const coursesList = portfolio?.educationCourses ?? EDUCATION_COURSES;
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${PROFILE.name} Curriculum Vitae`}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 backdrop-blur-md sm:p-6"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-slate-700/60 bg-white text-slate-900 shadow-2xl"
      >
        <div className="flex items-center justify-between gap-4 border-b border-slate-800 bg-slate-950 px-5 py-3.5 text-white">
          <span className="truncate font-mono-num text-xs font-semibold text-slate-200 sm:text-sm">
            Md_Habibur_Rahman_CV.pdf
          </span>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-blue-400/40 bg-blue-600/30 px-3 py-1.5 text-xs font-semibold text-sky-100 hover:bg-blue-600/50 cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{lang === 'en' ? 'Print / PDF' : 'প্রিন্ট / PDF'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close CV"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 bg-slate-800/80 text-slate-300 hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div
          id="cv-printable-area"
          className="overflow-y-auto bg-white p-6 sm:p-10 space-y-7 text-slate-800"
        >
          <div className="border-b border-slate-200 pb-5">
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
              {s?.fullName ?? PROFILE.fullName}
            </h2>
            <p className="mt-1 text-sm font-semibold text-blue-700">
              {s?.role ?? PROFILE.role} · {PROFILE.secondaryRoles.join(' · ')}
            </p>
            <p className="mt-2 text-xs text-slate-600">
              {s?.location ?? PROFILE.location} · {s?.phone ?? PROFILE.phone} · {s?.email ?? PROFILE.email}
            </p>
          </div>

          <section className="space-y-1.5">
            <h3 className="text-xs font-bold tracking-wider text-slate-950">Profile Summary</h3>
            <p className="text-sm leading-relaxed text-slate-700">{s?.summary ?? PROFILE.summary}</p>
          </section>

          <section className="space-y-2">
            <h3 className="text-xs font-bold tracking-wider text-slate-950">Skills &amp; Tools</h3>
            <p className="text-sm leading-relaxed text-slate-700">
              {skillsList.map((sk) => sk.name).join(' · ')}
            </p>
          </section>

          <section className="space-y-3">
            <h3 className="text-xs font-bold tracking-wider text-slate-950">Academic Qualification</h3>
            <div className="space-y-2.5">
              {academicList.map((e) => (
                <div key={e.degree} className="text-sm">
                  <div className="flex flex-wrap justify-between gap-2 font-bold text-slate-900">
                    <span>{e.degree}</span>
                    <span className="font-mono-num text-xs text-blue-700">{e.year}</span>
                  </div>
                  <p className="text-xs text-slate-600">
                    {[e.institute, e.group, e.gpa].filter(Boolean).join(' · ')}
                  </p>
                  {e.note && <p className="text-xs text-emerald-700">{e.note}</p>}
                </div>
              ))}
            </div>
          </section>

          <section className="space-y-2">
            <h3 className="text-xs font-bold tracking-wider text-slate-950">
              Skill Development &amp; Courses
            </h3>
            <p className="text-sm leading-relaxed text-slate-700">
              {coursesList.map((c) => `${c.degree} (${c.year})`).join(' · ')}
            </p>
          </section>

          <section className="space-y-1.5 border-t border-slate-200 pt-5">
            <h3 className="text-xs font-bold tracking-wider text-slate-950">Behance Portfolio</h3>
            <p className="text-xs text-blue-700">{s?.behanceUrl ?? PROFILE.behanceUrl}</p>
          </section>
        </div>
      </div>
    </div>
  );
}
