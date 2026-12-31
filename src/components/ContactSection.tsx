import { useState, type FormEvent } from 'react';
import {
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  FileText,
  Mail,
  MapPin,
  Phone,
  Send,
} from 'lucide-react';
import { FaLinkedinIn, FaWhatsapp } from 'react-icons/fa6';
import {
  SiBehance,
  SiFacebook,
  SiInstagram,
  SiTelegram,
  SiYoutube,
} from 'react-icons/si';
import type { IconType } from 'react-icons';
import { Link2 } from 'lucide-react';
import {
  DEFAULT_SOCIAL_LINK_ITEMS,
  PROFILE,
  type Lang,
  type SiteItemData,
} from '../data/profileData';
import { submitInquiry, type SiteSettings } from '../lib/portfolioStore';

const SOCIAL_ICON: Record<string, IconType> = {
  whatsapp: FaWhatsapp,
  telegram: SiTelegram,
  behance: SiBehance,
  facebook: SiFacebook,
  linkedin: FaLinkedinIn,
  instagram: SiInstagram,
  youtube: SiYoutube,
  WhatsApp: FaWhatsapp,
  Telegram: SiTelegram,
  Behance: SiBehance,
  'Facebook Page': SiFacebook,
  Facebook: SiFacebook,
  LinkedIn: FaLinkedinIn,
  Instagram: SiInstagram,
  YouTube: SiYoutube,
};

const SOCIAL_STYLE: Record<
  string,
  {
    badge: string;
    hoverBorder: string;
    hoverGlow: string;
    textHover: string;
  }
> = {
  whatsapp: {
    badge: 'border-[#25D366]/70 bg-[#0c2618] text-[#25D366]',
    hoverBorder: 'hover:border-[#25D366]/60',
    hoverGlow: 'hover:shadow-[0_0_20px_rgba(37,211,102,0.28)]',
    textHover: 'group-hover:text-[#4ade80]',
  },
  telegram: {
    badge: 'border-[#26A5E4]/75 bg-[#0b2030] text-[#38bdf8]',
    hoverBorder: 'hover:border-[#26A5E4]/60',
    hoverGlow: 'hover:shadow-[0_0_20px_rgba(38,165,228,0.28)]',
    textHover: 'group-hover:text-[#38bdf8]',
  },
  behance: {
    badge: 'border-[#3b82f6]/75 bg-[#0d1c3d] text-[#60a5fa]',
    hoverBorder: 'hover:border-[#3b82f6]/60',
    hoverGlow: 'hover:shadow-[0_0_20px_rgba(59,130,246,0.28)]',
    textHover: 'group-hover:text-[#60a5fa]',
  },
  facebook: {
    badge: 'border-[#1877F2]/80 bg-[#0d1d3a] text-[#4b9dff]',
    hoverBorder: 'hover:border-[#1877F2]/60',
    hoverGlow: 'hover:shadow-[0_0_20px_rgba(24,119,242,0.28)]',
    textHover: 'group-hover:text-[#60a5fa]',
  },
  linkedin: {
    badge: 'border-[#0A66C2]/80 bg-[#0a1d33] text-[#38bdf8]',
    hoverBorder: 'hover:border-[#0A66C2]/60',
    hoverGlow: 'hover:shadow-[0_0_20px_rgba(10,102,194,0.28)]',
    textHover: 'group-hover:text-[#38bdf8]',
  },
  instagram: {
    badge: 'border-[#E4405F]/75 bg-[#2d1020] text-[#fb7185]',
    hoverBorder: 'hover:border-[#E4405F]/60',
    hoverGlow: 'hover:shadow-[0_0_20px_rgba(228,64,95,0.28)]',
    textHover: 'group-hover:text-[#fb7185]',
  },
  youtube: {
    badge: 'border-[#FF0000]/70 bg-[#2d0c0c] text-[#f87171]',
    hoverBorder: 'hover:border-[#FF0000]/55',
    hoverGlow: 'hover:shadow-[0_0_20px_rgba(255,0,0,0.25)]',
    textHover: 'group-hover:text-[#f87171]',
  },
};

function getSocialStyle(icon: string, title: string) {
  const key = icon?.trim().toLowerCase() || '';
  if (SOCIAL_STYLE[key]) return SOCIAL_STYLE[key];
  const t = title.toLowerCase();
  if (t.includes('whatsapp')) return SOCIAL_STYLE.whatsapp;
  if (t.includes('telegram')) return SOCIAL_STYLE.telegram;
  if (t.includes('behance')) return SOCIAL_STYLE.behance;
  if (t.includes('facebook')) return SOCIAL_STYLE.facebook;
  if (t.includes('linkedin')) return SOCIAL_STYLE.linkedin;
  if (t.includes('instagram')) return SOCIAL_STYLE.instagram;
  if (t.includes('youtube')) return SOCIAL_STYLE.youtube;
  return {
    badge: 'border-cyan-400/50 bg-cyan-950/60 text-cyan-300',
    hoverBorder: 'hover:border-cyan-400/55',
    hoverGlow: 'hover:shadow-[0_0_20px_rgba(6,182,212,0.24)]',
    textHover: 'group-hover:text-cyan-300',
  };
}

interface ContactSectionProps {
  lang: Lang;
  onOpenCV: () => void;
  settings?: SiteSettings;
  socialLinks?: SiteItemData[];
}

export function ContactSection({ lang, onOpenCV, settings, socialLinks }: ContactSectionProps) {
  const socials = socialLinks ?? DEFAULT_SOCIAL_LINK_ITEMS;
  const publicEmail = settings?.email || PROFILE.email;
  const publicPhone = settings?.phone || PROFILE.phone;
  const publicPhoneIntl = settings?.phoneIntl || PROFILE.phoneIntl;
  const publicWhatsapp = settings?.whatsappUrl || PROFILE.whatsappUrl;
  const publicLocation = lang === 'en' ? settings?.location ?? PROFILE.location : settings?.locationBn ?? PROFILE.locationBn;
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [projectType, setProjectType] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState<'email' | 'whatsapp' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const validate = () => {
    setError(null);
    if (!name.trim()) {
      setError(lang === 'en' ? 'Please enter your name.' : 'অনুগ্রহ করে আপনার নাম লিখুন।');
      return false;
    }
    if (message.trim().length < 8) {
      setError(
        lang === 'en'
          ? 'Please share a short message about your project.'
          : 'অনুগ্রহ করে আপনার প্রজেক্ট সম্পর্কে সংক্ষেপে লিখুন।'
      );
      return false;
    }
    return true;
  };

  const buildText = () =>
    [
      `Name: ${name.trim()}`,
      email.trim() ? `Email: ${email.trim()}` : null,
      projectType.trim() ? `Project Type: ${projectType.trim()}` : null,
      '',
      message.trim(),
    ]
      .filter(Boolean)
      .join('\n');

  const handleSubmitWhatsApp = (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    void submitInquiry({
      name: name.trim(),
      email: email.trim(),
      projectType: projectType.trim(),
      message: message.trim(),
      channel: 'whatsapp',
    }).catch((err) => console.warn('Inquiry log skipped:', err));
    const text = encodeURIComponent(`*New Portfolio Inquiry*\n${buildText()}`);
    setSubmitted('whatsapp');
    window.location.assign(`${publicWhatsapp}?text=${text}`);
  };

  const handleSendEmail = () => {
    if (!validate()) return;
    void submitInquiry({
      name: name.trim(),
      email: email.trim(),
      projectType: projectType.trim(),
      message: message.trim(),
      channel: 'email',
    }).catch((err) => console.warn('Inquiry log skipped:', err));
    const subject = encodeURIComponent(
      `Design Inquiry: ${projectType.trim() || 'Graphic Design'} — ${name.trim()}`
    );
    const body = encodeURIComponent(buildText());
    setSubmitted('email');
    window.location.href = `mailto:${publicEmail}?subject=${subject}&body=${body}`;
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(publicEmail);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2400);
    } catch {
      setCopiedEmail(false);
    }
  };

  return (
    <section id="contact" className="relative overflow-hidden bg-[#050914] py-16 sm:py-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/3 left-1/2 -translate-x-1/2 h-[420px] w-[720px] rounded-full bg-gradient-to-r from-blue-600/18 via-cyan-500/14 to-indigo-600/18 blur-[160px]"
      />

      <div className="relative z-10 mx-auto max-w-5xl px-5 sm:px-6">
        <div className="overflow-hidden rounded-3xl border border-white/15 bg-gradient-to-b from-white/[0.09] via-white/[0.04] to-white/[0.02] shadow-[0_24px_70px_-15px_rgba(0,0,0,0.85)] backdrop-blur-2xl">
          <div className="border-b border-white/10 px-6 py-6 sm:px-10 sm:py-7">
            <h2 className="text-2xl font-extrabold tracking-tight text-white sm:text-4xl">
              {lang === 'en' ? "Let's Contact" : 'যোগাযোগ করুন'}
            </h2>
            <p className="mt-1 text-xs font-medium text-cyan-300/90 sm:text-sm">
              {lang === 'en'
                ? "Let's discuss your next project or ideas."
                : 'যেকোনো প্রজেক্ট বা আইডিয়া নিয়ে সরাসরি কথা বলুন।'}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2">
            {/* Left Form */}
            <div className="border-b border-white/12 p-6 sm:p-9 lg:border-b-0 lg:border-r">
              <div className="mb-6">
                <h3 className="text-lg font-bold text-white">
                  {lang === 'en' ? 'Send a Project Inquiry' : 'প্রজেক্ট ইনকোয়ারি পাঠান'}
                </h3>
                <p className="mt-1 text-xs text-slate-400">
                  {lang === 'en'
                    ? 'Fill out this quick form to message me directly on WhatsApp or Email.'
                    : 'সংক্ষেপে আপনার প্রজেক্টের তথ্য শেয়ার করে হোয়াটসঅ্যাপ বা ইমেইলে পাঠান।'}
                </p>
              </div>

              {submitted ? (
                <div className="rounded-2xl border border-cyan-500/30 bg-cyan-950/25 p-8 text-center">
                  <CheckCircle2 className="mx-auto h-10 w-10 text-cyan-400" aria-hidden="true" />
                  <h4 className="mt-4 text-base font-bold text-white">
                    {submitted === 'whatsapp'
                      ? lang === 'en'
                        ? 'Opening WhatsApp'
                        : 'হোয়াটসঅ্যাপ খুলছে'
                      : lang === 'en'
                        ? 'Opening Email App'
                        : 'ইমেইল অ্যাপ খুলছে'}
                  </h4>
                  <p className="mt-2 text-xs leading-relaxed text-slate-300 sm:text-sm">
                    {lang === 'en'
                      ? `Thank you for reaching out. Your inquiry is ready to send to ${
                          submitted === 'whatsapp' ? publicPhoneIntl : publicEmail
                        }.`
                      : 'ধন্যবাদ! আপনার বার্তাটি পাঠানোর জন্য প্রস্তুত হয়েছে।'}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(null);
                      setName('');
                      setEmail('');
                      setProjectType('');
                      setMessage('');
                    }}
                    className="mt-5 w-full rounded-xl bg-white py-2.5 text-xs font-bold text-slate-950 transition-colors hover:bg-slate-200 cursor-pointer"
                  >
                    {lang === 'en' ? 'Send another inquiry' : 'অন্য আরেকটি বার্তা পাঠান'}
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmitWhatsApp} noValidate className="space-y-4">
                  <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={lang === 'en' ? 'Your Name' : 'আপনার নাম'}
                      aria-label={lang === 'en' ? 'Your Name' : 'আপনার নাম'}
                      required
                      className="w-full rounded-xl border border-white/15 bg-[#02050e] px-4 py-3 text-sm text-white placeholder:text-slate-400 focus:border-cyan-400 focus:outline-none"
                    />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={lang === 'en' ? 'Email Address' : 'ইমেইল ঠিকানা'}
                      aria-label={lang === 'en' ? 'Email Address' : 'ইমেইল ঠিকানা'}
                      className="w-full rounded-xl border border-white/15 bg-[#02050e] px-4 py-3 text-sm text-white placeholder:text-slate-400 focus:border-cyan-400 focus:outline-none"
                    />
                  </div>

                  <input
                    type="text"
                    value={projectType}
                    onChange={(e) => setProjectType(e.target.value)}
                    placeholder={
                      lang === 'en'
                        ? 'Project Type (e.g. Logo, Poster, Social Media Ad)'
                        : 'প্রজেক্ট টাইপ (যেমন লোগো, পোস্টার, সোশ্যাল অ্যাড)'
                    }
                    aria-label={lang === 'en' ? 'Project Type' : 'প্রজেক্ট টাইপ'}
                    className="w-full rounded-xl border border-white/15 bg-[#02050e] px-4 py-3 text-sm text-white placeholder:text-slate-400 focus:border-cyan-400 focus:outline-none"
                  />

                  <textarea
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={
                      lang === 'en' ? 'Your Message...' : 'আপনার বার্তা লিখুন...'
                    }
                    aria-label={lang === 'en' ? 'Your Message' : 'আপনার বার্তা'}
                    required
                    className="w-full resize-none rounded-xl border border-white/15 bg-[#02050e] px-4 py-3 text-sm text-white placeholder:text-slate-400 focus:border-cyan-400 focus:outline-none"
                  />

                  {error && (
                    <p role="alert" className="text-xs font-medium text-rose-400">
                      {error}
                    </p>
                  )}

                  <div className="flex flex-col gap-2.5 sm:flex-row">
                    <button
                      type="submit"
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 via-sky-500 to-cyan-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-cyan-500/20 transition-opacity hover:opacity-95 cursor-pointer"
                    >
                      <FaWhatsapp className="h-4 w-4" aria-hidden="true" />
                      <span>{lang === 'en' ? 'Send on WhatsApp' : 'হোয়াটসঅ্যাপে পাঠান'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleSendEmail}
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.05] px-5 py-3 text-sm font-semibold text-white transition-colors hover:border-cyan-400/50 hover:bg-white/[0.09] cursor-pointer"
                    >
                      <Send className="h-4 w-4" aria-hidden="true" />
                      <span>{lang === 'en' ? 'Email' : 'ইমেইল'}</span>
                    </button>
                  </div>
                </form>
              )}
            </div>

            {/* Right Direct Info & Socials */}
            <div className="flex min-w-0 flex-col justify-between bg-black/25 p-6 sm:p-9 space-y-6">
              <div className="space-y-3.5">
                <div className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.04] p-3.5">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-blue-500/25 bg-blue-500/10 text-blue-400">
                      <Mail className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <span className="block text-[11px] font-medium text-slate-400">
                        {lang === 'en' ? 'Direct Email' : 'সরাসরি ইমেইল'}
                      </span>
                      <a
                        href={`mailto:${publicEmail}`}
                        className="block truncate text-xs sm:text-sm font-semibold text-white hover:text-cyan-300"
                      >
                        {publicEmail}
                      </a>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    aria-label="Copy email address"
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-white/12 bg-slate-900/70 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:border-cyan-400/50 cursor-pointer"
                  >
                    {copiedEmail ? (
                      <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>{copiedEmail ? (lang === 'en' ? 'Copied' : 'কপি') : lang === 'en' ? 'Copy' : 'কপি'}</span>
                  </button>
                </div>

                <a
                  href={`tel:${publicPhoneIntl}`}
                  className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.04] p-3.5 transition-colors hover:border-emerald-500/40"
                >
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-emerald-500/25 bg-emerald-500/10 text-emerald-400">
                    <Phone className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <span className="block text-[11px] font-medium text-slate-400">
                      {lang === 'en' ? 'Call / WhatsApp' : 'কল করুন'}
                    </span>
                    <span className="font-mono-num text-sm font-semibold text-white">
                      {publicPhone}
                    </span>
                  </div>
                </a>

                <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.04] p-3.5">
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-cyan-500/25 bg-cyan-500/10 text-cyan-400">
                    <MapPin className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <span className="block text-[11px] font-medium text-slate-400">
                      {lang === 'en' ? 'Location' : 'অবস্থান'}
                    </span>
                    <span className="text-sm font-semibold text-white">
                      {publicLocation}
                    </span>
                  </div>
                </div>
              </div>

              {/* All Real Social Channels — Smooth Marquee */}
              <div className="min-w-0 border-t border-white/10 pt-5">
                {socials.length > 0 && (() => {
                  const baseHalf = socials.length < 5 ? [...socials, ...socials] : socials;
                  const marqueeSocials = [...baseHalf, ...baseHalf];
                  return (
                    <>
                      <p className="mb-3.5 text-center text-[11px] font-semibold uppercase tracking-[0.24em] text-slate-400/90">
                        {lang === 'en' ? 'Connect With Me' : 'আমার সাথে যুক্ত হোন'}
                      </p>
                      <div className="social-marquee-mask relative -mx-2 overflow-hidden py-1.5 select-none">
                        <div className="marquee-track social-marquee-track items-center">
                          {marqueeSocials.map((s, idx) => {
                            const SocialIcon = SOCIAL_ICON[s.icon] ?? SOCIAL_ICON[s.title];
                            const st = getSocialStyle(s.icon, s.title);
                            return (
                              <a
                                key={`${s.id}-${idx}`}
                                href={s.url || '#'}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={lang === 'en' ? s.title : s.titleBn || s.title}
                                className={`group mx-2 flex shrink-0 items-center gap-2.5 rounded-full border border-white/[0.1] bg-[#0d1424]/80 px-3.5 py-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] transition-all duration-300 hover:bg-[#131c31]/95 ${st.hoverBorder} ${st.hoverGlow}`}
                              >
                                <span
                                  className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md border shadow-inner transition-transform duration-300 group-hover:scale-105 ${st.badge}`}
                                >
                                  {SocialIcon ? (
                                    <SocialIcon className="h-3.5 w-3.5" aria-hidden="true" />
                                  ) : (
                                    <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
                                  )}
                                </span>
                                <span
                                  className={`whitespace-nowrap text-xs sm:text-[13px] font-semibold tracking-tight text-slate-100 transition-colors ${st.textHover}`}
                                >
                                  {lang === 'en' ? s.title : s.titleBn || s.title}
                                </span>
                                <ArrowUpRight
                                  className="h-3 w-3 shrink-0 text-slate-400 opacity-70 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
                                  aria-hidden="true"
                                />
                              </a>
                            );
                          })}
                        </div>
                      </div>
                    </>
                  );
                })()}

                <button
                  type="button"
                  onClick={onOpenCV}
                  className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.05] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:border-cyan-400/50 cursor-pointer"
                >
                  <FileText className="h-4 w-4 text-cyan-400" aria-hidden="true" />
                  <span>{lang === 'en' ? 'Preview & Print CV' : 'সিভি দেখুন ও প্রিন্ট করুন'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
