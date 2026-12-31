import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  DEFAULT_FAQS,
  DEFAULT_PERSONAL_DETAIL_ITEMS,
  DEFAULT_PROCESS_STEPS,
  DEFAULT_SOCIAL_LINK_ITEMS,
  DEFAULT_USEFUL_LINK_ITEMS,
  DESIGN_WORKS,
  EDUCATION_ACADEMIC,
  EDUCATION_COURSES,
  EXPERTISE_ITEMS,
  PROFILE,
  SKILLS,
  type DesignCategory,
  type DesignWork,
  type EducationEntry,
  type ExpertiseItem,
  type SiteItemAccent,
  type SiteItemData,
  type SiteItemKind,
  type SkillItem,
} from '../data/profileData';

export type { SiteItemAccent, SiteItemData, SiteItemKind };
import { db, handleFirestoreError, OperationType } from './firebase';
import {
  MAX_MEDIA_BYTES,
  MAX_MEDIA_DATA_URL_LEN,
  registerMediaItem,
  registerMediaItems,
  unregisterMediaItem,
  type SupportedImageMime,
} from './mediaUtils';
import { getPublicationDomain, isSafeHttpUrl } from './publicationUtils';
import { getAutoVideoThumbnail } from './videoUtils';

export interface SiteSettings {
  name: string;
  nameBn: string;
  fullName: string;
  fullNameBn: string;
  role: string;
  roleBn: string;
  heroLeadLine1: string;
  heroLeadLine2: string;
  heroLeadLine1Bn: string;
  heroLeadLine2Bn: string;
  summary: string;
  summaryBn: string;
  location: string;
  locationBn: string;
  phone: string;
  phoneIntl: string;
  email: string;
  whatsappUrl: string;
  behanceUrl: string;
  portrait: string;
  logoImage: string;
  logoPng: string;
  logoMarkPng: string;
  stat1Value: string;
  stat1Label: string;
  stat1LabelBn: string;
  stat2Value: string;
  stat2Label: string;
  stat2LabelBn: string;
  stat3Value: string;
  stat3Label: string;
  stat3LabelBn: string;
  worksInitialized?: boolean;
}

export interface WorkItemWithOrder extends DesignWork {
  order: number;
}

export interface ServiceItemWithOrder extends ExpertiseItem {
  order: number;
}

export interface SkillItemWithOrder extends SkillItem {
  order: number;
}

export interface EducationItemWithOrder extends EducationEntry {
  id: string;
  kind: 'academic' | 'course';
  order: number;
}

export type PublicationKind = 'article' | 'interview' | 'book_review';

export interface PublicationItem {
  id: string;
  kind: PublicationKind;
  title: string;
  titleBn: string;
  url: string;
  source: string;
  excerpt: string;
  excerptBn: string;
  image: string;
  publishedDate: string;
  order: number;
}

export type InquiryStatus = 'new' | 'read' | 'replied';

export interface InquiryRecord {
  id: string;
  name: string;
  email: string;
  projectType: string;
  message: string;
  channel: 'whatsapp' | 'email';
  status: InquiryStatus;
  createdAtMs: number;
}

export interface MediaAsset {
  id: string;
  title: string;
  dataUrl: string;
  mimeType: SupportedImageMime;
  width: number;
  height: number;
  sizeBytes: number;
  createdAtMs: number;
}

export interface PublicPortfolioData {
  settings: SiteSettings;
  works: WorkItemWithOrder[];
  services: ServiceItemWithOrder[];
  skills: SkillItemWithOrder[];
  educationAcademic: EducationItemWithOrder[];
  educationCourses: EducationItemWithOrder[];
  publications: PublicationItem[];
  media: MediaAsset[];
  processSteps: SiteItemData[];
  faqs: SiteItemData[];
  usefulLinks: SiteItemData[];
  socialLinks: SiteItemData[];
  personalDetails: SiteItemData[];
  isFromCloud: boolean;
}

function safeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

function sanitizeId(raw: string, prefix: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 128);
  return cleaned || safeId(prefix);
}

function clampStr(val: string | undefined, max: number): string {
  return (val ?? '').trim().slice(0, max);
}

function clampOrder(val: number | undefined): number {
  const n = Number.isFinite(val) ? Number(val) : 0;
  return Math.max(0, Math.min(10000, Math.round(n)));
}

const VALID_ACCENTS: ExpertiseItem['accent'][] = [
  'cyan',
  'blue',
  'indigo',
  'purple',
  'teal',
  'amber',
];

export function getDefaultSettings(): SiteSettings {
  return {
    name: PROFILE.name,
    nameBn: PROFILE.nameBn,
    fullName: PROFILE.fullName,
    fullNameBn: PROFILE.fullNameBn,
    role: PROFILE.role,
    roleBn: PROFILE.roleBn,
    heroLeadLine1: PROFILE.heroLeadLine1,
    heroLeadLine2: PROFILE.heroLeadLine2,
    heroLeadLine1Bn: PROFILE.heroLeadLine1Bn,
    heroLeadLine2Bn: PROFILE.heroLeadLine2Bn,
    summary: PROFILE.summary,
    summaryBn: PROFILE.summaryBn,
    location: PROFILE.location,
    locationBn: PROFILE.locationBn,
    phone: PROFILE.phone,
    phoneIntl: PROFILE.phoneIntl,
    email: PROFILE.email,
    whatsappUrl: PROFILE.whatsappUrl,
    behanceUrl: PROFILE.behanceUrl,
    portrait: PROFILE.portrait,
    logoImage: PROFILE.logoImage,
    logoPng: PROFILE.logoPng,
    logoMarkPng: PROFILE.logoMarkPng,
    stat1Value: PROFILE.stats[0]?.value ?? '10+',
    stat1Label: PROFILE.stats[0]?.label ?? 'Completed Projects',
    stat1LabelBn: PROFILE.stats[0]?.labelBn ?? 'সম্পন্ন প্রজেক্ট',
    stat2Value: PROFILE.stats[1]?.value ?? '1+',
    stat2Label: PROFILE.stats[1]?.label ?? 'Years Experience',
    stat2LabelBn: PROFILE.stats[1]?.labelBn ?? 'বছরের অভিজ্ঞতা',
    stat3Value: PROFILE.stats[2]?.value ?? '1000+',
    stat3Label: PROFILE.stats[2]?.label ?? 'Books Collected',
    stat3LabelBn: PROFILE.stats[2]?.labelBn ?? 'ব্যক্তিগত বই সংগ্রহ',
  };
}

export function getDefaultPortfolio(): PublicPortfolioData {
  return {
    settings: getDefaultSettings(),
    works: DESIGN_WORKS.map((w, i) => ({ ...w, order: i })),
    services: EXPERTISE_ITEMS.map((s, i) => ({ ...s, order: i })),
    skills: SKILLS.map((sk, i) => ({ ...sk, order: i })),
    educationAcademic: EDUCATION_ACADEMIC.map((e, i) => ({
      ...e,
      id: `acad-${i + 1}`,
      kind: 'academic',
      order: i,
    })),
    educationCourses: EDUCATION_COURSES.map((c, i) => ({
      ...c,
      id: `course-${i + 1}`,
      kind: 'course',
      order: i,
    })),
    publications: [],
    media: [],
    processSteps: DEFAULT_PROCESS_STEPS,
    faqs: DEFAULT_FAQS,
    usefulLinks: DEFAULT_USEFUL_LINK_ITEMS,
    socialLinks: DEFAULT_SOCIAL_LINK_ITEMS,
    personalDetails: DEFAULT_PERSONAL_DETAIL_ITEMS,
    isFromCloud: false,
  };
}

function normalizeSettingsPayload(settings: SiteSettings) {
  return {
    name: clampStr(settings.name, 120) || PROFILE.name,
    nameBn: clampStr(settings.nameBn, 120) || PROFILE.nameBn,
    fullName: clampStr(settings.fullName, 160) || PROFILE.fullName,
    fullNameBn: clampStr(settings.fullNameBn, 160) || PROFILE.fullNameBn,
    role: clampStr(settings.role, 160) || PROFILE.role,
    roleBn: clampStr(settings.roleBn, 160) || PROFILE.roleBn,
    heroLeadLine1: clampStr(settings.heroLeadLine1, 240),
    heroLeadLine2: clampStr(settings.heroLeadLine2, 240),
    heroLeadLine1Bn: clampStr(settings.heroLeadLine1Bn, 240),
    heroLeadLine2Bn: clampStr(settings.heroLeadLine2Bn, 240),
    summary: clampStr(settings.summary, 2000),
    summaryBn: clampStr(settings.summaryBn, 2000),
    location: clampStr(settings.location, 240),
    locationBn: clampStr(settings.locationBn, 240),
    phone: clampStr(settings.phone, 60),
    phoneIntl: clampStr(settings.phoneIntl, 60),
    email: clampStr(settings.email, 200) || PROFILE.email,
    whatsappUrl: clampStr(settings.whatsappUrl, 500),
    behanceUrl: clampStr(settings.behanceUrl, 500),
    portrait: clampStr(settings.portrait, 1000),
    logoImage: clampStr(settings.logoImage, 1000),
    logoPng: clampStr(settings.logoPng, 1000),
    logoMarkPng: clampStr(settings.logoMarkPng, 1000),
    stat1Value: clampStr(settings.stat1Value, 40),
    stat1Label: clampStr(settings.stat1Label, 120),
    stat1LabelBn: clampStr(settings.stat1LabelBn, 120),
    stat2Value: clampStr(settings.stat2Value, 40),
    stat2Label: clampStr(settings.stat2Label, 120),
    stat2LabelBn: clampStr(settings.stat2LabelBn, 120),
    stat3Value: clampStr(settings.stat3Value, 40),
    stat3Label: clampStr(settings.stat3Label, 120),
    stat3LabelBn: clampStr(settings.stat3LabelBn, 120),
    updatedAt: serverTimestamp(),
  };
}

function normalizeWorkPayload(work: Omit<WorkItemWithOrder, 'id'>) {
  const category: Exclude<DesignCategory, 'all'> =
    work.category === 'socialmediadesign' ||
    work.category === 'typography' ||
    work.category === 'eventbranding'
      ? work.category
      : 'printdesign';
  const categoryLabels: Record<Exclude<DesignCategory, 'all'>, { en: string; bn: string }> = {
    printdesign: { en: 'Print Design', bn: 'প্রিন্ট ডিজাইন' },
    socialmediadesign: { en: 'Social Media Design', bn: 'সোশ্যাল মিডিয়া ডিজাইন' },
    typography: { en: 'Typography & Logo', bn: 'টাইপোগ্রাফি ও লোগো' },
    eventbranding: { en: 'Event Branding', bn: 'ইভেন্ট ব্র্যান্ডিং' },
  };
  const label = categoryLabels[category];
  const title = clampStr(work.title, 200) || 'Untitled Work';
  const rawVideoUrl = clampStr(work.videoUrl, 1000);
  const videoUrl = rawVideoUrl && isSafeHttpUrl(rawVideoUrl) ? rawVideoUrl : '';
  const rawImage = clampStr(work.image, 1000);
  const image = rawImage || getAutoVideoThumbnail(videoUrl) || (videoUrl ? '' : PROFILE.portrait);
  const tools = (Array.isArray(work.tools) ? work.tools : [])
    .map((t) => clampStr(String(t), 120))
    .filter(Boolean)
    .slice(0, 15);
  return {
    title,
    titleBn: clampStr(work.titleBn, 200) || title,
    category,
    categoryLabel: clampStr(work.categoryLabel, 120) || label.en,
    categoryLabelBn: clampStr(work.categoryLabelBn, 120) || label.bn,
    description: clampStr(work.description, 1500),
    descriptionBn: clampStr(work.descriptionBn, 1500),
    image,
    videoUrl,
    tools,
    aspect: work.aspect === 'square' ? 'square' : 'wide',
    order: clampOrder(work.order),
    updatedAt: serverTimestamp(),
  };
}

function normalizeServicePayload(item: Omit<ServiceItemWithOrder, 'id'>) {
  const title = clampStr(item.title, 200) || 'Service';
  const accent = VALID_ACCENTS.includes(item.accent) ? item.accent : 'cyan';
  return {
    title,
    titleBn: clampStr(item.titleBn, 200) || title,
    desc: clampStr(item.desc, 1000),
    descBn: clampStr(item.descBn, 1000),
    accent,
    order: clampOrder(item.order),
    updatedAt: serverTimestamp(),
  };
}

function normalizeSkillPayload(skill: Omit<SkillItemWithOrder, 'id'>) {
  return {
    name: clampStr(skill.name, 120) || 'Tool',
    label: clampStr(skill.label, 12) || 'T',
    order: clampOrder(skill.order),
    updatedAt: serverTimestamp(),
  };
}

function normalizeEducationPayload(entry: Omit<EducationItemWithOrder, 'id'>) {
  const degree = clampStr(entry.degree, 240) || 'Qualification';
  const institute = clampStr(entry.institute, 240) || 'Institute';
  const year = clampStr(entry.year, 60) || '2025';
  const payload: Record<string, unknown> = {
    kind: entry.kind === 'course' ? 'course' : 'academic',
    degree,
    degreeBn: clampStr(entry.degreeBn, 240) || degree,
    institute,
    instituteBn: clampStr(entry.instituteBn, 240) || institute,
    year,
    yearBn: clampStr(entry.yearBn, 60) || year,
    order: clampOrder(entry.order),
    updatedAt: serverTimestamp(),
  };
  if (entry.group !== undefined && entry.group.trim() !== '') {
    payload.group = clampStr(entry.group, 120);
  }
  if (entry.groupBn !== undefined && entry.groupBn.trim() !== '') {
    payload.groupBn = clampStr(entry.groupBn, 120);
  }
  if (entry.gpa !== undefined && entry.gpa.trim() !== '') {
    payload.gpa = clampStr(entry.gpa, 120);
  }
  if (entry.gpaBn !== undefined && entry.gpaBn.trim() !== '') {
    payload.gpaBn = clampStr(entry.gpaBn, 120);
  }
  if (entry.note !== undefined && entry.note.trim() !== '') {
    payload.note = clampStr(entry.note, 500);
  }
  if (entry.noteBn !== undefined && entry.noteBn.trim() !== '') {
    payload.noteBn = clampStr(entry.noteBn, 500);
  }
  return payload;
}

function normalizePublicationPayload(pub: Omit<PublicationItem, 'id'>) {
  const kind: PublicationKind =
    pub.kind === 'interview' || pub.kind === 'book_review' ? pub.kind : 'article';
  const url = clampStr(pub.url, 1000);
  if (kind !== 'book_review') {
    if (!isSafeHttpUrl(url)) {
      throw new Error('Please enter a valid http:// or https:// URL.');
    }
  } else if (url && !isSafeHttpUrl(url)) {
    throw new Error('If provided, the link must start with http:// or https://.');
  }
  const title =
    clampStr(pub.title, 200) ||
    (url ? getPublicationDomain(url) : '') ||
    (kind === 'book_review' ? 'Untitled Book Review' : 'Untitled Publication');
  const source = clampStr(pub.source, 120) || (url ? getPublicationDomain(url) : '');
  const excerpt = clampStr(pub.excerpt, 1000);
  return {
    kind,
    title,
    titleBn: clampStr(pub.titleBn, 200) || title,
    url,
    source,
    excerpt,
    excerptBn: clampStr(pub.excerptBn, 1000) || excerpt,
    image: clampStr(pub.image, 1000),
    publishedDate: clampStr(pub.publishedDate, 60),
    order: clampOrder(pub.order),
    updatedAt: serverTimestamp(),
  };
}

function normalizeSiteItemPayload(item: Omit<SiteItemData, 'id'>) {
  const validKinds: SiteItemKind[] = [
    'process',
    'faq',
    'useful_link',
    'social_link',
    'personal_detail',
  ];
  const kind: SiteItemKind = validKinds.includes(item.kind) ? item.kind : 'useful_link';
  const rawUrl = clampStr(item.url, 1000);
  if (rawUrl && !isSafeHttpUrl(rawUrl)) {
    throw new Error('URL must start with http:// or https://');
  }
  const title = clampStr(item.title, 300) || 'Item';
  const accent: SiteItemAccent = VALID_ACCENTS.includes(item.accent) ? item.accent : 'cyan';
  return {
    kind,
    title,
    titleBn: clampStr(item.titleBn, 300) || title,
    body: clampStr(item.body, 2000),
    bodyBn: clampStr(item.bodyBn, 2000),
    url: rawUrl,
    icon: clampStr(item.icon, 40),
    accent,
    meta: clampStr(item.meta, 40),
    order: clampOrder(item.order),
    updatedAt: serverTimestamp(),
  };
}

function getDefaultItemsByKind(kind: SiteItemKind): SiteItemData[] {
  switch (kind) {
    case 'process':
      return DEFAULT_PROCESS_STEPS;
    case 'faq':
      return DEFAULT_FAQS;
    case 'useful_link':
      return DEFAULT_USEFUL_LINK_ITEMS;
    case 'social_link':
      return DEFAULT_SOCIAL_LINK_ITEMS;
    case 'personal_detail':
      return DEFAULT_PERSONAL_DETAIL_ITEMS;
  }
}

export async function loadPublicPortfolio(): Promise<PublicPortfolioData> {
  const defaults = getDefaultPortfolio();
  try {
    const [
      settingsSnap,
      worksSnap,
      servicesSnap,
      skillsSnap,
      eduSnap,
      pubSnap,
      mediaSnap,
      siteItemsSnap,
      siteConfigSnap,
    ] = await Promise.all([
      getDoc(doc(db, 'site_settings', 'public')),
      getDocs(query(collection(db, 'works'), orderBy('order', 'asc'), limit(100))),
      getDocs(query(collection(db, 'services'), orderBy('order', 'asc'), limit(50))),
      getDocs(query(collection(db, 'skills'), orderBy('order', 'asc'), limit(50))),
      getDocs(query(collection(db, 'education'), orderBy('order', 'asc'), limit(50))),
      getDocs(query(collection(db, 'publications'), orderBy('order', 'asc'), limit(100))),
      getDocs(query(collection(db, 'media'), orderBy('createdAt', 'desc'), limit(60))),
      getDocs(query(collection(db, 'site_items'), orderBy('order', 'asc'), limit(150))),
      getDocs(query(collection(db, 'site_config'), limit(20))),
    ]);

    const media: MediaAsset[] = mediaSnap.empty
      ? []
      : mediaSnap.docs.map((d) => {
          const raw = d.data() as {
            title?: string;
            dataUrl?: string;
            mimeType?: SupportedImageMime;
            width?: number;
            height?: number;
            sizeBytes?: number;
            createdAt?: Timestamp | null;
          };
          return {
            id: d.id,
            title: raw.title ?? 'Uploaded Image',
            dataUrl: raw.dataUrl ?? '',
            mimeType:
              raw.mimeType === 'image/png' || raw.mimeType === 'image/jpeg'
                ? raw.mimeType
                : 'image/webp',
            width: Number(raw.width) || 0,
            height: Number(raw.height) || 0,
            sizeBytes: Number(raw.sizeBytes) || 0,
            createdAtMs: raw.createdAt?.toMillis?.() ?? 0,
          };
        });
    registerMediaItems(media);

    const clearedMap = new Map<string, boolean>();
    siteConfigSnap.docs.forEach((d) => {
      const raw = d.data() as { cleared?: boolean };
      if (raw.cleared === true) clearedMap.set(d.id, true);
    });

    const hasCloudData =
      settingsSnap.exists() ||
      !worksSnap.empty ||
      !servicesSnap.empty ||
      !skillsSnap.empty ||
      !eduSnap.empty ||
      !pubSnap.empty ||
      !siteItemsSnap.empty ||
      clearedMap.size > 0 ||
      media.length > 0;

    if (!hasCloudData) {
      return defaults;
    }

    const settings: SiteSettings = settingsSnap.exists()
      ? { ...defaults.settings, ...(settingsSnap.data() as Partial<SiteSettings>) }
      : defaults.settings;

    const works: WorkItemWithOrder[] =
      worksSnap.empty && !settings.worksInitialized && !clearedMap.get('works')
        ? defaults.works
        : worksSnap.docs.map((d) => {
            const data = d.data() as Omit<WorkItemWithOrder, 'id'>;
            return { ...data, id: d.id };
          });

    const services: ServiceItemWithOrder[] =
      servicesSnap.empty && !clearedMap.get('services')
        ? defaults.services
        : servicesSnap.docs.map((d) => {
            const data = d.data() as Omit<ServiceItemWithOrder, 'id'>;
            return { ...data, id: d.id };
          });

    const skills: SkillItemWithOrder[] =
      skillsSnap.empty && !clearedMap.get('skills')
        ? defaults.skills
        : skillsSnap.docs.map((d) => {
            const data = d.data() as Omit<SkillItemWithOrder, 'id'>;
            return { ...data, id: d.id };
          });

    let educationAcademic = clearedMap.get('education') ? [] : defaults.educationAcademic;
    let educationCourses = clearedMap.get('education') ? [] : defaults.educationCourses;
    if (!eduSnap.empty) {
      const allEdu = eduSnap.docs.map((d) => {
        const data = d.data() as Omit<EducationItemWithOrder, 'id'>;
        return { ...data, id: d.id };
      });
      educationAcademic = allEdu.filter((e) => e.kind === 'academic').sort((a, b) => a.order - b.order);
      educationCourses = allEdu.filter((e) => e.kind === 'course').sort((a, b) => a.order - b.order);
    }

    const publications: PublicationItem[] = pubSnap.empty
      ? []
      : pubSnap.docs.map((d) => {
          const data = d.data() as Omit<PublicationItem, 'id'>;
          return { ...data, id: d.id };
        });

    const allSiteItems: SiteItemData[] = siteItemsSnap.empty
      ? []
      : siteItemsSnap.docs.map((d) => {
          const data = d.data() as Omit<SiteItemData, 'id'>;
          return { ...data, id: d.id };
        });

    const resolveKind = (kind: SiteItemKind): SiteItemData[] => {
      const found = allSiteItems.filter((item) => item.kind === kind);
      if (found.length > 0) return found.sort((a, b) => a.order - b.order);
      return clearedMap.get(kind) ? [] : getDefaultItemsByKind(kind);
    };

    return {
      settings,
      works,
      services,
      skills,
      educationAcademic,
      educationCourses,
      publications,
      media,
      processSteps: resolveKind('process'),
      faqs: resolveKind('faq'),
      usefulLinks: resolveKind('useful_link'),
      socialLinks: resolveKind('social_link'),
      personalDetails: resolveKind('personal_detail'),
      isFromCloud: true,
    };
  } catch (error) {
    console.warn('Could not load cloud portfolio data; using defaults:', error);
    return defaults;
  }
}

export async function seedPortfolioToCloud(): Promise<void> {
  const defaults = getDefaultPortfolio();
  try {
    const batch = writeBatch(db);
    batch.set(
      doc(db, 'site_settings', 'public'),
      normalizeSettingsPayload(defaults.settings)
    );
    for (const w of defaults.works) {
      const id = sanitizeId(w.id, 'work');
      batch.set(doc(db, 'works', id), normalizeWorkPayload(w));
    }
    for (const s of defaults.services) {
      const id = sanitizeId(s.id, 'srv');
      batch.set(doc(db, 'services', id), normalizeServicePayload(s));
    }
    for (const sk of defaults.skills) {
      const id = sanitizeId(sk.id, 'skill');
      batch.set(doc(db, 'skills', id), normalizeSkillPayload(sk));
    }
    for (const e of [...defaults.educationAcademic, ...defaults.educationCourses]) {
      const id = sanitizeId(e.id, e.kind === 'course' ? 'course' : 'acad');
      batch.set(doc(db, 'education', id), normalizeEducationPayload(e));
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'seed_portfolio');
  }
}

export async function saveSiteSettings(settings: SiteSettings): Promise<void> {
  const path = 'site_settings/public';
  try {
    await setDoc(doc(db, 'site_settings', 'public'), normalizeSettingsPayload(settings));
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function upsertWork(
  work: Omit<WorkItemWithOrder, 'id'> & { id?: string }
): Promise<string> {
  const id = work.id ? sanitizeId(work.id, 'work') : safeId('work');
  const path = `works/${id}`;
  let cfgSnap;
  let worksSnap;
  try {
    [cfgSnap, worksSnap] = await Promise.all([
      getDoc(doc(db, 'site_config', 'works')),
      getDocs(query(collection(db, 'works'), limit(1))),
    ]);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'works');
  }
  const cleared = cfgSnap.exists() && (cfgSnap.data() as { cleared?: boolean }).cleared === true;
  const initializingDefaults = worksSnap.empty && !cleared;

  try {
    const batch = writeBatch(db);
    if (initializingDefaults) {
      for (const def of getDefaultPortfolio().works) {
        const defId = sanitizeId(def.id, 'work');
        if (defId !== id) {
          batch.set(doc(db, 'works', defId), normalizeWorkPayload(def));
        }
      }
    }
    batch.set(doc(db, 'works', id), normalizeWorkPayload(work));
    if (cleared) {
      batch.set(doc(db, 'site_config', 'works'), {
        cleared: false,
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
  return id;
}

export async function deleteWork(id: string): Promise<void> {
  const cleanId = sanitizeId(id, 'work');
  let cfgSnap;
  let worksSnap;
  try {
    [cfgSnap, worksSnap] = await Promise.all([
      getDoc(doc(db, 'site_config', 'works')),
      getDocs(query(collection(db, 'works'), limit(2))),
    ]);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'works');
  }
  const cleared = cfgSnap.exists() && (cfgSnap.data() as { cleared?: boolean }).cleared === true;
  const initializingDefaults = worksSnap.empty && !cleared;
  const deletingLastDoc = !worksSnap.empty && worksSnap.size === 1 && worksSnap.docs[0].id === cleanId;

  if (initializingDefaults) {
    try {
      const remaining = getDefaultPortfolio().works.filter(
        (w) => sanitizeId(w.id, 'work') !== cleanId
      );
      if (remaining.length > 0) {
        const batch = writeBatch(db);
        for (const w of remaining) {
          batch.set(doc(db, 'works', sanitizeId(w.id, 'work')), normalizeWorkPayload(w));
        }
        await batch.commit();
      } else {
        await setSectionCleared('works', true);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `works/${cleanId}`);
    }
    return;
  }

  try {
    await deleteDoc(doc(db, 'works', cleanId));
    if (deletingLastDoc) {
      await setSectionCleared('works', true);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `works/${cleanId}`);
  }
}

export async function upsertService(
  item: Omit<ServiceItemWithOrder, 'id'> & { id?: string }
): Promise<string> {
  const id = item.id ? sanitizeId(item.id, 'srv') : safeId('srv');
  try {
    const [cfgSnap, snap] = await Promise.all([
      getDoc(doc(db, 'site_config', 'services')),
      getDocs(query(collection(db, 'services'), limit(1))),
    ]);
    const cleared = cfgSnap.exists() && (cfgSnap.data() as { cleared?: boolean }).cleared === true;
    const batch = writeBatch(db);
    if (snap.empty && !cleared) {
      for (const def of getDefaultPortfolio().services) {
        const defId = sanitizeId(def.id, 'srv');
        if (defId !== id) {
          batch.set(doc(db, 'services', defId), normalizeServicePayload(def));
        }
      }
    }
    batch.set(doc(db, 'services', id), normalizeServicePayload(item));
    if (cleared) {
      batch.set(doc(db, 'site_config', 'services'), {
        cleared: false,
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `services/${id}`);
  }
}

export async function deleteService(id: string): Promise<void> {
  const cleanId = sanitizeId(id, 'srv');
  try {
    const [cfgSnap, snap] = await Promise.all([
      getDoc(doc(db, 'site_config', 'services')),
      getDocs(query(collection(db, 'services'), limit(2))),
    ]);
    const cleared = cfgSnap.exists() && (cfgSnap.data() as { cleared?: boolean }).cleared === true;
    if (snap.empty && !cleared) {
      const remaining = getDefaultPortfolio().services.filter(
        (s) => sanitizeId(s.id, 'srv') !== cleanId
      );
      if (remaining.length > 0) {
        const batch = writeBatch(db);
        for (const s of remaining) {
          batch.set(doc(db, 'services', sanitizeId(s.id, 'srv')), normalizeServicePayload(s));
        }
        await batch.commit();
      } else {
        await setSectionCleared('services', true);
      }
      return;
    }
    await deleteDoc(doc(db, 'services', cleanId));
    if (snap.size === 1 && snap.docs[0].id === cleanId) {
      await setSectionCleared('services', true);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `services/${cleanId}`);
  }
}

export async function upsertSkill(
  skill: Omit<SkillItemWithOrder, 'id'> & { id?: string }
): Promise<string> {
  const id = skill.id ? sanitizeId(skill.id, 'skill') : safeId('skill');
  try {
    const [cfgSnap, snap] = await Promise.all([
      getDoc(doc(db, 'site_config', 'skills')),
      getDocs(query(collection(db, 'skills'), limit(1))),
    ]);
    const cleared = cfgSnap.exists() && (cfgSnap.data() as { cleared?: boolean }).cleared === true;
    const batch = writeBatch(db);
    if (snap.empty && !cleared) {
      for (const def of getDefaultPortfolio().skills) {
        const defId = sanitizeId(def.id, 'skill');
        if (defId !== id) {
          batch.set(doc(db, 'skills', defId), normalizeSkillPayload(def));
        }
      }
    }
    batch.set(doc(db, 'skills', id), normalizeSkillPayload(skill));
    if (cleared) {
      batch.set(doc(db, 'site_config', 'skills'), {
        cleared: false,
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `skills/${id}`);
  }
}

export async function deleteSkill(id: string): Promise<void> {
  const cleanId = sanitizeId(id, 'skill');
  try {
    const [cfgSnap, snap] = await Promise.all([
      getDoc(doc(db, 'site_config', 'skills')),
      getDocs(query(collection(db, 'skills'), limit(2))),
    ]);
    const cleared = cfgSnap.exists() && (cfgSnap.data() as { cleared?: boolean }).cleared === true;
    if (snap.empty && !cleared) {
      const remaining = getDefaultPortfolio().skills.filter(
        (sk) => sanitizeId(sk.id, 'skill') !== cleanId
      );
      if (remaining.length > 0) {
        const batch = writeBatch(db);
        for (const sk of remaining) {
          batch.set(doc(db, 'skills', sanitizeId(sk.id, 'skill')), normalizeSkillPayload(sk));
        }
        await batch.commit();
      } else {
        await setSectionCleared('skills', true);
      }
      return;
    }
    await deleteDoc(doc(db, 'skills', cleanId));
    if (snap.size === 1 && snap.docs[0].id === cleanId) {
      await setSectionCleared('skills', true);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `skills/${cleanId}`);
  }
}

export async function upsertEducation(
  entry: Omit<EducationItemWithOrder, 'id'> & { id?: string }
): Promise<string> {
  const prefix = entry.kind === 'course' ? 'course' : 'acad';
  const id = entry.id ? sanitizeId(entry.id, prefix) : safeId(prefix);
  try {
    const [cfgSnap, snap] = await Promise.all([
      getDoc(doc(db, 'site_config', 'education')),
      getDocs(query(collection(db, 'education'), limit(1))),
    ]);
    const cleared = cfgSnap.exists() && (cfgSnap.data() as { cleared?: boolean }).cleared === true;
    const batch = writeBatch(db);
    if (snap.empty && !cleared) {
      const defaults = getDefaultPortfolio();
      for (const def of [...defaults.educationAcademic, ...defaults.educationCourses]) {
        const defId = sanitizeId(def.id, def.kind === 'course' ? 'course' : 'acad');
        if (defId !== id) {
          batch.set(doc(db, 'education', defId), normalizeEducationPayload(def));
        }
      }
    }
    batch.set(doc(db, 'education', id), normalizeEducationPayload(entry));
    if (cleared) {
      batch.set(doc(db, 'site_config', 'education'), {
        cleared: false,
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `education/${id}`);
  }
}

export async function deleteEducation(id: string): Promise<void> {
  const cleanId = sanitizeId(id, 'edu');
  try {
    const [cfgSnap, snap] = await Promise.all([
      getDoc(doc(db, 'site_config', 'education')),
      getDocs(query(collection(db, 'education'), limit(2))),
    ]);
    const cleared = cfgSnap.exists() && (cfgSnap.data() as { cleared?: boolean }).cleared === true;
    if (snap.empty && !cleared) {
      const defaults = getDefaultPortfolio();
      const remaining = [...defaults.educationAcademic, ...defaults.educationCourses].filter(
        (e) => sanitizeId(e.id, e.kind === 'course' ? 'course' : 'acad') !== cleanId
      );
      if (remaining.length > 0) {
        const batch = writeBatch(db);
        for (const e of remaining) {
          batch.set(
            doc(db, 'education', sanitizeId(e.id, e.kind === 'course' ? 'course' : 'acad')),
            normalizeEducationPayload(e)
          );
        }
        await batch.commit();
      } else {
        await setSectionCleared('education', true);
      }
      return;
    }
    await deleteDoc(doc(db, 'education', cleanId));
    if (snap.size === 1 && snap.docs[0].id === cleanId) {
      await setSectionCleared('education', true);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `education/${cleanId}`);
  }
}

export async function upsertPublication(
  pub: Omit<PublicationItem, 'id'> & { id?: string }
): Promise<string> {
  const prefix =
    pub.kind === 'interview' ? 'intv' : pub.kind === 'book_review' ? 'rev' : 'art';
  const id = pub.id ? sanitizeId(pub.id, prefix) : safeId(prefix);
  try {
    const payload = normalizePublicationPayload(pub);
    await setDoc(doc(db, 'publications', id), payload);
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `publications/${id}`);
  }
}

export async function deletePublication(id: string): Promise<void> {
  const cleanId = sanitizeId(id, 'pub');
  try {
    await deleteDoc(doc(db, 'publications', cleanId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `publications/${cleanId}`);
  }
}

export async function uploadMediaAsset(input: {
  title: string;
  dataUrl: string;
  mimeType: SupportedImageMime;
  width: number;
  height: number;
  sizeBytes: number;
}): Promise<MediaAsset> {
  const id = safeId('img');
  const title = clampStr(input.title, 160) || 'Uploaded Image';
  const dataUrl = input.dataUrl.trim();
  if (
    dataUrl.length < 24 ||
    dataUrl.length > MAX_MEDIA_DATA_URL_LEN ||
    !/^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(dataUrl)
  ) {
    throw new Error('Invalid or oversized image payload.');
  }
  const sizeBytes = Math.max(1, Math.min(MAX_MEDIA_BYTES, Math.round(input.sizeBytes)));
  const width = Math.max(1, Math.min(4096, Math.round(input.width)));
  const height = Math.max(1, Math.min(4096, Math.round(input.height)));
  const mimeType: SupportedImageMime =
    input.mimeType === 'image/png' || input.mimeType === 'image/jpeg'
      ? input.mimeType
      : 'image/webp';
  try {
    await setDoc(doc(db, 'media', id), {
      title,
      dataUrl,
      mimeType,
      width,
      height,
      sizeBytes,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    registerMediaItem(id, dataUrl);
    return {
      id,
      title,
      dataUrl,
      mimeType,
      width,
      height,
      sizeBytes,
      createdAtMs: Date.now(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `media/${id}`);
  }
}

export async function renameMediaAsset(id: string, title: string): Promise<void> {
  const cleanId = sanitizeId(id, 'img');
  const cleanTitle = clampStr(title, 160) || 'Uploaded Image';
  try {
    await updateDoc(doc(db, 'media', cleanId), {
      title: cleanTitle,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `media/${cleanId}`);
  }
}

export async function deleteMediaAsset(id: string): Promise<void> {
  const cleanId = sanitizeId(id, 'img');
  try {
    await deleteDoc(doc(db, 'media', cleanId));
    unregisterMediaItem(cleanId);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `media/${cleanId}`);
  }
}

export async function submitInquiry(input: {
  name: string;
  email: string;
  projectType: string;
  message: string;
  channel: 'whatsapp' | 'email';
}): Promise<void> {
  const id = safeId('inq');
  const message = clampStr(input.message, 3000);
  if (message.length < 8) return;
  try {
    await setDoc(doc(db, 'inquiries', id), {
      name: clampStr(input.name, 120) || 'Visitor',
      email: clampStr(input.email, 200),
      projectType: clampStr(input.projectType, 200),
      message,
      channel: input.channel === 'email' ? 'email' : 'whatsapp',
      status: 'new',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `inquiries/${id}`);
  }
}

export async function listInquiries(): Promise<InquiryRecord[]> {
  try {
    const q = query(collection(db, 'inquiries'), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data() as {
        name?: string;
        email?: string;
        projectType?: string;
        message?: string;
        channel?: 'whatsapp' | 'email';
        status?: InquiryStatus;
        createdAt?: Timestamp | null;
      };
      return {
        id: d.id,
        name: data.name ?? '',
        email: data.email ?? '',
        projectType: data.projectType ?? '',
        message: data.message ?? '',
        channel: data.channel === 'email' ? 'email' : 'whatsapp',
        status: data.status ?? 'new',
        createdAtMs: data.createdAt?.toMillis?.() ?? Date.now(),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'inquiries');
  }
}

export async function updateInquiryStatus(id: string, status: InquiryStatus): Promise<void> {
  const cleanId = sanitizeId(id, 'inq');
  try {
    await updateDoc(doc(db, 'inquiries', cleanId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `inquiries/${cleanId}`);
  }
}

export async function deleteInquiry(id: string): Promise<void> {
  const cleanId = sanitizeId(id, 'inq');
  try {
    await deleteDoc(doc(db, 'inquiries', cleanId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `inquiries/${cleanId}`);
  }
}

async function setSectionCleared(section: string, cleared: boolean): Promise<void> {
  const cleanId = sanitizeId(section, 'sec');
  try {
    await setDoc(doc(db, 'site_config', cleanId), {
      cleared,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `site_config/${cleanId}`);
  }
}

export async function upsertSiteItem(
  item: Omit<SiteItemData, 'id'> & { id?: string }
): Promise<string> {
  const prefixMap: Record<SiteItemKind, string> = {
    process: 'proc',
    faq: 'faq',
    useful_link: 'ulink',
    social_link: 'soc',
    personal_detail: 'pdet',
  };
  const id = item.id ? sanitizeId(item.id, prefixMap[item.kind]) : safeId(prefixMap[item.kind]);
  const payload = normalizeSiteItemPayload(item);

  try {
    const [existingSnap, cfgSnap] = await Promise.all([
      getDocs(query(collection(db, 'site_items'), limit(150))),
      getDoc(doc(db, 'site_config', item.kind)),
    ]);
    const kindDocs = existingSnap.docs.filter(
      (d) => (d.data() as { kind?: string }).kind === item.kind
    );
    const cleared = cfgSnap.exists() && (cfgSnap.data() as { cleared?: boolean }).cleared === true;

    const batch = writeBatch(db);
    if (kindDocs.length === 0 && !cleared) {
      for (const def of getDefaultItemsByKind(item.kind)) {
        const defId = sanitizeId(def.id, prefixMap[item.kind]);
        if (defId !== id) {
          batch.set(doc(db, 'site_items', defId), normalizeSiteItemPayload(def));
        }
      }
    }
    batch.set(doc(db, 'site_items', id), payload);
    if (cleared) {
      batch.set(doc(db, 'site_config', item.kind), {
        cleared: false,
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `site_items/${id}`);
  }
}

export async function deleteSiteItem(id: string, kind: SiteItemKind): Promise<void> {
  const cleanId = sanitizeId(id, 'item');
  try {
    const [existingSnap, cfgSnap] = await Promise.all([
      getDocs(query(collection(db, 'site_items'), limit(150))),
      getDoc(doc(db, 'site_config', kind)),
    ]);
    const kindDocs = existingSnap.docs.filter(
      (d) => (d.data() as { kind?: string }).kind === kind
    );
    const cleared = cfgSnap.exists() && (cfgSnap.data() as { cleared?: boolean }).cleared === true;

    if (kindDocs.length === 0 && !cleared) {
      const remaining = getDefaultItemsByKind(kind).filter(
        (d) => sanitizeId(d.id, 'item') !== cleanId
      );
      if (remaining.length > 0) {
        const batch = writeBatch(db);
        for (const r of remaining) {
          batch.set(doc(db, 'site_items', sanitizeId(r.id, 'item')), normalizeSiteItemPayload(r));
        }
        await batch.commit();
      } else {
        await setSectionCleared(kind, true);
      }
      return;
    }

    await deleteDoc(doc(db, 'site_items', cleanId));
    if (kindDocs.length === 1 && kindDocs[0].id === cleanId) {
      await setSectionCleared(kind, true);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `site_items/${cleanId}`);
  }
}

