import { FaWhatsapp } from 'react-icons/fa6';
import type { Lang } from '../data/profileData';

interface FloatingWhatsAppProps {
  whatsappUrl: string;
  lang: Lang;
}

export function FloatingWhatsApp({ whatsappUrl, lang }: FloatingWhatsAppProps) {
  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={lang === 'en' ? 'Chat on WhatsApp' : 'হোয়াটসঅ্যাপে চ্যাট করুন'}
      title={lang === 'en' ? 'Chat on WhatsApp' : 'হোয়াটসঅ্যাপে চ্যাট করুন'}
      className="fixed bottom-5 right-5 z-40 inline-flex h-13 w-13 items-center justify-center rounded-full border border-emerald-400/40 bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-[0_10px_28px_-4px_rgba(16,185,129,0.55)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_14px_34px_-4px_rgba(16,185,129,0.75)] focus:outline-none focus:ring-2 focus:ring-emerald-300 print:hidden"
    >
      <FaWhatsapp className="h-6 w-6" aria-hidden="true" />
    </a>
  );
}
