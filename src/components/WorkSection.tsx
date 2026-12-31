import { useState } from 'react';
import { ArrowUpRight, Maximize2, Play } from 'lucide-react';
import { FaFacebook, FaYoutube } from 'react-icons/fa6';
import { SiBehance } from 'react-icons/si';
import {
  PiCalendarStarDuotone,
  PiPaletteDuotone,
  PiPenNibDuotone,
  PiPrinterDuotone,
  PiStackDuotone,
} from 'react-icons/pi';
import type { IconType } from 'react-icons';
import {
  DESIGN_WORKS,
  PROFILE,
  type DesignCategory,
  type DesignWork,
  type Lang,
} from '../data/profileData';
import { parseVideoEmbed } from '../lib/videoUtils';
import { ResilientImage } from './ResilientImage';

interface WorkSectionProps {
  lang: Lang;
  onSelectWork: (work: DesignWork, list: DesignWork[]) => void;
  works?: DesignWork[];
  behanceUrl?: string;
}

const FILTERS: { id: DesignCategory; en: string; bn: string; icon: IconType }[] = [
  { id: 'all', en: 'All Projects', bn: 'সব প্রজেক্ট', icon: PiStackDuotone },
  { id: 'printdesign', en: 'Print Design', bn: 'প্রিন্ট ডিজাইন', icon: PiPrinterDuotone },
  { id: 'socialmediadesign', en: 'Social Media', bn: 'সোশ্যাল মিডিয়া', icon: PiPaletteDuotone },
  { id: 'typography', en: 'Typography & Logo', bn: 'টাইপোগ্রাফি ও লোগো', icon: PiPenNibDuotone },
  { id: 'eventbranding', en: 'Event Branding', bn: 'ইভেন্ট ব্র্যান্ডিং', icon: PiCalendarStarDuotone },
];

export function WorkSection({ lang, onSelectWork, works, behanceUrl }: WorkSectionProps) {
  const [filter, setFilter] = useState<DesignCategory>('all');
  const source = works ?? DESIGN_WORKS;

  const filtered =
    filter === 'all'
      ? source
      : source.filter((item) => item.category === filter);

  return (
    <section id="work" className="relative overflow-hidden bg-[#060b17] py-16 sm:py-28">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-0 h-[420px] w-[420px] rounded-full bg-cyan-600/15 blur-[160px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/3 right-0 h-[420px] w-[420px] rounded-full bg-blue-600/15 blur-[160px]"
      />

      <div className="relative z-10 mx-auto max-w-[1360px] px-4 sm:px-8 lg:px-12">
        <div className="mb-8 sm:mb-10 flex flex-col items-center text-center">
          <span className="text-xs sm:text-sm font-bold uppercase tracking-[0.28em] text-cyan-400 drop-shadow-[0_0_14px_rgba(6,182,212,0.45)]">
            {lang === 'en' ? 'Portfolio' : 'পোর্টফোলিও'}
          </span>
          <h2 className="mt-1.5 text-2xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.5)]">
            {lang === 'en' ? 'Selected Work' : 'সিলেক্টেড ওয়ার্ক'}
          </h2>
          <p className="mt-2 max-w-xl text-xs sm:text-sm text-slate-400">
            {lang === 'en'
              ? 'To see more details about my work, visit my Behance profile.'
              : 'আমার কাজ সম্পর্কে বিস্তারিত জানতে, অনুগ্রহ করে আমার Behance প্রোফাইলটি ভিজিট করুন।'}
          </p>
        </div>

        {/* Exact Talha Jobaer Gradient Pill Tab Switcher */}
        <div
          role="tablist"
          aria-label="Portfolio categories"
          className="mb-10 sm:mb-14 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3.5"
        >
          {FILTERS.map((item) => {
            const Icon = item.icon;
            const isActive = filter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setFilter(item.id)}
                className={`group inline-flex items-center gap-2 rounded-full border px-5 sm:px-6 py-2 sm:py-2.5 text-xs sm:text-sm font-semibold tracking-wide transition-all duration-300 whitespace-nowrap shrink-0 cursor-pointer hover:scale-105 active:scale-95 ${
                  isActive
                    ? 'border-cyan-400/60 bg-gradient-to-r from-blue-600 via-blue-500 to-cyan-500 text-white shadow-lg shadow-cyan-500/30 hover:shadow-cyan-400/45'
                    : 'border-slate-700/60 bg-slate-900/80 text-slate-300 backdrop-blur-sm hover:border-cyan-400/40 hover:text-white'
                }`}
              >
                <Icon
                  className={`h-3.5 w-3.5 sm:h-4 sm:w-4 transition-transform duration-300 group-hover:scale-110 ${
                    isActive ? 'text-white' : 'text-cyan-400 group-hover:text-cyan-300'
                  }`}
                  aria-hidden="true"
                />
                <span>{lang === 'en' ? item.en : item.bn}</span>
              </button>
            );
          })}
        </div>

        {/* Signature Talha Jobaer Glowing Image-First Showcase Grid */}
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-7">
          {filtered.length === 0 ? (
            <div className="col-span-full rounded-2xl border border-slate-800/80 bg-[#080e1a]/70 px-6 py-14 text-center text-sm text-slate-400">
              {source.length === 0
                ? lang === 'en'
                  ? 'No designs published yet.'
                  : 'এখনো কোনো ডিজাইন যোগ করা হয়নি।'
                : lang === 'en'
                  ? 'No designs in this category yet.'
                  : 'এই ক্যাটাগরিতে এখনো কোনো ডিজাইন নেই।'}
            </div>
          ) : (
            filtered.map((work) => {
              const video = parseVideoEmbed(work.videoUrl);
              const coverSrc = work.image || video?.thumbnailUrl || '';
              return (
                <button
                  key={work.id}
                  type="button"
                  onClick={() => onSelectWork(work, filtered)}
                  className="group relative w-full overflow-hidden rounded-2xl border border-slate-800/80 bg-[#080e1a] text-left shadow-xl transition-all duration-300 hover:-translate-y-1 hover:border-cyan-400/60 hover:bg-[#0b1426] hover:shadow-2xl hover:shadow-cyan-500/20 cursor-pointer"
                >
                  <div
                    className={`relative overflow-hidden bg-slate-950 ${
                      work.aspect === 'square' ? 'aspect-square' : 'aspect-[4/3]'
                    }`}
                  >
                    {coverSrc ? (
                      <ResilientImage
                        src={coverSrc}
                        alt={work.title}
                        title={work.title}
                        className="h-full w-full object-cover object-center transition-all duration-500 group-hover:scale-105 group-hover:brightness-90"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#0b1b3a] via-[#091224] to-[#0d2847]">
                        {video?.platform === 'youtube' ? (
                          <FaYoutube className="h-12 w-12 text-rose-500/90" aria-hidden="true" />
                        ) : (
                          <FaFacebook className="h-12 w-12 text-sky-400/90" aria-hidden="true" />
                        )}
                        <span className="text-xs font-semibold tracking-wider text-slate-300">
                          {video?.platform === 'youtube' ? 'YouTube Video' : 'Facebook Video'}
                        </span>
                      </div>
                    )}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent transition-all duration-300 group-hover:from-black/95"
                    />
                    {video && (
                      <>
                        <span
                          aria-hidden="true"
                          className="absolute left-3.5 top-3.5 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-slate-950/75 px-2.5 py-1 text-[10px] font-semibold text-white backdrop-blur-md"
                        >
                          {video.platform === 'youtube' ? (
                            <FaYoutube className="h-3 w-3 text-rose-400" />
                          ) : (
                            <FaFacebook className="h-3 w-3 text-sky-400" />
                          )}
                          <span>{video.platform === 'youtube' ? 'YouTube' : 'Facebook'}</span>
                        </span>
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 inline-flex h-12 w-12 items-center justify-center rounded-full border border-white/30 bg-slate-950/65 text-white backdrop-blur-md shadow-[0_0_24px_rgba(6,182,212,0.5)] transition-transform duration-300 group-hover:scale-110"
                        >
                          <Play className="ml-0.5 h-5 w-5 fill-current" />
                        </span>
                      </>
                    )}
                    <span
                      aria-hidden="true"
                      className="absolute right-3.5 top-3.5 inline-flex h-9 w-9 items-center justify-center rounded-full border border-cyan-400/60 bg-slate-950/75 text-white opacity-0 backdrop-blur-md transition-all duration-200 group-hover:opacity-100 shadow-[0_0_20px_rgba(6,182,212,0.5)]"
                    >
                      <Maximize2 className="h-4 w-4" />
                    </span>
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 p-5 text-center transition-transform duration-300 group-hover:-translate-y-1">
                      <span className="text-[11px] font-medium text-cyan-300/95">
                        {lang === 'en' ? work.categoryLabel : work.categoryLabelBn}
                      </span>
                      <h3 className="mt-1 text-base font-bold tracking-tight text-white drop-shadow-md">
                        {lang === 'en' ? work.title : work.titleBn}
                      </h3>
                      <p className="mt-1 text-[11px] text-slate-300/85">
                        {work.tools.join(' · ')}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Direct Behance Action */}
        <div className="mt-12 flex justify-center">
          <a
            href={behanceUrl || PROFILE.behanceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-cyan-400/40 bg-slate-900/80 px-7 py-3 text-sm font-semibold text-cyan-300 transition-all duration-300 hover:border-cyan-400 hover:bg-gradient-to-r hover:from-blue-600 hover:to-cyan-500 hover:text-white hover:shadow-[0_0_24px_rgba(6,182,212,0.4)]"
          >
            <SiBehance className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              {lang === 'en'
                ? 'View Full Portfolio on Behance'
                : 'Behance-এ সম্পূর্ণ পোর্টফোলিও দেখুন'}
            </span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
