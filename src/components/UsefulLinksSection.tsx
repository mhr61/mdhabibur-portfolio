import { ArrowUpRight } from 'lucide-react';
import {
  DEFAULT_USEFUL_LINK_ITEMS,
  type Lang,
  type SiteItemData,
} from '../data/profileData';

interface UsefulLinksSectionProps {
  lang: Lang;
  links?: SiteItemData[];
}

export function UsefulLinksSection({ lang, links }: UsefulLinksSectionProps) {
  const list = links ?? DEFAULT_USEFUL_LINK_ITEMS;
  if (list.length === 0) return null;

  return (
    <section
      id="useful-links"
      className="relative overflow-hidden bg-[#060b17] pb-14 pt-2 sm:pb-20 sm:pt-4"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-white/15 bg-white/[0.04] p-6 sm:p-7 backdrop-blur-xl">
          <h3 className="text-lg font-bold text-white">
            {lang === 'en' ? 'Useful Links' : 'প্রয়োজনীয় লিংকসমূহ'}
          </h3>
          <ul className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
            {list.map((item) => (
              <li key={item.id}>
                <a
                  href={item.url || '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-full items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#050b18]/75 px-4 py-3 text-sm font-medium text-slate-200 transition-colors hover:border-cyan-400/50 hover:text-cyan-300"
                >
                  <span>{lang === 'en' ? item.title : item.titleBn || item.title}</span>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-cyan-400" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

