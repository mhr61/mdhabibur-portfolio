export type Lang = 'en' | 'bn';

export type DesignCategory =
  | 'all'
  | 'printdesign'
  | 'socialmediadesign'
  | 'typography'
  | 'eventbranding';

export interface DesignWork {
  id: string;
  title: string;
  titleBn: string;
  category: Exclude<DesignCategory, 'all'>;
  categoryLabel: string;
  categoryLabelBn: string;
  description: string;
  descriptionBn: string;
  image: string;
  videoUrl?: string;
  tools: string[];
  aspect: 'wide' | 'square';
}

export interface EducationEntry {
  degree: string;
  degreeBn: string;
  institute: string;
  instituteBn: string;
  year: string;
  yearBn: string;
  group?: string;
  groupBn?: string;
  gpa?: string;
  gpaBn?: string;
  note?: string;
  noteBn?: string;
}

export interface SkillItem {
  id: string;
  name: string;
  label: string;
}

export interface ExpertiseItem {
  id: string;
  title: string;
  titleBn: string;
  desc: string;
  descBn: string;
  accent: 'cyan' | 'indigo' | 'blue' | 'purple' | 'teal' | 'amber';
}

export const PROFILE = {
  name: 'Md Habibur Rahman',
  nameBn: 'মোঃ হাবিবুর রহমান',
  fullName: 'Md. Habibur Rahman (Habib)',
  fullNameBn: 'মোঃ হাবিবুর রহমান (হাবিব)',
  role: 'Graphic Designer',
  roleBn: 'গ্রাফিক ডিজাইনার',
  secondaryRoles: ['Brand Identity', 'Print & Social Media', 'Typography', 'Video Editing'],
  secondaryRolesBn: ['ব্র্যান্ড আইডেন্টিটি', 'প্রিন্ট ও সোশ্যাল মিডিয়া', 'টাইপোগ্রাফি', 'ভিডিও এডিটিং'],
  heroLeadLine1: 'I design bold visuals, logos, and brand assets',
  heroLeadLine2: 'that make your message clear and memorable.',
  heroLeadLine1Bn: 'লোগো, পোস্টার ও ব্র্যান্ড আইডেন্টিটি ডিজাইনের মাধ্যমে',
  heroLeadLine2Bn: 'আপনার বার্তাকে করি স্পষ্ট ও আকর্ষণীয়।',
  summary:
    'Graphic Designer with hands-on experience in branding, print design, social media posters, typography, logos, and multimedia production. Based in Comilla, Bangladesh, serving brands and creators with clarity and craft.',
  summaryBn:
    'ব্র্যান্ডিং, প্রিন্ট ডিজাইন, সোশ্যাল মিডিয়া পোস্টার, টাইপোগ্রাফি, লোগো ও মাল্টিমিডিয়া প্রোডাকশনে দক্ষ গ্রাফিক ডিজাইনার। স্পষ্টতা ও নান্দনিকতার সাথে কাজ করছি ব্র্যান্ড ও ক্রিয়েটরদের জন্য।',
  location: 'Shovarampur, Burichong, Comilla',
  locationBn: 'শোভারামপুর, বুড়িচং, কুমিল্লা',
  phone: '01622005677',
  phoneIntl: '+8801622005677',
  email: 'communicate.habib@gmail.com',
  whatsappUrl: 'https://wa.me/8801622005677',
  behanceUrl: 'https://www.behance.net/mdhabiburrahman256',
  portrait: '/assets/aistudio/image1788401903_763fff2c.jpg',
  logoImage: '/assets/habib/habibur-favicon.png',
  logoPng: '/assets/habib/habibur-logo.png',
  logoMarkPng: '/assets/habib/habibur-logo-mark.png',
  stats: [
    { value: '10+', label: 'Completed Projects', labelBn: 'সম্পন্ন প্রজেক্ট' },
    { value: '1+', label: 'Years Experience', labelBn: 'বছরের অভিজ্ঞতা' },
    { value: '1000+', label: 'Books Collected', labelBn: 'ব্যক্তিগত বই সংগ্রহ' },
  ],
  personalDetailsEn: [
    { label: 'Name', value: 'Md. Habibur Rahman (Habib)' },
    { label: 'Hobbies', value: 'Reading books, writing poetry & stories, and analyzing history.' },
    {
      label: 'Social & Volunteer Work',
      value:
        'Associated with Bangladesh Islami Chhatrashibir. Volunteer for non-political organizations including As-Sunnah Foundation, and ambassador for SEAN Publication and other publications.',
    },
  ],
  personalDetailsBn: [
    { label: 'নাম', value: 'মোঃ হাবিবুর রহমান (হাবিব)' },
    { label: 'শখ', value: 'বই পড়া, কবিতা ও গল্প লেখা এবং ইতিহাস বিশ্লেষণ করা।' },
    {
      label: 'সামাজিক ও সাংগঠনিক কাজ',
      value:
        'বর্তমানে বাংলাদেশ ইসলামী ছাত্রশিবির-এর সাথে যুক্ত। পাশাপাশি আস-সুন্নাহ ফাউন্ডেশন সহ বিভিন্ন অরাজনৈতিক সংগঠনের স্বেচ্ছাসেবক এবং সিয়ান পাবলিকেশন সহ কয়েকটি পাবলিকেশনের এম্বাসেডর হিসেবে দায়িত্ব পালন করছি।',
    },
  ],
};

export const SKILLS: SkillItem[] = [
  { id: 'ai', name: 'Adobe Illustrator', label: 'Ai' },
  { id: 'ps', name: 'Adobe Photoshop', label: 'Ps' },
  { id: 'pr', name: 'Premiere Pro', label: 'Pr' },
  { id: 'ae', name: 'After Effects', label: 'Ae' },
  { id: 'canva', name: 'Canva', label: 'C' },
  { id: 'capcut', name: 'CapCut', label: 'Cc' },
  { id: 'office', name: 'MS Office', label: 'Ms' },
];

export const DESIGN_WORKS: DesignWork[] = [
  {
    id: 'print-1',
    title: 'Print Design Collection',
    titleBn: 'প্রিন্ট ডিজাইন কালেকশন',
    category: 'printdesign',
    categoryLabel: 'Print Design',
    categoryLabelBn: 'প্রিন্ট ডিজাইন',
    description: 'Posters, banners, visiting cards, and campaign print collateral prepared for commercial production.',
    descriptionBn: 'পোস্টার, ব্যানার, ভিজিটিং কার্ড সহ সকল প্রকার প্রিন্ট ডিজাইন।',
    image: '/src/assets/habib/print-cover.jpg',
    tools: ['Adobe Illustrator', 'Adobe Photoshop'],
    aspect: 'wide',
  },
  {
    id: 'print-2',
    title: 'Poster & Banner Artwork',
    titleBn: 'পোস্টার ও ব্যানার আর্টওয়ার্ক',
    category: 'printdesign',
    categoryLabel: 'Print Design',
    categoryLabelBn: 'প্রিন্ট ডিজাইন',
    description: 'Clean typographic hierarchy and print-ready layout balancing readability with strong visual presence.',
    descriptionBn: 'স্পষ্ট টাইপোগ্রাফি ও প্রিন্ট-রেডি ব্যালান্সড লেআউট ডিজাইন।',
    image: '/src/assets/habib/print-work.jpg',
    tools: ['Adobe Illustrator', 'Adobe Photoshop'],
    aspect: 'wide',
  },
  {
    id: 'social-1',
    title: 'Social Media Poster Collection',
    titleBn: 'সোশ্যাল মিডিয়া পোস্টার কালেকশন',
    category: 'socialmediadesign',
    categoryLabel: 'Social Media Design',
    categoryLabelBn: 'সোশ্যাল মিডিয়া ডিজাইন',
    description: 'High-contrast social media posters and promotional ad creatives built to stand out across feeds.',
    descriptionBn: 'সোশ্যাল মিডিয়া পোস্টার ডিজাইন ও অ্যাড ডিজাইন সমগ্র।',
    image: '/src/assets/habib/social-cover.jpg',
    tools: ['Adobe Photoshop', 'Canva'],
    aspect: 'wide',
  },
  {
    id: 'social-2',
    title: 'Campaign Social Ad Creative',
    titleBn: 'ক্যাম্পেইন সোশ্যাল অ্যাড ক্রিয়েটিভ',
    category: 'socialmediadesign',
    categoryLabel: 'Social Media Design',
    categoryLabelBn: 'সোশ্যাল মিডিয়া ডিজাইন',
    description: 'Eye-catching digital promotional artwork designed for audience engagement and clear messaging.',
    descriptionBn: 'আকর্ষণীয় ডিজিটাল প্রোমোশনাল পোস্টার ও অ্যাড ক্রিয়েটিভ।',
    image: '/src/assets/habib/social-work.jpg',
    tools: ['Adobe Photoshop', 'Adobe Illustrator'],
    aspect: 'square',
  },
  {
    id: 'typo-1',
    title: 'Typography & Calligraphy Series',
    titleBn: 'টাইপোগ্রাফি ও ক্যালিগ্রাফি সিরিজ',
    category: 'typography',
    categoryLabel: 'Typography & Logo',
    categoryLabelBn: 'টাইপোগ্রাফি ও লোগো',
    description: 'Custom lettering, expressive Bangla typography, calligraphy, and brand wordmark explorations.',
    descriptionBn: 'টাইপোগ্রাফি, ক্যালিগ্রাফি ও লোগো ডিজাইন সমগ্র।',
    image: '/src/assets/habib/typography-cover.jpg',
    tools: ['Adobe Illustrator', 'Adobe Photoshop'],
    aspect: 'wide',
  },
  {
    id: 'typo-2',
    title: 'Habib Graphics Official Logo',
    titleBn: 'হাবিব গ্রাফিক্স অফিসিয়াল লোগো',
    category: 'typography',
    categoryLabel: 'Typography & Logo',
    categoryLabelBn: 'টাইপোগ্রাফি ও লোগো',
    description: 'Signature monogram and brand mark crafted for Habib Graphics visual identity.',
    descriptionBn: 'হাবিব গ্রাফিক্সের নিজস্ব ব্র্যান্ড আইডেন্টিটি ও অফিসিয়াল লোগো।',
    image: '/src/assets/habib/logo.jpg',
    tools: ['Adobe Illustrator'],
    aspect: 'square',
  },
  {
    id: 'typo-3',
    title: 'HABIBUR Signature Typography Logo',
    titleBn: 'HABIBUR সিগনেচার টাইপোগ্রাফি লোগো',
    category: 'typography',
    categoryLabel: 'Typography & Logo',
    categoryLabelBn: 'টাইপোগ্রাফি ও লোগো',
    description: 'Custom expressive wordmark logo for Md. Habibur Rahman featuring bold rounded letterforms and heart accent.',
    descriptionBn: 'মোঃ হাবিবুর রহমানের কাস্টম টাইপোগ্রাফি লোগো—বোল্ড রাউন্ডেড লেটারিং ও হার্ট অ্যাকসেন্টসহ আধুনিক ওয়ার্ডমার্ক।',
    image: '/assets/habib/habibur-typo-card.png',
    tools: ['Adobe Illustrator'],
    aspect: 'square',
  },
];

export const EXPERTISE_ITEMS: ExpertiseItem[] = [
  {
    id: 'srv-1',
    accent: 'cyan',
    title: 'Graphic & Branding Design',
    titleBn: 'গ্রাফিক্স ও ব্র্যান্ডিং ডিজাইন',
    desc: 'Logo design, brand identities, banners, posters, flyers, and eye-catching visual systems for businesses.',
    descBn: 'লোগো ডিজাইন, ব্যানার, পোস্টার, ফ্লায়ার এবং সোশ্যাল মিডিয়া পোস্ট ডিজাইন সহ আকর্ষণীয় সব ভিজ্যুয়াল কন্টেন্ট।',
  },
  {
    id: 'srv-2',
    accent: 'blue',
    title: 'Print Design',
    titleBn: 'প্রিন্ট ডিজাইন',
    desc: 'Print-ready posters, event banners, visiting cards, book covers, and flyers built with crisp layout precision.',
    descBn: 'পোস্টার, ইভেন্ট ব্যানার, ভিজিটিং কার্ড, বুক কভার ও ফ্লায়ার সহ সকল প্রকার প্রিন্ট ডিজাইন।',
  },
  {
    id: 'srv-3',
    accent: 'indigo',
    title: 'Social Media Creatives',
    titleBn: 'সোশ্যাল মিডিয়া ক্রিয়েটিভস',
    desc: 'Scroll-stopping Facebook, Instagram, and ad campaign posters tailored for high clarity and engagement.',
    descBn: 'ফেসবুক, ইনস্টাগ্রাম ও বিজ্ঞাপন ক্যাম্পেইনের জন্য আকর্ষণীয় পোস্টার ও ভিজ্যুয়াল কন্টেন্ট।',
  },
  {
    id: 'srv-4',
    accent: 'purple',
    title: 'Typography & Logo Design',
    titleBn: 'টাইপোগ্রাফি ও লোগো ডিজাইন',
    desc: 'Custom Bangla & English typography, expressive calligraphy, and clean memorable brand marks.',
    descBn: 'বাংলা ও ইংরেজি টাইপোগ্রাফি, ক্যালিগ্রাফি এবং আকর্ষণীয় লোগো ডিজাইন।',
  },
  {
    id: 'srv-5',
    accent: 'teal',
    title: 'Video Editing & Motion',
    titleBn: 'ভিডিও এডিটিং ও মোশন',
    desc: 'Professional video editing, reels, and shorts creation using Premiere Pro, After Effects, and CapCut.',
    descBn: 'প্রিমিয়ার প্রো ও আফটার ইফেক্টস এর মাধ্যমে প্রফেশনাল ভিডিও এডিটিং, রিলস এবং শর্টস তৈরি।',
  },
  {
    id: 'srv-6',
    accent: 'amber',
    title: 'Social Media Marketing',
    titleBn: 'সোশ্যাল মিডিয়া মার্কেটিং',
    desc: 'Effective promotion and marketing of your brand or business through Meta Ads and social strategies.',
    descBn: 'মেটা অ্যাডস ও সোশ্যাল মিডিয়া স্ট্র্যাটেজির মাধ্যমে আপনার ব্র্যান্ড বা ব্যবসার সঠিক প্রচার ও প্রসার।',
  },
];

export const EDUCATION_ACADEMIC: EducationEntry[] = [
  {
    degree: 'Fazil (Honours)',
    degreeBn: 'ফাযিল (Honours)',
    institute: 'Sultanpur Kamil Madrasah',
    instituteBn: 'সুলতানপুর কামিল মাদ্রাসা',
    year: 'Running',
    yearBn: 'চলমান',
    group: 'Group: Humanities',
    groupBn: 'বিভাগ: মানবিক',
  },
  {
    degree: 'Alim (HSC)',
    degreeBn: 'আলিম (HSC)',
    institute: 'Sultanpur Kamil Madrasah',
    instituteBn: 'সুলতানপুর কামিল মাদ্রাসা',
    year: '2025',
    yearBn: '২০২৫',
    group: 'Group: Humanities',
    groupBn: 'বিভাগ: মানবিক',
    gpa: 'GPA: 5.00',
    gpaBn: 'জিপিএ: 5.00',
  },
  {
    degree: 'Dakhil (SSC)',
    degreeBn: 'দাখিল (SSC)',
    institute: 'Bharella Shah Israil Kamil Madrasah',
    instituteBn: 'ভারেল্লা শাহ ইসরাঈল কামিল মাদ্রাসা',
    year: '2023',
    yearBn: '২০২৩',
    group: 'Group: Science',
    groupBn: 'বিভাগ: বিজ্ঞান',
    gpa: 'GPA: 4.89',
    gpaBn: 'জিপিএ: 4.89',
    note: 'Achievement of Upazila Meritorious Student Award.',
    noteBn: 'উপজেলা মেধাবী শিক্ষার্থী অ্যাওয়ার্ড অর্জন।',
  },
];

export const EDUCATION_COURSES: EducationEntry[] = [
  {
    degree: 'Graphics Design',
    degreeBn: 'গ্রাফিক্স ডিজাইন',
    institute: 'As-Sunnah Skill Development Institute',
    instituteBn: 'আস-সুন্নাহ স্কিল ডেভেলপমেন্ট ইনস্টিটিউট',
    year: '2026',
    yearBn: '২০২৬',
  },
  {
    degree: 'Video Editing',
    degreeBn: 'ভিডিও এডিটিং',
    institute: 'As-Sunnah Skill Development Institute',
    instituteBn: 'আস-সুন্নাহ স্কিল ডেভেলপমেন্ট ইনস্টিটিউট',
    year: '2026',
    yearBn: '২০২৬',
  },
  {
    degree: 'Social Media Marketing (Meta Marketing)',
    degreeBn: 'সোশ্যাল মিডিয়া মার্কেটিং (Meta Marketing)',
    institute: 'As-Sunnah Skill Development Institute',
    instituteBn: 'আস-সুন্নাহ স্কিল ডেভেলপমেন্ট ইনস্টিটিউট',
    year: '2026',
    yearBn: '২০২৬',
  },
  {
    degree: 'Creative AI',
    degreeBn: 'ক্রিয়েটিভ AI',
    institute: 'As-Sunnah Skill Development Institute',
    instituteBn: 'আস-সুন্নাহ স্কিল ডেভেলপমেন্ট ইনস্টিটিউট',
    year: '2026',
    yearBn: '২০২৬',
  },
  {
    degree: 'MS Office',
    degreeBn: 'MS Office',
    institute: 'As-Sunnah Skill Development Institute',
    instituteBn: 'আস-সুন্নাহ স্কিল ডেভেলপমেন্ট ইনস্টিটিউট',
    year: '2026',
    yearBn: '২০২৬',
  },
];

export const SOCIAL_LINKS = [
  { name: 'WhatsApp', url: 'https://wa.me/8801622005677', primary: true },
  { name: 'Telegram', url: 'https://t.me/mdhabiburrahman61', primary: true },
  { name: 'Behance', url: 'https://www.behance.net/mdhabiburrahman256', primary: false },
  { name: 'Facebook Page', url: 'https://facebook.com/habibgraphic', primary: false },
  { name: 'Facebook', url: 'https://facebook.com/mdhabiburrahman61', primary: false },
  { name: 'LinkedIn', url: 'https://www.linkedin.com/in/mdhabiburrahman61', primary: false },
  { name: 'Instagram', url: 'https://instagram.com/habibur.61', primary: false },
  { name: 'YouTube', url: 'https://www.youtube.com/@mdhabiburrahmansiam', primary: false },
];

export const USEFUL_LINKS = [
  { label: 'Boipiyon Bookshop', labelBn: 'বইপিয়ন বুকশপ', url: 'https://www.facebook.com/boipiyonbookshop/' },
  { label: 'As-Sunnah Foundation', labelBn: 'আস-সুন্নাহ ফাউন্ডেশন', url: 'https://assunnahfoundation.org/' },
  {
    label: 'As-Sunnah Skill Development Institute',
    labelBn: 'আস-সুন্নাহ স্কিল ডেভেলপমেন্ট ইনস্টিটিউট',
    url: 'https://www.assunnahskill.com/',
  },
];

export type SiteItemKind =
  | 'process'
  | 'faq'
  | 'useful_link'
  | 'social_link'
  | 'personal_detail';

export type SiteItemAccent = 'cyan' | 'blue' | 'indigo' | 'purple' | 'teal' | 'amber';

export interface SiteItemData {
  id: string;
  kind: SiteItemKind;
  title: string;
  titleBn: string;
  body: string;
  bodyBn: string;
  url: string;
  icon: string;
  accent: SiteItemAccent;
  meta: string;
  order: number;
}

export const DEFAULT_PROCESS_STEPS: SiteItemData[] = [
  {
    id: 'proc-1',
    kind: 'process',
    meta: '01',
    icon: 'chat',
    accent: 'cyan',
    title: 'Brief & Discovery',
    titleBn: 'ব্রিফ ও আলোচনা',
    body: 'We discuss your goal, audience, references, and deadline so every visual decision starts with clarity.',
    bodyBn: 'আপনার লক্ষ্য, দর্শক, রেফারেন্স ও সময়সীমা নিয়ে আলোচনা করে প্রতিটি ডিজাইনের পরিষ্কার ভিত্তি তৈরি করা হয়।',
    url: '',
    order: 0,
  },
  {
    id: 'proc-2',
    kind: 'process',
    meta: '02',
    icon: 'lightbulb',
    accent: 'blue',
    title: 'Concept & Design',
    titleBn: 'কনসেপ্ট ও ডিজাইন',
    body: 'I craft strong visual concepts pairing balanced typography, layout, color, and storytelling.',
    bodyBn: 'ভারসাম্যপূর্ণ টাইপোগ্রাফি, লেআউট, রঙ ও গল্পের সমন্বয়ে আকর্ষণীয় ভিজ্যুয়াল কনসেপ্ট তৈরি করা হয়।',
    url: '',
    order: 1,
  },
  {
    id: 'proc-3',
    kind: 'process',
    meta: '03',
    icon: 'sliders',
    accent: 'indigo',
    title: 'Review & Refine',
    titleBn: 'রিভিউ ও পরিমার্জন',
    body: 'You review the draft and share feedback. I fine-tune details until the design feels just right.',
    bodyBn: 'খসড়া দেখে আপনার মতামত দিলে প্রয়োজনীয় পরিবর্তন ও সূক্ষ্ম পরিমার্জন করে কাজটি নিখুঁত করা হয়।',
    url: '',
    order: 2,
  },
  {
    id: 'proc-4',
    kind: 'process',
    meta: '04',
    icon: 'rocket',
    accent: 'teal',
    title: 'Final Delivery',
    titleBn: 'ফাইনাল ডেলিভারি',
    body: 'Receive high-resolution, print-ready or social-ready exports along with organized files ready to publish.',
    bodyBn: 'প্রিন্ট বা সোশ্যাল মিডিয়ার উপযোগী হাই-রেজোলিউশন ফাইল ও গুছানো সোর্স ফাইল সময়মতো বুঝিয়ে দেওয়া হয়।',
    url: '',
    order: 3,
  },
];

export const DEFAULT_FAQS: SiteItemData[] = [
  {
    id: 'faq-1',
    kind: 'faq',
    title: 'What types of design & media projects do you take on?',
    titleBn: 'আপনি কোন ধরনের ডিজাইন ও মিডিয়া কাজ করেন?',
    body: 'I work on brand identity and logo design, print materials (posters, banners, flyers, brochures), social media creatives, Bengali & English typography, video editing, and motion graphics.',
    bodyBn: 'আমি লোগো ও ব্র্যান্ড আইডেন্টিটি, প্রিন্ট ডিজাইন (পোস্টার, ব্যানার, ফ্লায়ার, ব্রোশিওর), সোশ্যাল মিডিয়া ডিজাইন, বাংলা ও ইংরেজি টাইপোগ্রাফি, ভিডিও এডিটিং এবং মোশন গ্রাফিক্স নিয়ে কাজ করি।',
    url: '',
    icon: '',
    accent: 'cyan',
    meta: '',
    order: 0,
  },
  {
    id: 'faq-2',
    kind: 'faq',
    title: 'How long does a typical project take?',
    titleBn: 'একটি প্রজেক্ট শেষ করতে সাধারণত কত সময় লাগে?',
    body: 'Social media posts and single posters are usually delivered within 1–2 days. Full brand identities, print layouts, or edited videos take 3–7 days depending on scope and revisions.',
    bodyBn: 'সোশ্যাল মিডিয়া পোস্টার বা একক ডিজাইন সাধারণত ১–২ দিনে ডেলিভারি দেওয়া হয়। পূর্ণাঙ্গ ব্র্যান্ড আইডেন্টিটি, প্রিন্ট লেআউট বা ভিডিও এডিটিংয়ে কাজের পরিধি অনুযায়ী ৩–৭ দিন সময় লাগে।',
    url: '',
    icon: '',
    accent: 'cyan',
    meta: '',
    order: 1,
  },
  {
    id: 'faq-3',
    kind: 'faq',
    title: 'What file formats will I receive?',
    titleBn: 'কাজ শেষে আমি কী কী ফাইল ফরম্যাট পাব?',
    body: 'You receive ready-to-use high-resolution PNG/JPG files for digital use, CMYK print-ready PDFs for printing, and editable source files (AI, PSD, or project files) when requested.',
    bodyBn: 'ডিজিটাল ব্যবহারের জন্য হাই-রেজোলিউশন PNG/JPG, প্রিন্টের জন্য CMYK প্রিন্ট-রেডি PDF এবং প্রয়োজনে এডিটেবল সোর্স ফাইল (AI, PSD বা প্রজেক্ট ফাইল) সরবরাহ করা হয়।',
    url: '',
    icon: '',
    accent: 'cyan',
    meta: '',
    order: 2,
  },
  {
    id: 'faq-4',
    kind: 'faq',
    title: 'Can I request revisions after the first draft?',
    titleBn: 'প্রথম খসড়া দেখার পর কি পরিবর্তনের সুযোগ থাকে?',
    body: 'Yes. Collaborative feedback is part of the workflow—I refine colors, typography, layout, and pacing based on your notes so the final result fits your brand cleanly.',
    bodyBn: 'অবশ্যই। আপনার মতামত অনুযায়ী রঙ, টাইপোগ্রাফি, লেআউট ও অন্যান্য সূক্ষ্ম বিষয় পরিমার্জন করে কাজটি আপনার পছন্দমতো প্রস্তুত করা হয়।',
    url: '',
    icon: '',
    accent: 'cyan',
    meta: '',
    order: 3,
  },
  {
    id: 'faq-5',
    kind: 'faq',
    title: 'How can I start a project with you?',
    titleBn: 'আপনার সাথে নতুন কাজ কীভাবে শুরু করব?',
    body: 'Send a brief message via WhatsApp or Email using the contact form below with your project type, preferred style, and deadline. I will reply quickly with next steps.',
    bodyBn: 'নিচের কনট্যাক্ট ফর্ম থেকে WhatsApp বা ইমেইলের মাধ্যমে আপনার কাজের ধরন, পছন্দের স্টাইল ও সময়সীমা জানিয়ে মেসেজ করুন। আমি দ্রুত পরবর্তী ধাপ জানিয়ে যোগাযোগ করব।',
    url: '',
    icon: '',
    accent: 'cyan',
    meta: '',
    order: 4,
  },
];

export const DEFAULT_USEFUL_LINK_ITEMS: SiteItemData[] = USEFUL_LINKS.map((item, i) => ({
  id: `ulink-${i + 1}`,
  kind: 'useful_link',
  title: item.label,
  titleBn: item.labelBn,
  body: '',
  bodyBn: '',
  url: item.url,
  icon: 'link',
  accent: 'cyan',
  meta: '',
  order: i,
}));

const SOCIAL_ICON_KEY: Record<string, string> = {
  WhatsApp: 'whatsapp',
  Telegram: 'telegram',
  Behance: 'behance',
  'Facebook Page': 'facebook',
  Facebook: 'facebook',
  LinkedIn: 'linkedin',
  Instagram: 'instagram',
  YouTube: 'youtube',
};

export const DEFAULT_SOCIAL_LINK_ITEMS: SiteItemData[] = SOCIAL_LINKS.map((s, i) => ({
  id: `soc-${i + 1}`,
  kind: 'social_link',
  title: s.name,
  titleBn: s.name,
  body: '',
  bodyBn: '',
  url: s.url,
  icon: SOCIAL_ICON_KEY[s.name] ?? 'link',
  accent: 'cyan',
  meta: '',
  order: i,
}));

export const DEFAULT_PERSONAL_DETAIL_ITEMS: SiteItemData[] = PROFILE.personalDetailsEn.map(
  (item, i) => ({
    id: `pdet-${i + 1}`,
    kind: 'personal_detail',
    title: item.label,
    titleBn: PROFILE.personalDetailsBn[i]?.label ?? item.label,
    body: item.value,
    bodyBn: PROFILE.personalDetailsBn[i]?.value ?? item.value,
    url: '',
    icon: '',
    accent: 'cyan',
    meta: '',
    order: i,
  })
);

