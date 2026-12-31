import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'motion/react';
import { ArrowUp } from 'lucide-react';
import type { Lang } from '../data/profileData';

interface ScrollChromeProps {
  lang: Lang;
}

export function ScrollChrome({ lang }: ScrollChromeProps) {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 520);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleBackToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      {/* Top reading progress bar */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX, transformOrigin: '0% 50%' }}
        className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[2.5px] bg-gradient-to-r from-blue-500 via-sky-400 to-cyan-300 shadow-[0_0_12px_rgba(34,211,238,0.65)] print:hidden"
      />

      {/* Back to top button (stacked cleanly above FloatingWhatsApp) */}
      <AnimatePresence>
        {showTop && (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 12, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.9 }}
            transition={{ duration: 0.2 }}
            onClick={handleBackToTop}
            aria-label={lang === 'en' ? 'Back to top' : 'উপরে যান'}
            title={lang === 'en' ? 'Back to top' : 'উপরে যান'}
            className="fixed bottom-21 right-6 z-40 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-[#091225]/85 text-cyan-300 shadow-[0_10px_24px_-6px_rgba(0,0,0,0.75)] backdrop-blur-xl transition-colors hover:border-cyan-400/60 hover:bg-cyan-500/15 hover:text-white focus:outline-none focus:ring-2 focus:ring-cyan-400 cursor-pointer print:hidden"
          >
            <ArrowUp className="h-4.5 w-4.5" aria-hidden="true" />
          </motion.button>
        )}
      </AnimatePresence>
    </>
  );
}
