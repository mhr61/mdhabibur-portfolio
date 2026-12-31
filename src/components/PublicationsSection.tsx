import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, ExternalLink, Play } from 'lucide-react';
import { PiArticleDuotone, PiBookOpenDuotone, PiMicrophoneStageDuotone } from 'react-icons/pi';
import type { Lang } from '../data/profileData';
import type { PublicationItem, PublicationKind } from '../lib/portfolioStore';
import {
  extractYouTubeId,
  getPreviewThumbnail,
  getPublicationDomain,
  isSafeHttpUrl,
} from '../lib/publicationUtils';
import { ResilientImage } from './ResilientImage';

type Filter = 'all' | PublicationKind;

interface PublicationsSectionProps {
  lang: Lang;
  publications: PublicationItem[];
  onPreview: (item: PublicationItem) => void;
  onOpenAdmin?: () => void;
}

interface PublicationCardProps {
  item: PublicationItem;
  lang: Lang;
  onPreview: (item: PublicationItem) => void;
}

function PublicationCard({ item, lang, onPreview }: PublicationCardProps) {
  const ytId = extractYouTubeId(item.url);
  const thumb = getPreviewThumbnail(item.image, item.url);
  const domain = item.source || getPublicationDomain(item.url);
  const safeUrl = isSafeHttpUrl(item.url) ? item.url : '';
  const KindIcon =
    item.kind === 'interview'
      ? PiMicrophoneStageDuotone
      : item.kind === 'book_review'
        ? PiBookOpenDuotone
        : PiArticleDuotone;
  const title = lang === 'en' ? item.title : item.titleBn || item.title;
  const excerpt = lang === 'en' ? item.excerpt : item.excerptBn || item.excerpt;
  const headerLine =
    item.kind === 'interview'
      ? `${lang === 'en' ? 'Video Interview' : 'সাক্ষাৎকার'}${domain ? ` – ${domain}` : ''}`
      : item.kind === 'book_review'
        ? `${lang === 'en' ? 'Book Review' : 'বই আলোচনা / বুক রিভিউ'}${domain ? ` – ${domain}` : ''}`
        : `${lang === 'en' ? 'Article / Feature' : 'আর্টিকেল ও ফিচার'}${domain ? ` – ${domain}` : ''}`;

  const ctaLabel =
    item.kind === 'interview'
      ? lang === 'en'
        ? 'Watch Interview'
        : 'সম্পূর্ণ সাক্ষাৎকার দেখুন'
      : item.kind === 'book_review'
        ? lang === 'en'
          ? 'Read Book Review'
          : 'পুরো বুক রিভিউ পড়ুন'
        : lang === 'en'
          ? 'Read Full Article'
          : 'পুরো আর্টিকেলটি পড়ুন';

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.32 }}
      className="group flex h-full flex-col rounded-3xl border border-white/12 bg-gradient-to-b from-[#0b162b]/92 via-[#070f1f]/95 to-[#050b16]/95 p-6 sm:p-7 shadow-[0_18px_50px_-16px_rgba(0,0,0,0.8)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-teal-400/50 hover:shadow-[0_20px_50px_-18px_rgba(45,212,191,0.22)]"
    >
      {/* Top rounded soft title pill matching the reference card */}
      <div className="mb-5 rounded-2xl border border-sky-400/10 bg-[#112340]/75 px-4 py-3">
        <p className="text-sm sm:text-[15px] font-semibold leading-snug text-sky-400 line-clamp-2">
          {title || headerLine}
        </p>
        {title && domain && (
          <p className="mt-0.5 text-xs font-medium text-sky-300/75 truncate">
            {headerLine}
          </p>
        )}
      </div>

      {/* Rounded Thumbnail Preview Frame */}
      <button
        type="button"
        onClick={() => onPreview(item)}
        aria-label={title}
        className="relative mb-5 block aspect-[16/10] w-full overflow-hidden rounded-2xl border border-white/10 bg-[#040812] text-left cursor-pointer"
      >
        {thumb ? (
          <ResilientImage
            src={thumb}
            alt={title}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#0e1e3a] via-[#091529] to-[#050b16] p-6 text-center">
            <div className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-teal-400/30 bg-teal-500/10 text-teal-300">
              <KindIcon className="h-6 w-6" aria-hidden="true" />
            </div>
            <span className="max-w-[90%] truncate text-xs font-semibold tracking-wider text-sky-300/85">
              {domain}
            </span>
          </div>
        )}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent"
        />

        {/* Teal-cyan circular play ring for YouTube / Video interviews */}
        {(ytId || item.kind === 'interview') && (
          <span
            aria-hidden="true"
            className="absolute inset-0 flex items-center justify-center"
          >
            <span className="inline-flex h-14 w-14 items-center justify-center rounded-full border-[3.5px] border-teal-300/95 bg-slate-950/35 text-teal-300 shadow-[0_0_24px_rgba(45,212,191,0.45)] backdrop-blur-[2px] transition-transform duration-300 group-hover:scale-110 group-hover:bg-teal-400/20">
              <Play className="h-6 w-6 translate-x-0.5 fill-current" />
            </span>
          </span>
        )}
      </button>

      {/* Description Copy */}
      {excerpt && (
        <p className="mb-6 text-sm sm:text-[15px] leading-[1.75] text-slate-300/90 line-clamp-5">
          {excerpt}
        </p>
      )}

      {/* Bottom Action Button */}
      <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-1">
        {ytId || !safeUrl ? (
          <button
            type="button"
            onClick={() => onPreview(item)}
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-[#121926]/95 px-5 py-2.5 text-sm font-semibold text-white transition-all hover:border-teal-400/60 hover:bg-teal-500/15 hover:text-teal-200 cursor-pointer"
          >
            {ytId ? (
              <Play className="h-4 w-4 text-teal-300" aria-hidden="true" />
            ) : (
              <KindIcon className="h-4 w-4 text-teal-300" aria-hidden="true" />
            )}
            <span>{ctaLabel}</span>
          </button>
        ) : (
          <a
            href={safeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-[#121926]/95 px-5 py-2.5 text-sm font-semibold text-white transition-all hover:border-teal-400/60 hover:bg-teal-500/15 hover:text-teal-200"
          >
            <ExternalLink className="h-4 w-4 text-slate-200" aria-hidden="true" />
            <span>{ctaLabel}</span>
          </a>
        )}

        {item.publishedDate && (
          <span className="text-xs font-medium text-slate-500">
            {item.publishedDate}
          </span>
        )}
      </div>
    </motion.article>
  );
}

export function PublicationsSection({
  lang,
  publications,
  onPreview,
  onOpenAdmin,
}: PublicationsSectionProps) {
  const [filter, setFilter] = useState<Filter>('all');

  const { interviews, articles, bookReviews } = useMemo(() => {
    const sorted = [...publications].sort((a, b) => a.order - b.order);
    return {
      interviews: sorted.filter((p) => p.kind === 'interview'),
      articles: sorted.filter((p) => p.kind === 'article'),
      bookReviews: sorted.filter((p) => p.kind === 'book_review'),
    };
  }, [publications]);

  const counts = {
    all: publications.length,
    interview: interviews.length,
    article: articles.length,
    book_review: bookReviews.length,
  };

  const tabs: { id: Filter; label: string; count: number }[] = [
    { id: 'all', label: lang === 'en' ? 'All' : 'সবগুলো', count: counts.all },
    { id: 'interview', label: lang === 'en' ? 'Interviews' : 'সাক্ষাৎকার', count: counts.interview },
    { id: 'article', label: lang === 'en' ? 'Articles' : 'আর্টিকেল', count: counts.article },
    {
      id: 'book_review',
      label: lang === 'en' ? 'Book Reviews' : 'বুক রিভিউ',
      count: counts.book_review,
    },
  ];

  const showInterviews =
    (filter === 'all' || filter === 'interview') && interviews.length > 0;
  const showArticles =
    (filter === 'all' || filter === 'article') && articles.length > 0;
  const showBookReviews =
    (filter === 'all' || filter === 'book_review') && bookReviews.length > 0;

  return (
    <section
      id="publications"
      className="relative overflow-hidden bg-[#050914] py-16 sm:py-24 lg:py-28"
    >
      {/* Subtle dotted pattern backdrop matching the reference screenshots */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-35"
        style={{
          backgroundImage:
            'radial-gradient(rgba(56, 189, 248, 0.22) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 h-[28rem] w-[58rem] rounded-full bg-gradient-to-r from-blue-600/20 via-sky-500/12 to-teal-500/15 blur-[130px]"
      />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Centered Two-Tone Headline matching reference */}
        <div className="mx-auto mb-10 sm:mb-14 max-w-3xl text-center">
          <h2 className="text-3xl sm:text-5xl lg:text-[50px] font-extrabold tracking-tight leading-tight">
            <span className="text-white">
              {lang === 'en' ? 'Articles, Interviews & ' : 'আর্টিকেল, সাক্ষাৎকার ও '}
            </span>
            <span className="bg-gradient-to-r from-blue-400 via-cyan-300 to-emerald-300 bg-clip-text text-transparent">
              {lang === 'en' ? 'Book Reviews' : 'বুক রিভিউ'}
            </span>
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-sm sm:text-base leading-relaxed text-slate-300/85">
            {lang === 'en'
              ? 'Published articles, video interviews, and thoughtful book reviews—click any card to preview or read.'
              : 'আমার প্রকাশিত আর্টিকেল, ভিডিও সাক্ষাৎকার ও বই আলোচনার সংগ্রহ—যেকোনো কার্ডে ক্লিক করে সরাসরি প্রিভিউ বা ভিডিও দেখুন।'}
          </p>

          {publications.length > 0 && (
            <div className="mt-7 flex flex-wrap items-center justify-center gap-2">
              {tabs.map((tab) => {
                const active = filter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFilter(tab.id)}
                    className={`rounded-full px-4 py-2 text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                      active
                        ? 'bg-gradient-to-r from-blue-600 via-sky-500 to-teal-400 text-white shadow-[0_0_20px_-4px_rgba(45,212,191,0.5)]'
                        : 'border border-white/15 bg-white/[0.04] text-slate-300 hover:border-teal-400/40 hover:text-white'
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={`ml-1.5 font-mono-num text-[11px] ${
                        active ? 'text-cyan-50' : 'text-slate-500'
                      }`}
                    >
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {publications.length === 0 ? (
          <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {/* Three preview-style empty placeholders guiding admin */}
            {[
              {
                icon: PiMicrophoneStageDuotone,
                pill: lang === 'en' ? 'Video Interview' : 'ভিডিও সাক্ষাৎকার',
                desc:
                  lang === 'en'
                    ? 'Add YouTube interview links from the Admin Panel to display auto-thumbnails with a play preview.'
                    : 'অ্যাডমিন প্যানেল থেকে YouTube সাক্ষাৎকারের লিংক যোগ করলেই অটো-থাম্বনেইল ও প্লে প্রিভিউ দেখাবে।',
              },
              {
                icon: PiArticleDuotone,
                pill: lang === 'en' ? 'Article / Press Feature' : 'আর্টিকেল / ফিচার প্রতিবেদন',
                desc:
                  lang === 'en'
                    ? 'Add your written article or news feature links with a cover image and short preview summary.'
                    : 'আপনার লেখা আর্টিকেল বা প্রতিবেদনের লিংক, কভার ছবি ও সংক্ষিপ্ত বিবরণ যুক্ত করলে এখানে কার্ড আকারে দেখাবে।',
              },
              {
                icon: PiBookOpenDuotone,
                pill: lang === 'en' ? 'Book Review' : 'বই আলোচনা / বুক রিভিউ',
                desc:
                  lang === 'en'
                    ? 'Upload a book cover directly and write your review right inside the Admin Panel—link optional.'
                    : 'সরাসরি বইয়ের কভার ছবি আপলোড করে আপনার রিভিউ লিখতে পারবেন—বাইরের লিংক না থাকলেও চলবে।',
              },
            ].map((slot) => {
              const SlotIcon = slot.icon;
              return (
                <div
                  key={slot.pill}
                  className="flex flex-col rounded-3xl border border-white/12 bg-gradient-to-b from-[#0b162b]/90 via-[#070f1f]/95 to-[#050b16]/95 p-6 sm:p-7 backdrop-blur-xl"
                >
                  <div className="mb-5 rounded-2xl border border-sky-400/10 bg-[#112340]/75 px-4 py-3">
                    <p className="text-sm sm:text-[15px] font-semibold text-sky-400">
                      {slot.pill}
                    </p>
                  </div>
                  <div className="mb-5 flex aspect-[16/10] w-full items-center justify-center rounded-2xl border border-dashed border-white/15 bg-[#040812]/80">
                    <div className="inline-flex h-14 w-14 items-center justify-center rounded-full border-2 border-teal-400/35 bg-teal-500/10 text-teal-300/80">
                      <SlotIcon className="h-7 w-7" aria-hidden="true" />
                    </div>
                  </div>
                  <p className="mb-6 text-sm leading-relaxed text-slate-400">
                    {slot.desc}
                  </p>
                  {onOpenAdmin && (
                    <button
                      type="button"
                      onClick={onOpenAdmin}
                      className="mt-auto inline-flex w-fit items-center gap-2 rounded-xl border border-white/15 bg-[#121926]/95 px-5 py-2.5 text-sm font-semibold text-white transition-all hover:border-teal-400/60 hover:bg-teal-500/15 hover:text-teal-200 cursor-pointer"
                    >
                      <span>{lang === 'en' ? 'Add in Admin Panel' : 'অ্যাডমিন প্যানেলে যোগ করুন'}</span>
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="space-y-8 sm:space-y-10">
            {/* Row 1: Video Interviews (3 columns on desktop, matching screenshot 2) */}
            {showInterviews && (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-7">
                {interviews.map((item) => (
                  <PublicationCard
                    key={item.id}
                    item={item}
                    lang={lang}
                    onPreview={onPreview}
                  />
                ))}
              </div>
            )}

            {/* Row 2: Articles & Press Features (2 columns on desktop, matching screenshot 1) */}
            {showArticles && (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:gap-7">
                {articles.map((item) => (
                  <PublicationCard
                    key={item.id}
                    item={item}
                    lang={lang}
                    onPreview={onPreview}
                  />
                ))}
              </div>
            )}

            {/* Row 3: Book Reviews (3 columns on desktop) */}
            {showBookReviews && (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-7">
                {bookReviews.map((item) => (
                  <PublicationCard
                    key={item.id}
                    item={item}
                    lang={lang}
                    onPreview={onPreview}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
