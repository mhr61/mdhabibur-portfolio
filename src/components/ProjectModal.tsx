import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, ExternalLink, Play, X } from 'lucide-react';
import { FaFacebook, FaYoutube } from 'react-icons/fa6';
import type { DesignWork, Lang } from '../data/profileData';
import { checkVideoEmbedStatus, parseVideoEmbed } from '../lib/videoUtils';
import { ResilientImage } from './ResilientImage';

interface ProjectModalProps {
  work: DesignWork | null;
  currentIndex: number;
  totalCount: number;
  lang: Lang;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}

export function ProjectModal({
  work,
  currentIndex,
  totalCount,
  lang,
  onClose,
  onPrev,
  onNext,
}: ProjectModalProps) {
  useEffect(() => {
    if (!work) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft' && totalCount > 1) onPrev();
      if (e.key === 'ArrowRight' && totalCount > 1) onNext();
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [work, totalCount, onClose, onPrev, onNext]);

  const baseVideo = parseVideoEmbed(work?.videoUrl);
  const [fbState, setFbState] = useState<{
    url: string;
    resolvedUrl: string;
    blocked: boolean;
    checked: boolean;
  }>({ url: '', resolvedUrl: '', blocked: false, checked: false });

  useEffect(() => {
    const rawUrl = work?.videoUrl?.trim() ?? '';
    if (!rawUrl || !baseVideo || baseVideo.platform !== 'facebook') {
      return;
    }
    let cancelled = false;
    void checkVideoEmbedStatus(rawUrl)
      .then((res) => {
        if (!cancelled) {
          setFbState({
            url: rawUrl,
            resolvedUrl: res.resolvedUrl,
            blocked: res.embedBlocked,
            checked: true,
          });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setFbState({
            url: rawUrl,
            resolvedUrl: rawUrl,
            blocked: false,
            checked: true,
          });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [work?.videoUrl, baseVideo?.platform]);

  if (!work) return null;
  const activeFb =
    baseVideo?.platform === 'facebook' && fbState.url === (work.videoUrl?.trim() ?? '')
      ? fbState
      : null;
  const video =
    baseVideo?.platform === 'facebook' && activeFb?.resolvedUrl
      ? parseVideoEmbed(activeFb.resolvedUrl) ?? baseVideo
      : baseVideo;
  const isCheckingFb = baseVideo?.platform === 'facebook' && !activeFb?.checked;
  const isFbBlocked = baseVideo?.platform === 'facebook' && Boolean(activeFb?.blocked);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={work.title}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/88 p-4 backdrop-blur-md sm:p-6"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-cyan-500/30 bg-[#0b1326] shadow-2xl"
      >
        <div className="flex items-center justify-between gap-4 border-b border-slate-800 bg-[#060b17] px-6 py-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs text-cyan-400">
              <span>{lang === 'en' ? work.categoryLabel : work.categoryLabelBn}</span>
              {totalCount > 1 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-num">
                    {currentIndex + 1} / {totalCount}
                  </span>
                </>
              )}
            </div>
            <h3 className="mt-0.5 truncate text-lg font-bold text-white sm:text-xl">
              {lang === 'en' ? work.title : work.titleBn}
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-700 bg-slate-900 text-slate-300 transition-colors hover:border-cyan-400/50 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="overflow-y-auto p-6 space-y-5">
          {video ? (
            <div className="space-y-3">
              {video.platform === 'facebook' && (isFbBlocked || isCheckingFb) ? (
                <div className="relative overflow-hidden rounded-2xl border border-slate-800 bg-[#040812]">
                  <div className="relative flex min-h-[320px] max-h-[60vh] items-center justify-center overflow-hidden bg-gradient-to-br from-[#0b1b3a] via-[#071124] to-[#0d2847]">
                    {work.image ? (
                      <ResilientImage
                        src={work.image}
                        alt={work.title}
                        loading="eager"
                        className="max-h-[60vh] w-full object-contain opacity-90"
                      />
                    ) : (
                      <FaFacebook className="h-20 w-20 text-sky-400/35" aria-hidden="true" />
                    )}
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/25"
                    />
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center">
                      <a
                        href={video.originalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-16 w-16 items-center justify-center rounded-full border border-sky-300/60 bg-sky-500/90 text-white shadow-[0_0_32px_rgba(14,165,233,0.6)] transition-transform duration-200 hover:scale-110"
                        aria-label="Watch on Facebook"
                      >
                        <Play className="ml-1 h-7 w-7 fill-current" />
                      </a>
                      {isFbBlocked && (
                        <a
                          href={video.originalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-blue-600 to-sky-500 px-5 py-2.5 text-xs sm:text-sm font-bold text-white shadow-lg shadow-blue-500/30 hover:brightness-110"
                        >
                          <FaFacebook className="h-4 w-4" aria-hidden="true" />
                          <span>
                            {lang === 'en' ? 'Watch on Facebook' : 'Facebook-এ ভিডিও দেখুন'}
                          </span>
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-center overflow-hidden rounded-2xl border border-slate-800 bg-[#040812] p-2 sm:p-3">
                  <div
                    className={
                      video.isPortrait
                        ? 'relative aspect-[9/16] w-full max-w-[340px] max-h-[62vh] overflow-hidden rounded-xl bg-black'
                        : 'relative aspect-video w-full overflow-hidden rounded-xl bg-black'
                    }
                  >
                    <iframe
                      src={video.embedUrl}
                      title={work.title}
                      className="h-full w-full border-0"
                      allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                      allowFullScreen
                      referrerPolicy="strict-origin-when-cross-origin"
                    />
                  </div>
                </div>
              )}
              <div className="flex justify-end">
                <a
                  href={video.originalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1.5 text-xs font-semibold text-slate-200 transition-colors hover:border-cyan-400/50 hover:text-white"
                >
                  {video.platform === 'youtube' ? (
                    <FaYoutube className="h-3.5 w-3.5 text-rose-400" aria-hidden="true" />
                  ) : (
                    <FaFacebook className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
                  )}
                  <span>
                    {video.platform === 'youtube'
                      ? lang === 'en'
                        ? 'Watch on YouTube'
                        : 'YouTube-এ দেখুন'
                      : lang === 'en'
                        ? 'Watch on Facebook'
                        : 'Facebook-এ দেখুন'}
                  </span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center overflow-hidden rounded-2xl border border-slate-800 bg-[#040812] p-3">
              <ResilientImage
                src={work.image}
                alt={work.title}
                title={work.title}
                loading="eager"
                className="max-h-[60vh] w-auto max-w-full rounded-xl object-contain"
              />
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-800 pt-4">
            <p className="max-w-xl text-sm text-slate-300">
              {lang === 'en' ? work.description : work.descriptionBn}
            </p>
            <p className="text-xs font-medium text-cyan-400">{work.tools.join(' · ')}</p>
          </div>
        </div>

        {totalCount > 1 && (
          <div className="flex items-center justify-end gap-2 border-t border-slate-800 bg-[#060b17] px-6 py-3.5">
            <button
              type="button"
              onClick={onPrev}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-cyan-400/50 hover:text-white cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              <span>{lang === 'en' ? 'Previous' : 'পূর্ববর্তী'}</span>
            </button>
            <button
              type="button"
              onClick={onNext}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-cyan-400/50 hover:text-white cursor-pointer"
            >
              <span>{lang === 'en' ? 'Next' : 'পরবর্তী'}</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
