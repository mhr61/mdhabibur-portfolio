import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, Calendar, Globe, X } from 'lucide-react';
import { PiArticleDuotone, PiBookOpenDuotone, PiMicrophoneStageDuotone } from 'react-icons/pi';
import type { Lang } from '../data/profileData';
import type { PublicationItem } from '../lib/portfolioStore';
import {
  extractYouTubeId,
  getPreviewThumbnail,
  getPublicationDomain,
  isSafeHttpUrl,
} from '../lib/publicationUtils';
import { ResilientImage } from './ResilientImage';

interface PublicationModalProps {
  item: PublicationItem | null;
  lang: Lang;
  onClose: () => void;
}

export function PublicationModal({ item, lang, onClose }: PublicationModalProps) {
  useEffect(() => {
    if (!item) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [item, onClose]);

  const ytId = item ? extractYouTubeId(item.url) : null;
  const thumb = item ? getPreviewThumbnail(item.image, item.url) : '';
  const domain = item ? item.source || getPublicationDomain(item.url) : '';
  const safeUrl = item && isSafeHttpUrl(item.url) ? item.url : '';
  const title = item ? (lang === 'en' ? item.title : item.titleBn || item.title) : '';
  const excerpt = item ? (lang === 'en' ? item.excerpt : item.excerptBn || item.excerpt) : '';
  const KindIcon =
    item?.kind === 'interview'
      ? PiMicrophoneStageDuotone
      : item?.kind === 'book_review'
        ? PiBookOpenDuotone
        : PiArticleDuotone;

  return (
    <AnimatePresence>
      {item && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={title}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 14 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-cyan-500/30 bg-[#091224] shadow-[0_30px_90px_-20px_rgba(0,0,0,0.9)]"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label={lang === 'en' ? 'Close preview' : 'প্রিভিউ বন্ধ করুন'}
              className="absolute right-3.5 top-3.5 z-20 inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-slate-950/75 text-slate-200 backdrop-blur-md transition-colors hover:border-cyan-400 hover:text-white cursor-pointer"
            >
              <X className="h-4.5 w-4.5" aria-hidden="true" />
            </button>

            {/* Interactive YouTube Embed or Rich Preview Cover */}
            <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#040812]">
              {ytId ? (
                <iframe
                  src={`https://www.youtube.com/embed/${ytId}?rel=0`}
                  title={title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="h-full w-full border-0"
                />
              ) : thumb ? (
                <ResilientImage
                  src={thumb}
                  alt={title}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#0c1a36] via-[#091529] to-[#050b16] p-8 text-center">
                  <div className="mb-3 inline-flex h-16 w-16 items-center justify-center rounded-2xl border border-cyan-400/35 bg-cyan-500/10 text-cyan-300">
                    <KindIcon className="h-8 w-8" aria-hidden="true" />
                  </div>
                  <p className="text-sm font-semibold text-cyan-300">{domain}</p>
                </div>
              )}
            </div>

            {/* Body Metadata & Action */}
            <div className="p-6 sm:p-8 space-y-4">
              <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
                <span className="text-cyan-400 uppercase tracking-wider">
                  {item.kind === 'interview'
                    ? lang === 'en'
                      ? 'Interview'
                      : 'সাক্ষাৎকার'
                    : item.kind === 'book_review'
                      ? lang === 'en'
                        ? 'Book Review'
                        : 'বুক রিভিউ'
                      : lang === 'en'
                        ? 'Article'
                        : 'আর্টিকেল'}
                </span>
                {domain && (
                  <span className="inline-flex items-center gap-1.5 text-slate-400">
                    <Globe className="h-3.5 w-3.5 text-cyan-400/80" aria-hidden="true" />
                    {domain}
                  </span>
                )}
                {item.publishedDate && (
                  <span className="inline-flex items-center gap-1 text-slate-400">
                    <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                    {item.publishedDate}
                  </span>
                )}
              </div>

              <h3 className="text-xl sm:text-2xl font-extrabold leading-snug text-white">
                {title}
              </h3>

              {excerpt && (
                <p className="whitespace-pre-line text-sm sm:text-base leading-relaxed text-slate-300">
                  {excerpt}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-3 border-t border-white/10 pt-5">
                {safeUrl && (
                  <a
                    href={safeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-blue-600 via-sky-500 to-cyan-500 px-6 py-2.5 text-sm font-bold text-white shadow-lg shadow-cyan-500/25 transition-opacity hover:opacity-95"
                  >
                    <span>
                      {item.kind === 'interview'
                        ? lang === 'en'
                          ? 'Open Full Interview'
                          : 'সম্পূর্ণ সাক্ষাৎকার দেখুন'
                        : item.kind === 'book_review'
                          ? lang === 'en'
                            ? 'Read Full Review'
                            : 'সম্পূর্ণ রিভিউ পড়ুন'
                          : lang === 'en'
                            ? 'Read Full Article'
                            : 'সম্পূর্ণ আর্টিকেল পড়ুন'}
                    </span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                )}

                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-full border border-white/15 bg-white/[0.04] px-5 py-2.5 text-xs font-semibold text-slate-300 hover:text-white cursor-pointer"
                >
                  {lang === 'en' ? 'Close' : 'বন্ধ করুন'}
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
