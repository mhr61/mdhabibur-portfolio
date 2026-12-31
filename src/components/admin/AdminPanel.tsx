import { useCallback, useEffect, useRef, useState, type DragEvent, type FormEvent } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import {
  Award,
  BookOpen,
  Check,
  CloudUpload,
  Copy,
  ExternalLink,
  GraduationCap,
  HelpCircle,
  Image as ImageIcon,
  Inbox,
  Layers,
  Loader2,
  LayoutDashboard,
  Link2,
  LogOut,
  Mail,
  MessageCircle,
  Pencil,
  Play,
  Plus,
  RefreshCw,
  Save,
  Settings,
  Share2,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Upload,
  UserCircle2,
  UserSquare2,
  Video,
  Workflow,
  Wrench,
  X,
} from 'lucide-react';
import { ADMIN_EMAIL, auth, db, googleProvider } from '../../lib/firebase';
import {
  deleteEducation,
  deleteInquiry,
  deleteMediaAsset,
  deletePublication,
  deleteService,
  deleteSkill,
  deleteWork,
  listInquiries,
  renameMediaAsset,
  saveSiteSettings,
  seedPortfolioToCloud,
  updateInquiryStatus,
  uploadMediaAsset,
  upsertEducation,
  upsertPublication,
  upsertService,
  upsertSkill,
  upsertWork,
  type EducationItemWithOrder,
  type InquiryRecord,
  type InquiryStatus,
  type MediaAsset,
  type PublicationItem,
  type PublicationKind,
  type PublicPortfolioData,
  type ServiceItemWithOrder,
  type SiteSettings,
  type SkillItemWithOrder,
  type WorkItemWithOrder,
} from '../../lib/portfolioStore';
import {
  buildMediaRef,
  compressImageFile,
  formatBytes,
  resolveMediaSrc,
} from '../../lib/mediaUtils';
import { getPreviewThumbnail, getPublicationDomain, isSafeHttpUrl } from '../../lib/publicationUtils';
import {
  dataUrlToImageFile,
  getAutoVideoThumbnail,
  parseVideoEmbed,
  resolveVideoFromServer,
} from '../../lib/videoUtils';
import { PROFILE, type DesignCategory, type ExpertiseItem } from '../../data/profileData';
import { ResilientImage } from '../ResilientImage';
import { ImageUploadField } from './ImageUploadField';
import { SiteItemsTab } from './SiteItemsTab';

type Tab =
  | 'overview'
  | 'works'
  | 'media'
  | 'publications'
  | 'services'
  | 'skills'
  | 'education'
  | 'process'
  | 'faq'
  | 'personal_details'
  | 'social_links'
  | 'useful_links'
  | 'inquiries'
  | 'settings';

interface AdminPanelProps {
  data: PublicPortfolioData;
  onRefresh: () => Promise<void>;
  onClose: () => void;
}

const INPUT_CLS =
  'w-full rounded-xl border border-white/15 bg-[#02050e] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none';
const LABEL_CLS = 'mb-1 block text-xs font-semibold text-slate-300';

const ACCENT_OPTIONS: ExpertiseItem['accent'][] = ['cyan', 'blue', 'indigo', 'purple', 'teal', 'amber'];

export function AdminPanel({ data, onRefresh, onClose }: AdminPanelProps) {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>('overview');
  const [toast, setToast] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [inquiries, setInquiries] = useState<InquiryRecord[]>([]);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  // Forms / modals
  const [editingWork, setEditingWork] = useState<Partial<WorkItemWithOrder> | null>(null);
  const [workToolsStr, setWorkToolsStr] = useState('Adobe Illustrator, Adobe Photoshop');
  const [resolvingVideo, setResolvingVideo] = useState(false);
  const [videoFetchMsg, setVideoFetchMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(
    null
  );
  const [editingService, setEditingService] = useState<Partial<ServiceItemWithOrder> | null>(null);
  const [editingSkill, setEditingSkill] = useState<Partial<SkillItemWithOrder> | null>(null);
  const [editingEdu, setEditingEdu] = useState<Partial<EducationItemWithOrder> | null>(null);
  const [editingPub, setEditingPub] = useState<Partial<PublicationItem> | null>(null);
  const [settingsDraft, setSettingsDraft] = useState<SiteSettings>(data.settings);
  const [mediaList, setMediaList] = useState<MediaAsset[]>(data.media);
  const [uploadingMedia, setUploadingMedia] = useState(false);
  const [mediaDragOver, setMediaDragOver] = useState(false);
  const [editingMediaId, setEditingMediaId] = useState<string | null>(null);
  const [editingMediaTitle, setEditingMediaTitle] = useState('');
  const mediaInputRef = useRef<HTMLInputElement | null>(null);

  const showToast = useCallback((kind: 'ok' | 'err', text: string) => {
    setToast({ kind, text });
    setTimeout(() => setToast(null), 4000);
  }, []);

  useEffect(() => {
    setSettingsDraft(data.settings);
  }, [data.settings]);

  useEffect(() => {
    setMediaList(data.media);
  }, [data.media]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthError(null);
      if (!nextUser) {
        setIsAuthorized(false);
        setAuthReady(true);
        return;
      }
      if (nextUser.emailVerified && nextUser.email === ADMIN_EMAIL) {
        setIsAuthorized(true);
        setAuthReady(true);
        return;
      }
      try {
        const adminSnap = await getDoc(doc(db, 'admins', nextUser.uid));
        setIsAuthorized(Boolean(nextUser.emailVerified && adminSnap.exists()));
      } catch {
        setIsAuthorized(false);
      } finally {
        setAuthReady(true);
      }
    });
    return unsubscribe;
  }, []);

  const handleSignIn = async () => {
    setAuthError(null);
    setBusy(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Google Sign-In failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleSignOut = async () => {
    setBusy(true);
    try {
      await signOut(auth);
      setInquiries([]);
    } finally {
      setBusy(false);
    }
  };

  const loadInquiries = useCallback(async () => {
    if (!isAuthorized) return;
    try {
      const list = await listInquiries();
      setInquiries(list);
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Failed to load inquiries');
    }
  }, [isAuthorized, showToast]);

  useEffect(() => {
    if (authReady && isAuthorized) {
      void loadInquiries();
    }
  }, [authReady, isAuthorized, loadInquiries]);

  const handleRefreshAll = async () => {
    setBusy(true);
    try {
      await Promise.all([onRefresh(), loadInquiries()]);
      showToast('ok', 'Cloud data refreshed.');
    } catch {
      showToast('err', 'Could not refresh cloud data.');
    } finally {
      setBusy(false);
    }
  };

  const handleSeedCloud = async () => {
    setBusy(true);
    try {
      await seedPortfolioToCloud();
      await onRefresh();
      showToast('ok', 'Portfolio content synced to Firebase.');
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Failed to sync portfolio.');
    } finally {
      setBusy(false);
    }
  };

  const handleFetchVideoMeta = async (overrideUrl?: string) => {
    const targetUrl = (overrideUrl ?? editingWork?.videoUrl ?? '').trim();
    if (!targetUrl || !parseVideoEmbed(targetUrl)) {
      setVideoFetchMsg({
        kind: 'err',
        text: 'Please paste a valid YouTube or Facebook video URL first.',
      });
      return;
    }
    setResolvingVideo(true);
    setVideoFetchMsg(null);
    try {
      const resolved = await resolveVideoFromServer(targetUrl);
      let nextImage = editingWork?.image ?? '';
      let savedThumb = false;
      if (resolved.thumbnailDataUrl) {
        const file = dataUrlToImageFile(
          resolved.thumbnailDataUrl,
          editingWork?.title || `${resolved.platform}-video-thumbnail`
        );
        const compressed = await compressImageFile(file, { maxDim: 1280 });
        const asset = await uploadMediaAsset(compressed);
        handleMediaUploaded(asset);
        nextImage = buildMediaRef(asset.id);
        savedThumb = true;
      } else if (!nextImage && resolved.platform === 'youtube') {
        nextImage = getAutoVideoThumbnail(resolved.resolvedUrl);
      }
      setEditingWork((prev) =>
        prev
          ? {
              ...prev,
              videoUrl: resolved.resolvedUrl,
              ...(nextImage ? { image: nextImage } : {}),
            }
          : prev
      );
      setVideoFetchMsg({
        kind: resolved.embedBlocked ? 'err' : 'ok',
        text: resolved.embedBlocked
          ? savedThumb
            ? 'Thumbnail saved! Note: Facebook blocks embedding this reel due to licensed music/copyright — visitors will see the HD thumbnail with a "Watch on Facebook" button. Upload to YouTube (Unlisted/Public) if you want in-site playback.'
            : 'Facebook blocks embedding this reel due to licensed music/copyright. Upload to YouTube for in-site playback.'
          : savedThumb
            ? 'Video link fixed & thumbnail saved to your Images library!'
            : 'Video link updated! (No thumbnail found — you can upload one below.)',
      });
    } catch (err) {
      setVideoFetchMsg({
        kind: 'err',
        text:
          err instanceof Error
            ? err.message
            : 'Could not auto-fetch thumbnail from this video link.',
      });
    } finally {
      setResolvingVideo(false);
    }
  };

  const handleSaveWork = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingWork) return;
    setBusy(true);
    try {
      const category = (editingWork.category ?? 'printdesign') as Exclude<DesignCategory, 'all'>;
      const rawVideoUrl = (editingWork.videoUrl ?? '').trim();
      const parsedVideo = rawVideoUrl ? parseVideoEmbed(rawVideoUrl) : null;
      if (rawVideoUrl && !parsedVideo) {
        showToast(
          'err',
          'Please enter a valid YouTube or Facebook video URL (e.g. youtube.com, youtu.be, facebook.com/watch, fb.watch).'
        );
        return;
      }
      const coverImage = (editingWork.image ?? '').trim() || getAutoVideoThumbnail(rawVideoUrl);
      if (!coverImage && !parsedVideo) {
        showToast('err', 'Please upload a design image or paste a YouTube/Facebook video link.');
        return;
      }
      const tools = workToolsStr
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);
      const labelMap: Record<Exclude<DesignCategory, 'all'>, { en: string; bn: string }> = {
        printdesign: { en: 'Print Design', bn: 'প্রিন্ট ডিজাইন' },
        socialmediadesign: { en: 'Social Media Design', bn: 'সোশ্যাল মিডিয়া ডিজাইন' },
        typography: { en: 'Typography & Logo', bn: 'টাইপোগ্রাফি ও লোগো' },
        eventbranding: { en: 'Event Branding', bn: 'ইভেন্ট ব্র্যান্ডিং' },
      };
      await upsertWork({
        id: editingWork.id,
        title: editingWork.title ?? '',
        titleBn: editingWork.titleBn ?? editingWork.title ?? '',
        category,
        categoryLabel: labelMap[category].en,
        categoryLabelBn: labelMap[category].bn,
        description: editingWork.description ?? '',
        descriptionBn: editingWork.descriptionBn ?? editingWork.description ?? '',
        image: coverImage,
        videoUrl: rawVideoUrl,
        tools:
          tools.length > 0
            ? tools
            : [category === 'eventbranding' ? 'Adobe After Effects, Premiere Pro' : 'Adobe Illustrator'],
        aspect: editingWork.aspect === 'square' ? 'square' : 'wide',
        order: editingWork.order ?? data.works.length,
      });
      setEditingWork(null);
      await onRefresh();
      showToast('ok', 'Design work saved.');
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Failed to save design.');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteWork = async (id: string) => {
    setBusy(true);
    try {
      await deleteWork(id);
      setConfirmDelete(null);
      await onRefresh();
      showToast('ok', 'Design deleted.');
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Failed to delete design.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveService = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingService) return;
    setBusy(true);
    try {
      await upsertService({
        id: editingService.id,
        title: editingService.title ?? '',
        titleBn: editingService.titleBn ?? editingService.title ?? '',
        desc: editingService.desc ?? '',
        descBn: editingService.descBn ?? editingService.desc ?? '',
        accent: editingService.accent ?? 'cyan',
        order: editingService.order ?? data.services.length,
      });
      setEditingService(null);
      await onRefresh();
      showToast('ok', 'Service saved.');
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Failed to save service.');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteService = async (id: string) => {
    setBusy(true);
    try {
      await deleteService(id);
      setConfirmDelete(null);
      await onRefresh();
      showToast('ok', 'Service deleted.');
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Failed to delete service.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveSkill = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingSkill) return;
    setBusy(true);
    try {
      await upsertSkill({
        id: editingSkill.id,
        name: editingSkill.name ?? '',
        label: editingSkill.label ?? 'T',
        order: editingSkill.order ?? data.skills.length,
      });
      setEditingSkill(null);
      await onRefresh();
      showToast('ok', 'Tool saved.');
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Failed to save tool.');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteSkill = async (id: string) => {
    setBusy(true);
    try {
      await deleteSkill(id);
      setConfirmDelete(null);
      await onRefresh();
      showToast('ok', 'Tool deleted.');
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Failed to delete tool.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveEdu = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingEdu) return;
    setBusy(true);
    try {
      const kind = editingEdu.kind === 'course' ? 'course' : 'academic';
      await upsertEducation({
        id: editingEdu.id,
        kind,
        degree: editingEdu.degree ?? '',
        degreeBn: editingEdu.degreeBn ?? editingEdu.degree ?? '',
        institute: editingEdu.institute ?? '',
        instituteBn: editingEdu.instituteBn ?? editingEdu.institute ?? '',
        year: editingEdu.year ?? '',
        yearBn: editingEdu.yearBn ?? editingEdu.year ?? '',
        group: editingEdu.group,
        groupBn: editingEdu.groupBn,
        gpa: editingEdu.gpa,
        gpaBn: editingEdu.gpaBn,
        note: editingEdu.note,
        noteBn: editingEdu.noteBn,
        order: editingEdu.order ?? 0,
      });
      setEditingEdu(null);
      await onRefresh();
      showToast('ok', 'Education entry saved.');
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Failed to save entry.');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteEdu = async (id: string) => {
    setBusy(true);
    try {
      await deleteEducation(id);
      setConfirmDelete(null);
      await onRefresh();
      showToast('ok', 'Education entry deleted.');
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Failed to delete entry.');
    } finally {
      setBusy(false);
    }
  };

  const handleInquiryStatus = async (id: string, status: InquiryStatus) => {
    setBusy(true);
    try {
      await updateInquiryStatus(id, status);
      setInquiries((prev) => prev.map((inq) => (inq.id === id ? { ...inq, status } : inq)));
      showToast('ok', `Marked inquiry as ${status}.`);
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Failed to update inquiry.');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteInquiry = async (id: string) => {
    setBusy(true);
    try {
      await deleteInquiry(id);
      setInquiries((prev) => prev.filter((inq) => inq.id !== id));
      setConfirmDelete(null);
      showToast('ok', 'Inquiry deleted.');
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Failed to delete inquiry.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await saveSiteSettings(settingsDraft);
      await onRefresh();
      showToast('ok', 'Profile & site settings saved.');
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Failed to save settings.');
    } finally {
      setBusy(false);
    }
  };

  const handleSavePublication = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingPub) return;
    const kind: PublicationKind =
      editingPub.kind === 'interview' || editingPub.kind === 'book_review'
        ? editingPub.kind
        : 'article';
    const rawUrl = (editingPub.url ?? '').trim();
    if (kind !== 'book_review') {
      if (!isSafeHttpUrl(rawUrl)) {
        showToast('err', 'Please enter a valid http:// or https:// link.');
        return;
      }
    } else if (rawUrl && !isSafeHttpUrl(rawUrl)) {
      showToast('err', 'If provided, the link must start with http:// or https://.');
      return;
    }
    setBusy(true);
    try {
      await upsertPublication({
        id: editingPub.id,
        kind,
        title: editingPub.title ?? '',
        titleBn: editingPub.titleBn ?? editingPub.title ?? '',
        url: rawUrl,
        source: editingPub.source || (rawUrl ? getPublicationDomain(rawUrl) : ''),
        excerpt: editingPub.excerpt ?? '',
        excerptBn: editingPub.excerptBn ?? editingPub.excerpt ?? '',
        image: editingPub.image ?? '',
        publishedDate: editingPub.publishedDate ?? '',
        order: editingPub.order ?? data.publications.length,
      });
      setEditingPub(null);
      await onRefresh();
      showToast(
        'ok',
        kind === 'interview'
          ? 'Interview saved.'
          : kind === 'book_review'
            ? 'Book review saved.'
            : 'Article saved.'
      );
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Failed to save entry.');
    } finally {
      setBusy(false);
    }
  };

  const handleDeletePublication = async (id: string) => {
    setBusy(true);
    try {
      await deletePublication(id);
      setConfirmDelete(null);
      await onRefresh();
      showToast('ok', 'Link deleted.');
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Failed to delete link.');
    } finally {
      setBusy(false);
    }
  };

  const handleMediaUploaded = useCallback((asset: MediaAsset) => {
    setMediaList((prev) => [asset, ...prev.filter((item) => item.id !== asset.id)]);
  }, []);

  const handleUploadMediaFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList).filter((f) => f.type.startsWith('image/'));
    if (files.length === 0) {
      showToast('err', 'Please select valid image files (PNG, JPG, WebP, or GIF).');
      return;
    }
    setUploadingMedia(true);
    let okCount = 0;
    let lastError = '';
    try {
      for (const file of files) {
        try {
          const compressed = await compressImageFile(file, {
            maxDim: 1280,
            preserveTransparency: file.type === 'image/png',
          });
          const saved = await uploadMediaAsset(compressed);
          handleMediaUploaded(saved);
          okCount += 1;
        } catch (err) {
          lastError = err instanceof Error ? err.message : 'Upload failed.';
        }
      }
      if (okCount > 0) {
        await onRefresh();
        showToast(
          'ok',
          okCount === 1
            ? 'Image uploaded directly to cloud.'
            : `${okCount} images uploaded to cloud.`
        );
      } else if (lastError) {
        showToast('err', lastError);
      }
    } finally {
      setUploadingMedia(false);
      if (mediaInputRef.current) mediaInputRef.current.value = '';
    }
  };

  const handleMediaDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setMediaDragOver(false);
    void handleUploadMediaFiles(e.dataTransfer.files);
  };

  const handleRenameMedia = async (id: string) => {
    const trimmed = editingMediaTitle.trim();
    if (!trimmed) return;
    setBusy(true);
    try {
      await renameMediaAsset(id, trimmed);
      setMediaList((prev) => prev.map((m) => (m.id === id ? { ...m, title: trimmed } : m)));
      setEditingMediaId(null);
      await onRefresh();
      showToast('ok', 'Image title updated.');
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Failed to rename image.');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteMedia = async (id: string) => {
    setBusy(true);
    try {
      await deleteMediaAsset(id);
      setMediaList((prev) => prev.filter((m) => m.id !== id));
      setConfirmDelete(null);
      await onRefresh();
      showToast('ok', 'Image deleted.');
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Failed to delete image.');
    } finally {
      setBusy(false);
    }
  };

  const handleCopyMediaRef = async (id: string) => {
    const ref = buildMediaRef(id);
    try {
      await navigator.clipboard.writeText(ref);
      showToast('ok', `Copied image ref: ${ref}`);
    } catch {
      showToast('ok', `Image ref: ${ref}`);
    }
  };

  const handleUseMediaForSettings = async (id: string, field: 'portrait' | 'logoMarkPng') => {
    setBusy(true);
    try {
      const nextSettings: SiteSettings = { ...settingsDraft, [field]: buildMediaRef(id) };
      await saveSiteSettings(nextSettings);
      setSettingsDraft(nextSettings);
      await onRefresh();
      showToast(
        'ok',
        field === 'portrait' ? 'Hero portrait updated.' : 'Navbar logo updated.'
      );
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Failed to apply image.');
    } finally {
      setBusy(false);
    }
  };

  const unreadCount = inquiries.filter((i) => i.status === 'new').length;
  const allEdu = [...data.educationAcademic, ...data.educationCourses];

  const navItems: { id: Tab; label: string; icon: typeof LayoutDashboard; count?: number }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'works', label: 'Designs', icon: Layers, count: data.works.length },
    { id: 'media', label: 'Images', icon: ImageIcon, count: mediaList.length },
    { id: 'publications', label: 'Articles & Reviews', icon: BookOpen, count: data.publications.length },
    { id: 'services', label: 'Services', icon: Award, count: data.services.length },
    { id: 'skills', label: 'Tools', icon: Wrench, count: data.skills.length },
    { id: 'education', label: 'Education', icon: GraduationCap, count: allEdu.length },
    { id: 'process', label: 'How I Work', icon: Workflow, count: data.processSteps.length },
    { id: 'faq', label: 'FAQ', icon: HelpCircle, count: data.faqs.length },
    { id: 'personal_details', label: 'Personal Info', icon: UserSquare2, count: data.personalDetails.length },
    { id: 'social_links', label: 'Social Links', icon: Share2, count: data.socialLinks.length },
    { id: 'useful_links', label: 'Useful Links', icon: Link2, count: data.usefulLinks.length },
    { id: 'inquiries', label: 'Inquiries', icon: Inbox, count: unreadCount || undefined },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  if (!authReady) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#060b17] p-6 text-slate-200">
        <div className="rounded-3xl border border-white/12 bg-white/[0.04] px-8 py-6 text-center backdrop-blur-xl">
          <p className="text-sm font-semibold text-cyan-300">Checking admin session...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#060b17] p-6 text-slate-100">
        <div className="w-full max-w-md rounded-3xl border border-white/15 bg-gradient-to-b from-white/[0.08] to-white/[0.02] p-8 text-center shadow-2xl backdrop-blur-2xl">
          <img
            src={resolveMediaSrc(data.settings.logoMarkPng) || PROFILE.logoMarkPng}
            alt={PROFILE.name}
            className="mx-auto mb-5 h-10 w-auto object-contain"
          />
          <h1 className="text-2xl font-extrabold tracking-tight text-white">Admin Sign In</h1>
          <p className="mt-2 text-xs leading-relaxed text-slate-400">
            Sign in with your verified Google account to manage portfolio content and view client inquiries.
          </p>
          {authError && (
            <p className="mt-4 rounded-xl border border-rose-500/30 bg-rose-950/50 px-3 py-2 text-xs text-rose-200">
              {authError}
            </p>
          )}
          <div className="mt-6 space-y-3">
            <button
              type="button"
              disabled={busy}
              onClick={() => void handleSignIn()}
              className="w-full rounded-full bg-gradient-to-r from-blue-600 via-sky-500 to-cyan-500 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-cyan-500/20 cursor-pointer disabled:opacity-50"
            >
              {busy ? 'Signing in...' : 'Sign in with Google'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-full rounded-full border border-white/15 bg-white/[0.04] px-6 py-2.5 text-xs font-semibold text-slate-300 hover:text-white cursor-pointer"
            >
              Back to Portfolio
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!isAuthorized) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#060b17] p-6 text-slate-100">
        <div className="w-full max-w-md rounded-3xl border border-rose-500/30 bg-[#0b1326] p-8 text-center shadow-2xl">
          <ShieldAlert className="mx-auto mb-3 h-10 w-10 text-rose-400" aria-hidden="true" />
          <h1 className="text-xl font-extrabold text-white">Unauthorized Account</h1>
          <p className="mt-2 text-xs leading-relaxed text-slate-400">
            Signed in as <span className="font-semibold text-slate-200">{user.email}</span>. Only the portfolio administrator can access this panel.
          </p>
          <div className="mt-6 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={() => void handleSignOut()}
              className="rounded-full bg-rose-600 px-5 py-2.5 text-xs font-bold text-white cursor-pointer"
            >
              Sign Out
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-white/15 px-5 py-2.5 text-xs font-semibold text-slate-300 cursor-pointer"
            >
              Return to Site
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#060b17] text-slate-100">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#050914]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={resolveMediaSrc(data.settings.logoMarkPng) || PROFILE.logoMarkPng}
              alt={PROFILE.name}
              className="h-7 w-auto object-contain shrink-0"
            />
            <span className="hidden sm:inline text-xs font-semibold tracking-wider text-cyan-400">
              Admin Panel
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => void handleRefreshAll()}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-cyan-400/50 cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${busy ? 'animate-spin' : ''}`} aria-hidden="true" />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/35 bg-cyan-500/10 px-3.5 py-1.5 text-xs font-semibold text-cyan-300 hover:bg-cyan-500/20 cursor-pointer"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              <span>View Site</span>
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => void handleSignOut()}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-slate-300 hover:border-rose-400/50 hover:text-rose-200 cursor-pointer disabled:opacity-50"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Toast Feedback */}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-2xl border px-4 py-3 text-xs font-semibold shadow-2xl backdrop-blur-xl ${
            toast.kind === 'ok'
              ? 'border-emerald-500/40 bg-emerald-950/90 text-emerald-200'
              : 'border-rose-500/40 bg-rose-950/90 text-rose-200'
          }`}
        >
          {toast.kind === 'ok' ? (
            <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
          ) : (
            <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
          )}
          <span className="max-w-xs break-words">{toast.text}</span>
        </div>
      )}

      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-6 sm:px-6 lg:grid-cols-12">
        {/* Sidebar / Mobile Nav */}
        <aside className="lg:col-span-3">
          <nav className="flex flex-row gap-1.5 overflow-x-auto pb-2 lg:flex-col lg:pb-0">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setTab(item.id);
                    setConfirmDelete(null);
                  }}
                  className={`flex shrink-0 items-center justify-between gap-2.5 rounded-2xl px-4 py-2.5 text-sm font-semibold transition-all cursor-pointer ${
                    active
                      ? 'border border-cyan-400/40 bg-gradient-to-r from-blue-600/30 to-cyan-500/20 text-white shadow-sm'
                      : 'border border-transparent text-slate-400 hover:bg-white/[0.04] hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="whitespace-nowrap">{item.label}</span>
                  </span>
                  {item.count !== undefined && (
                    <span
                      className={`font-mono-num text-xs ${
                        item.id === 'inquiries' && unreadCount > 0
                          ? 'text-cyan-300'
                          : 'text-slate-500'
                      }`}
                    >
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="mt-6 hidden rounded-2xl border border-white/10 bg-white/[0.03] p-4 lg:block">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
              <p className="text-xs font-semibold text-slate-200 truncate">
                {user.displayName || data.settings.name}
              </p>
            </div>
            <p className="mt-1 text-[11px] text-slate-400 truncate">{user.email}</p>
            <p className="mt-1 text-[10px] font-medium uppercase tracking-wider text-cyan-400">
              {data.isFromCloud ? 'Synced with Firebase' : 'Using Default Content'}
            </p>
          </div>
        </aside>

        {/* Main Panel Content */}
        <main className="lg:col-span-9 space-y-6">
          {/* OVERVIEW */}
          {tab === 'overview' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-extrabold tracking-tight text-white">Dashboard Overview</h1>
                <p className="mt-1 text-sm text-slate-400">
                  Manage every section of your portfolio. Changes are saved to Firebase Firestore.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4">
                {[
                  { label: 'Designs', value: data.works.length, target: 'works' as Tab },
                  { label: 'Images', value: mediaList.length, target: 'media' as Tab },
                  { label: 'Articles / Reviews', value: data.publications.length, target: 'publications' as Tab },
                  { label: 'Services', value: data.services.length, target: 'services' as Tab },
                  { label: 'Tools', value: data.skills.length, target: 'skills' as Tab },
                  { label: 'Education', value: allEdu.length, target: 'education' as Tab },
                  { label: 'How I Work', value: data.processSteps.length, target: 'process' as Tab },
                  { label: 'FAQ', value: data.faqs.length, target: 'faq' as Tab },
                  { label: 'Personal Info', value: data.personalDetails.length, target: 'personal_details' as Tab },
                  { label: 'Social Links', value: data.socialLinks.length, target: 'social_links' as Tab },
                  { label: 'Useful Links', value: data.usefulLinks.length, target: 'useful_links' as Tab },
                  { label: 'New Inquiries', value: unreadCount, target: 'inquiries' as Tab },
                ].map((kpi) => (
                  <button
                    key={kpi.label}
                    type="button"
                    onClick={() => setTab(kpi.target)}
                    className="rounded-2xl border border-white/12 bg-gradient-to-b from-white/[0.07] to-white/[0.02] p-4 text-left transition-colors hover:border-cyan-400/45 cursor-pointer"
                  >
                    <p className="font-mono-num text-2xl font-extrabold text-white">{kpi.value}</p>
                    <p className="mt-1 text-xs font-medium text-slate-400">{kpi.label}</p>
                  </button>
                ))}
              </div>

              <div className="rounded-3xl border border-white/12 bg-white/[0.03] p-6 space-y-3">
                <h2 className="text-base font-bold text-white">Sync Portfolio to Cloud</h2>
                <p className="text-sm text-slate-400">
                  Upload all default designs, services, tools, education, and profile settings into your new Firebase Firestore database.
                </p>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handleSeedCloud()}
                  className="inline-flex items-center gap-2 rounded-full border border-cyan-400/35 bg-cyan-500/10 px-4 py-2 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/20 cursor-pointer disabled:opacity-50"
                >
                  <CloudUpload className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Seed Portfolio to Cloud</span>
                </button>
              </div>

              <div className="rounded-3xl border border-white/12 bg-white/[0.03] p-6 space-y-4">
                <h2 className="text-base font-bold text-white">Quick Actions</h2>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setTab('works');
                      setWorkToolsStr('Adobe Illustrator, Adobe Photoshop');
                      setEditingWork({
                        category: 'printdesign',
                        aspect: 'wide',
                        order: data.works.length,
                      });
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-blue-600 to-cyan-500 px-4 py-2 text-xs font-bold text-white cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Add New Design</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setTab('media')}
                    className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-500/10 px-4 py-2 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/20 cursor-pointer"
                  >
                    <Upload className="h-4 w-4" />
                    <span>Upload Images</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTab('publications');
                      setEditingPub({ kind: 'article', order: data.publications.length });
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/35 bg-cyan-500/10 px-4 py-2 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/20 cursor-pointer"
                  >
                    <BookOpen className="h-4 w-4" />
                    <span>Add Article / Review</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTab('services');
                      setEditingService({ accent: 'cyan', order: data.services.length });
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.05] px-4 py-2 text-xs font-semibold text-white hover:border-cyan-400/50 cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Add Service</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setTab('settings')}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.05] px-4 py-2 text-xs font-semibold text-white hover:border-cyan-400/50 cursor-pointer"
                  >
                    <Settings className="h-4 w-4" />
                    <span>Edit Profile Info</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* DESIGNS / WORKS */}
          {tab === 'works' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-xl font-extrabold text-white">Designs &amp; Portfolio Works</h2>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setWorkToolsStr('Adobe After Effects, Adobe Premiere Pro, Illustrator');
                      setEditingWork({
                        category: 'eventbranding',
                        aspect: 'wide',
                        order: data.works.length,
                        videoUrl: '',
                      });
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/35 bg-cyan-500/10 px-4 py-2 text-xs font-bold text-cyan-200 hover:bg-cyan-500/20 cursor-pointer"
                  >
                    <Video className="h-4 w-4" />
                    <span>Add Event Video</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setWorkToolsStr('Adobe Illustrator, Adobe Photoshop');
                      setEditingWork({
                        category: 'printdesign',
                        aspect: 'wide',
                        order: data.works.length,
                      });
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-blue-600 to-cyan-500 px-4 py-2 text-xs font-bold text-white cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Add Design</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {data.works.length === 0 ? (
                  <div className="col-span-full rounded-2xl border border-dashed border-white/15 bg-white/[0.02] px-6 py-10 text-center text-sm text-slate-400">
                    No designs yet. Click <span className="font-semibold text-cyan-300">Add Design</span> to upload your work.
                  </div>
                ) : (
                data.works.map((w) => (
                  <div
                    key={w.id}
                    className="overflow-hidden rounded-2xl border border-white/12 bg-white/[0.03]"
                  >
                    <div className="relative aspect-[16/10] overflow-hidden bg-[#040812]">
                      {(() => {
                        const v = parseVideoEmbed(w.videoUrl);
                        const thumb = w.image || v?.thumbnailUrl || '';
                        return (
                          <>
                            {thumb ? (
                              <ResilientImage
                                src={thumb}
                                alt={w.title}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 bg-gradient-to-br from-[#0b1b3a] to-[#091224] text-cyan-300">
                                <Video className="h-8 w-8" aria-hidden="true" />
                                <span className="text-[11px] font-semibold">
                                  {v?.platform === 'youtube' ? 'YouTube Video' : 'Facebook Video'}
                                </span>
                              </div>
                            )}
                            {v && (
                              <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full border border-white/20 bg-slate-950/80 px-2 py-0.5 text-[10px] font-semibold text-cyan-300 backdrop-blur-sm">
                                <Play className="h-2.5 w-2.5 fill-current" />
                                <span>{v.platform === 'youtube' ? 'YouTube' : 'Facebook'}</span>
                              </span>
                            )}
                          </>
                        );
                      })()}
                    </div>
                    <div className="p-4 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="truncate text-sm font-bold text-white">{w.title}</h3>
                          <p className="text-xs text-cyan-400">
                            {w.categoryLabel} · Order {w.order}
                          </p>
                        </div>
                      </div>
                      <p className="line-clamp-2 text-xs text-slate-400">{w.description}</p>
                      <div className="flex items-center gap-2 pt-2 border-t border-white/10">
                        <button
                          type="button"
                          onClick={() => {
                            setWorkToolsStr(w.tools.join(', '));
                            setEditingWork(w);
                          }}
                          className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-cyan-400/50 cursor-pointer"
                        >
                          <Pencil className="h-3 w-3" />
                          <span>Edit</span>
                        </button>
                        {confirmDelete === w.id ? (
                          <>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => void handleDeleteWork(w.id)}
                              className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-bold text-white cursor-pointer"
                            >
                              Confirm
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDelete(null)}
                              className="rounded-lg border border-white/15 px-2.5 py-1.5 text-xs text-slate-300 cursor-pointer"
                            >
                              Cancel
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDelete(w.id)}
                            className="inline-flex items-center gap-1 rounded-lg border border-rose-500/25 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-300 hover:border-rose-400 cursor-pointer"
                          >
                            <Trash2 className="h-3 w-3" />
                            <span>Delete</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))
                )}
              </div>
            </div>
          )}

          {/* DIRECT IMAGE UPLOAD / MEDIA LIBRARY */}
          {tab === 'media' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-extrabold text-white">Direct Image Upload &amp; Gallery</h2>
                  <p className="text-xs text-slate-400">
                    Upload photos directly from your phone or computer. Images auto-compress and stay ready to use in Designs, Articles, Portrait, and Logo.
                  </p>
                </div>
                <div>
                  <input
                    ref={mediaInputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={(e) => void handleUploadMediaFiles(e.target.files)}
                  />
                  <button
                    type="button"
                    disabled={uploadingMedia}
                    onClick={() => mediaInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-blue-600 to-cyan-500 px-4 py-2 text-xs font-bold text-white cursor-pointer disabled:opacity-50"
                  >
                    {uploadingMedia ? (
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <Upload className="h-4 w-4" aria-hidden="true" />
                    )}
                    <span>{uploadingMedia ? 'Uploading...' : 'Add Images'}</span>
                  </button>
                </div>
              </div>

              {/* Dropzone */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setMediaDragOver(true);
                }}
                onDragLeave={() => setMediaDragOver(false)}
                onDrop={handleMediaDrop}
                onClick={() => !uploadingMedia && mediaInputRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if ((e.key === 'Enter' || e.key === ' ') && !uploadingMedia) {
                    e.preventDefault();
                    mediaInputRef.current?.click();
                  }
                }}
                className={`flex flex-col items-center justify-center rounded-3xl border-2 border-dashed px-6 py-10 text-center transition-colors cursor-pointer ${
                  mediaDragOver
                    ? 'border-cyan-400 bg-cyan-500/12'
                    : 'border-white/15 bg-white/[0.03] hover:border-cyan-400/50 hover:bg-cyan-500/[0.04]'
                }`}
              >
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-cyan-400/30 bg-cyan-500/10 text-cyan-300">
                  {uploadingMedia ? (
                    <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
                  ) : (
                    <Upload className="h-6 w-6" aria-hidden="true" />
                  )}
                </div>
                <p className="text-sm font-bold text-white">
                  {uploadingMedia
                    ? 'Compressing & uploading your images...'
                    : 'Drop images here or click to choose from device'}
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Supports PNG, JPG, WebP, GIF · Multiple files allowed · Auto-optimized under 450 KB
                </p>
              </div>

              {mediaList.length === 0 ? (
                <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-10 text-center text-sm text-slate-400">
                  No images uploaded yet. Use the upload box above to add your designs, covers, portrait, or logo directly.
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {mediaList.map((img) => {
                    const isEditing = editingMediaId === img.id;
                    const isPortrait = settingsDraft.portrait === buildMediaRef(img.id);
                    const isLogo = settingsDraft.logoMarkPng === buildMediaRef(img.id);
                    return (
                      <div
                        key={img.id}
                        className="overflow-hidden rounded-2xl border border-white/12 bg-white/[0.03] flex flex-col"
                      >
                        <div className="relative aspect-[16/10] overflow-hidden bg-[#040812]">
                          <img
                            src={img.dataUrl}
                            alt={img.title}
                            className="h-full w-full object-cover"
                          />
                          {(isPortrait || isLogo) && (
                            <span className="absolute top-2 left-2 rounded-full bg-cyan-600/90 px-2.5 py-0.5 text-[10px] font-bold text-white shadow">
                              {isPortrait ? 'Active Portrait' : 'Active Logo'}
                            </span>
                          )}
                        </div>
                        <div className="flex flex-1 flex-col justify-between p-3.5 space-y-3">
                          <div className="space-y-1">
                            {isEditing ? (
                              <div className="flex items-center gap-1.5">
                                <input
                                  value={editingMediaTitle}
                                  onChange={(e) => setEditingMediaTitle(e.target.value)}
                                  className="min-w-0 flex-1 rounded-lg border border-cyan-400/50 bg-[#02050e] px-2 py-1 text-xs text-white focus:outline-none"
                                  autoFocus
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                      e.preventDefault();
                                      void handleRenameMedia(img.id);
                                    } else if (e.key === 'Escape') {
                                      setEditingMediaId(null);
                                    }
                                  }}
                                />
                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={() => void handleRenameMedia(img.id)}
                                  className="rounded-lg bg-cyan-600 px-2 py-1 text-[11px] font-bold text-white cursor-pointer"
                                >
                                  Save
                                </button>
                              </div>
                            ) : (
                              <h3 className="truncate text-sm font-bold text-white">{img.title}</h3>
                            )}
                            <p className="font-mono-num text-[11px] text-slate-400">
                              {img.width}×{img.height} · {formatBytes(img.sizeBytes)}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5 border-t border-white/10 pt-2.5">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingMediaId(img.id);
                                setEditingMediaTitle(img.title);
                              }}
                              className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/[0.04] px-2.5 py-1 text-[11px] font-semibold text-slate-200 hover:border-cyan-400/50 cursor-pointer"
                            >
                              <Pencil className="h-3 w-3" />
                              <span>Rename</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => void handleCopyMediaRef(img.id)}
                              className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/[0.04] px-2.5 py-1 text-[11px] font-semibold text-slate-200 hover:border-cyan-400/50 cursor-pointer"
                            >
                              <Copy className="h-3 w-3" />
                              <span>Copy</span>
                            </button>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => void handleUseMediaForSettings(img.id, 'portrait')}
                              className="inline-flex items-center gap-1 rounded-lg border border-cyan-400/30 bg-cyan-500/10 px-2.5 py-1 text-[11px] font-semibold text-cyan-200 hover:bg-cyan-500/20 cursor-pointer disabled:opacity-50"
                            >
                              <UserCircle2 className="h-3 w-3" />
                              <span>Portrait</span>
                            </button>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => void handleUseMediaForSettings(img.id, 'logoMarkPng')}
                              className="inline-flex items-center gap-1 rounded-lg border border-emerald-400/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-200 hover:bg-emerald-500/20 cursor-pointer disabled:opacity-50"
                            >
                              <ImageIcon className="h-3 w-3" />
                              <span>Logo</span>
                            </button>

                            {confirmDelete === img.id ? (
                              <>
                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={() => void handleDeleteMedia(img.id)}
                                  className="ml-auto rounded-lg bg-rose-600 px-2.5 py-1 text-[11px] font-bold text-white cursor-pointer"
                                >
                                  Confirm
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDelete(null)}
                                  className="rounded-lg border border-white/15 px-2 py-1 text-[11px] text-slate-300 cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDelete(img.id)}
                                className="ml-auto inline-flex items-center gap-1 rounded-lg border border-rose-500/25 bg-rose-500/10 px-2.5 py-1 text-[11px] font-semibold text-rose-300 hover:border-rose-400 cursor-pointer"
                              >
                                <Trash2 className="h-3 w-3" />
                                <span>Delete</span>
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* SERVICES */}
          {tab === 'services' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-xl font-extrabold text-white">Services &amp; Expertise</h2>
                <button
                  type="button"
                  onClick={() => setEditingService({ accent: 'cyan', order: data.services.length })}
                  className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-blue-600 to-cyan-500 px-4 py-2 text-xs font-bold text-white cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  <span>Add Service</span>
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {data.services.map((s) => (
                  <div
                    key={s.id}
                    className="flex flex-col justify-between rounded-2xl border border-white/12 bg-white/[0.03] p-5 space-y-3"
                  >
                    <div>
                      <p className="text-xs font-semibold text-cyan-400 capitalize">
                        {s.accent} · Order {s.order}
                      </p>
                      <h3 className="mt-1 text-base font-bold text-white">{s.title}</h3>
                      <p className="mt-1 text-xs leading-relaxed text-slate-400">{s.desc}</p>
                    </div>
                    <div className="flex items-center gap-2 border-t border-white/10 pt-3">
                      <button
                        type="button"
                        onClick={() => setEditingService(s)}
                        className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-cyan-400/50 cursor-pointer"
                      >
                        <Pencil className="h-3 w-3" />
                        <span>Edit</span>
                      </button>
                      {confirmDelete === s.id ? (
                        <>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => void handleDeleteService(s.id)}
                            className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-bold text-white cursor-pointer"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDelete(null)}
                            className="rounded-lg border border-white/15 px-2.5 py-1.5 text-xs text-slate-300 cursor-pointer"
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDelete(s.id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-500/25 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-300 cursor-pointer"
                        >
                          <Trash2 className="h-3 w-3" />
                          <span>Delete</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SKILLS / TOOLS */}
          {tab === 'skills' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-xl font-extrabold text-white">Software &amp; Tools</h2>
                <button
                  type="button"
                  onClick={() => setEditingSkill({ label: 'T', order: data.skills.length })}
                  className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-blue-600 to-cyan-500 px-4 py-2 text-xs font-bold text-white cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  <span>Add Tool</span>
                </button>
              </div>

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                {data.skills.map((sk) => (
                  <div
                    key={sk.id}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-white/12 bg-white/[0.03] p-4"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cyan-400/25 bg-cyan-500/10 text-xs font-extrabold text-cyan-300">
                        {sk.label}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-white">{sk.name}</p>
                        <p className="text-[11px] text-slate-500">Order {sk.order}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        aria-label={`Edit ${sk.name}`}
                        onClick={() => setEditingSkill(sk)}
                        className="rounded-lg border border-white/12 p-1.5 text-slate-300 hover:border-cyan-400/50 hover:text-white cursor-pointer"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      {confirmDelete === sk.id ? (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void handleDeleteSkill(sk.id)}
                          className="rounded-lg bg-rose-600 px-2 py-1 text-[11px] font-bold text-white cursor-pointer"
                        >
                          Sure?
                        </button>
                      ) : (
                        <button
                          type="button"
                          aria-label={`Delete ${sk.name}`}
                          onClick={() => setConfirmDelete(sk.id)}
                          className="rounded-lg border border-rose-500/25 bg-rose-500/10 p-1.5 text-rose-300 hover:border-rose-400 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* EDUCATION & COURSES */}
          {tab === 'education' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-xl font-extrabold text-white">Education &amp; Courses</h2>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setEditingEdu({ kind: 'academic', order: data.educationAcademic.length })
                    }
                    className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-blue-600 to-cyan-500 px-4 py-2 text-xs font-bold text-white cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Add Academic</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setEditingEdu({ kind: 'course', order: data.educationCourses.length })
                    }
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.05] px-4 py-2 text-xs font-semibold text-white hover:border-cyan-400/50 cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Add Course</span>
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                {allEdu.map((entry) => (
                  <div
                    key={entry.id}
                    className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/12 bg-white/[0.03] p-4"
                  >
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-cyan-400">
                        {entry.kind === 'academic' ? 'Academic' : 'Course'} · {entry.year} · Order{' '}
                        {entry.order}
                      </p>
                      <h3 className="text-sm font-bold text-white">{entry.degree}</h3>
                      <p className="text-xs text-slate-400">
                        {[entry.institute, entry.group, entry.gpa].filter(Boolean).join(' · ')}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingEdu(entry)}
                        className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-cyan-400/50 cursor-pointer"
                      >
                        <Pencil className="h-3 w-3" />
                        <span>Edit</span>
                      </button>
                      {confirmDelete === entry.id ? (
                        <>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => void handleDeleteEdu(entry.id)}
                            className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-bold text-white cursor-pointer"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDelete(null)}
                            className="rounded-lg border border-white/15 px-2.5 py-1.5 text-xs text-slate-300 cursor-pointer"
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDelete(entry.id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-500/25 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-300 cursor-pointer"
                        >
                          <Trash2 className="h-3 w-3" />
                          <span>Delete</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ARTICLES & INTERVIEWS */}
          {tab === 'publications' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-extrabold text-white">Articles, Interviews &amp; Book Reviews</h2>
                  <p className="text-xs text-slate-400">
                    Add written articles, YouTube interviews, or standalone book reviews (with optional external link).
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setEditingPub({ kind: 'article', order: data.publications.length })
                  }
                  className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-blue-600 to-cyan-500 px-4 py-2 text-xs font-bold text-white cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  <span>Add Entry</span>
                </button>
              </div>

              {data.publications.length === 0 ? (
                <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-10 text-center text-sm text-slate-400">
                  No articles, interviews, or book reviews added yet. Click &ldquo;Add Entry&rdquo; to publish your first one.
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {data.publications.map((pub) => {
                    const thumb = getPreviewThumbnail(pub.image, pub.url);
                    const domain = pub.source || getPublicationDomain(pub.url);
                    const hasUrl = isSafeHttpUrl(pub.url);
                    const kindLabel =
                      pub.kind === 'interview'
                        ? 'Interview'
                        : pub.kind === 'book_review'
                          ? 'Book Review'
                          : 'Article';
                    return (
                      <div
                        key={pub.id}
                        className="overflow-hidden rounded-2xl border border-white/12 bg-white/[0.03]"
                      >
                        <div className="aspect-[16/9] overflow-hidden bg-[#040812]">
                          {thumb ? (
                            <ResilientImage
                              src={thumb}
                              alt={pub.title}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full flex-col items-center justify-center text-slate-400">
                              <Link2 className="h-7 w-7 text-cyan-400/70" />
                              <span className="mt-2 text-xs">{domain || kindLabel}</span>
                            </div>
                          )}
                        </div>
                        <div className="p-4 space-y-2">
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-cyan-400">
                            {kindLabel} · {domain || (pub.kind === 'book_review' ? 'Review' : 'link')} · Order {pub.order}
                          </p>
                          <h3 className="line-clamp-2 text-sm font-bold text-white">{pub.title}</h3>
                          {pub.excerpt && (
                            <p className="line-clamp-2 text-xs text-slate-400">{pub.excerpt}</p>
                          )}
                          <div className="flex items-center gap-2 border-t border-white/10 pt-2">
                            <button
                              type="button"
                              onClick={() => setEditingPub(pub)}
                              className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-cyan-400/50 cursor-pointer"
                            >
                              <Pencil className="h-3 w-3" />
                              <span>Edit</span>
                            </button>
                            {hasUrl && (
                              <a
                                href={pub.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:border-cyan-400/40"
                              >
                                <ExternalLink className="h-3 w-3" />
                                <span>Open</span>
                              </a>
                            )}
                            {confirmDelete === pub.id ? (
                              <>
                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={() => void handleDeletePublication(pub.id)}
                                  className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-bold text-white cursor-pointer"
                                >
                                  Confirm
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDelete(null)}
                                  className="rounded-lg border border-white/15 px-2.5 py-1.5 text-xs text-slate-300 cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDelete(pub.id)}
                                className="ml-auto inline-flex items-center gap-1 rounded-lg border border-rose-500/25 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-300 cursor-pointer"
                              >
                                <Trash2 className="h-3 w-3" />
                                <span>Delete</span>
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* INQUIRIES INBOX */}
          {tab === 'inquiries' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-extrabold text-white">Client Inquiries Inbox</h2>
                  <p className="text-xs text-slate-400">
                    Submissions from your portfolio contact form (private to admin).
                  </p>
                </div>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void loadInquiries()}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3.5 py-1.5 text-xs font-semibold text-slate-200 hover:border-cyan-400/50 cursor-pointer"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Reload</span>
                </button>
              </div>

              {inquiries.length === 0 ? (
                <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-10 text-center text-sm text-slate-400">
                  No inquiries yet. Messages submitted on your Contact section will appear here automatically.
                </div>
              ) : (
                <div className="space-y-3.5">
                  {inquiries.map((inq) => (
                    <div
                      key={inq.id}
                      className="rounded-2xl border border-white/12 bg-white/[0.03] p-5 space-y-3"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-sm font-bold text-white">{inq.name}</h3>
                            <span
                              className={`text-[11px] font-semibold uppercase ${
                                inq.status === 'new'
                                  ? 'text-cyan-400'
                                  : inq.status === 'replied'
                                    ? 'text-emerald-400'
                                    : 'text-slate-400'
                              }`}
                            >
                              · {inq.status}
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs text-slate-400">
                            {[inq.email, inq.projectType, inq.channel].filter(Boolean).join(' · ')}
                          </p>
                        </div>
                        <span className="font-mono-num text-[11px] text-slate-500">
                          {new Date(inq.createdAtMs).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-200">
                        {inq.message}
                      </p>
                      <div className="flex flex-wrap items-center gap-2 border-t border-white/10 pt-3">
                        {(['new', 'read', 'replied'] as InquiryStatus[]).map((st) => (
                          <button
                            key={st}
                            type="button"
                            disabled={busy || inq.status === st}
                            onClick={() => void handleInquiryStatus(inq.id, st)}
                            className={`rounded-lg border px-2.5 py-1 text-xs font-semibold capitalize cursor-pointer disabled:opacity-50 ${
                              inq.status === st
                                ? 'border-cyan-400/50 bg-cyan-500/20 text-cyan-200'
                                : 'border-white/12 bg-white/[0.03] text-slate-300 hover:border-cyan-400/40'
                            }`}
                          >
                            {st}
                          </button>
                        ))}
                        {inq.email && (
                          <a
                            href={`mailto:${inq.email}`}
                            className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-2.5 py-1 text-xs font-semibold text-slate-200 hover:border-cyan-400/50"
                          >
                            <Mail className="h-3 w-3" />
                            <span>Email</span>
                          </a>
                        )}
                        <a
                          href={`${data.settings.whatsappUrl}?text=${encodeURIComponent(`Hi ${inq.name}, thanks for reaching out regarding ${inq.projectType || 'your design project'}!`)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-xs font-semibold text-emerald-300"
                        >
                          <MessageCircle className="h-3 w-3" />
                          <span>WhatsApp</span>
                        </a>
                        {confirmDelete === inq.id ? (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => void handleDeleteInquiry(inq.id)}
                            className="ml-auto rounded-lg bg-rose-600 px-2.5 py-1 text-xs font-bold text-white cursor-pointer"
                          >
                            Confirm Delete
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDelete(inq.id)}
                            className="ml-auto rounded-lg border border-rose-500/25 bg-rose-500/10 px-2.5 py-1 text-xs font-semibold text-rose-300 cursor-pointer"
                          >
                            Delete
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* HOW I WORK (PROCESS) */}
          {tab === 'process' && (
            <SiteItemsTab
              kind="process"
              heading="How I Work"
              description="Add, edit, reorder, or delete the workflow steps shown on your portfolio."
              addLabel="Add Step"
              items={data.processSteps}
              busy={busy}
              setBusy={setBusy}
              onRefresh={onRefresh}
              showToast={showToast}
            />
          )}

          {/* FAQ */}
          {tab === 'faq' && (
            <SiteItemsTab
              kind="faq"
              heading="FAQ"
              description="Add, edit, reorder, or delete frequently asked questions in English and Bengali."
              addLabel="Add Question"
              items={data.faqs}
              busy={busy}
              setBusy={setBusy}
              onRefresh={onRefresh}
              showToast={showToast}
            />
          )}

          {/* PERSONAL DETAILS */}
          {tab === 'personal_details' && (
            <SiteItemsTab
              kind="personal_detail"
              heading="Personal Details"
              description="Edit the Personal Details list inside the Education & Credentials section."
              addLabel="Add Detail"
              items={data.personalDetails}
              busy={busy}
              setBusy={setBusy}
              onRefresh={onRefresh}
              showToast={showToast}
            />
          )}

          {/* SOCIAL LINKS */}
          {tab === 'social_links' && (
            <SiteItemsTab
              kind="social_link"
              heading="Social Links"
              description="Manage WhatsApp, Behance, Facebook, Telegram, LinkedIn, Instagram, YouTube, or custom social links."
              addLabel="Add Social Link"
              items={data.socialLinks}
              busy={busy}
              setBusy={setBusy}
              onRefresh={onRefresh}
              showToast={showToast}
            />
          )}

          {/* USEFUL LINKS */}
          {tab === 'useful_links' && (
            <SiteItemsTab
              kind="useful_link"
              heading="Useful Links"
              description="Manage the external links displayed in the Useful Links section at the bottom of your site."
              addLabel="Add Link"
              items={data.usefulLinks}
              busy={busy}
              setBusy={setBusy}
              onRefresh={onRefresh}
              showToast={showToast}
            />
          )}

          {/* SITE SETTINGS */}
          {tab === 'settings' && (
            <form
              onSubmit={(e) => void handleSaveSettings(e)}
              className="rounded-3xl border border-white/12 bg-white/[0.03] p-6 sm:p-7 space-y-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                <div>
                  <h2 className="text-xl font-extrabold text-white">Profile &amp; Site Settings</h2>
                  <p className="text-xs text-slate-400">
                    Update your hero headlines, contact info, metrics, and image URLs.
                  </p>
                </div>
                <button
                  type="submit"
                  disabled={busy}
                  className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-blue-600 to-cyan-500 px-5 py-2 text-xs font-bold text-white cursor-pointer disabled:opacity-50"
                >
                  <Save className="h-3.5 w-3.5" />
                  <span>{busy ? 'Saving...' : 'Save Settings'}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className={LABEL_CLS}>Name (EN)</label>
                  <input
                    className={INPUT_CLS}
                    value={settingsDraft.name}
                    onChange={(e) => setSettingsDraft({ ...settingsDraft, name: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className={LABEL_CLS}>Name (বাংলা)</label>
                  <input
                    className={INPUT_CLS}
                    value={settingsDraft.nameBn}
                    onChange={(e) => setSettingsDraft({ ...settingsDraft, nameBn: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className={LABEL_CLS}>Full Name (EN)</label>
                  <input
                    className={INPUT_CLS}
                    value={settingsDraft.fullName}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, fullName: e.target.value })
                    }
                    required
                  />
                </div>
                <div>
                  <label className={LABEL_CLS}>Full Name (বাংলা)</label>
                  <input
                    className={INPUT_CLS}
                    value={settingsDraft.fullNameBn}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, fullNameBn: e.target.value })
                    }
                    required
                  />
                </div>
                <div>
                  <label className={LABEL_CLS}>Role (EN)</label>
                  <input
                    className={INPUT_CLS}
                    value={settingsDraft.role}
                    onChange={(e) => setSettingsDraft({ ...settingsDraft, role: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className={LABEL_CLS}>Role (বাংলা)</label>
                  <input
                    className={INPUT_CLS}
                    value={settingsDraft.roleBn}
                    onChange={(e) => setSettingsDraft({ ...settingsDraft, roleBn: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className={LABEL_CLS}>Hero Tagline Line 1 (EN)</label>
                  <input
                    className={INPUT_CLS}
                    value={settingsDraft.heroLeadLine1}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, heroLeadLine1: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className={LABEL_CLS}>Hero Tagline Line 1 (বাংলা)</label>
                  <input
                    className={INPUT_CLS}
                    value={settingsDraft.heroLeadLine1Bn}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, heroLeadLine1Bn: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className={LABEL_CLS}>Hero Tagline Line 2 (EN)</label>
                  <input
                    className={INPUT_CLS}
                    value={settingsDraft.heroLeadLine2}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, heroLeadLine2: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className={LABEL_CLS}>Hero Tagline Line 2 (বাংলা)</label>
                  <input
                    className={INPUT_CLS}
                    value={settingsDraft.heroLeadLine2Bn}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, heroLeadLine2Bn: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className={LABEL_CLS}>Phone (Display)</label>
                  <input
                    className={INPUT_CLS}
                    value={settingsDraft.phone}
                    onChange={(e) => setSettingsDraft({ ...settingsDraft, phone: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className={LABEL_CLS}>Phone (International / tel: Link)</label>
                  <input
                    className={INPUT_CLS}
                    value={settingsDraft.phoneIntl}
                    placeholder="+8801779100315"
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, phoneIntl: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className={LABEL_CLS}>Public Email</label>
                  <input
                    type="email"
                    className={INPUT_CLS}
                    value={settingsDraft.email}
                    onChange={(e) => setSettingsDraft({ ...settingsDraft, email: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className={LABEL_CLS}>Location (EN)</label>
                  <input
                    className={INPUT_CLS}
                    value={settingsDraft.location}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, location: e.target.value })
                    }
                    required
                  />
                </div>
                <div>
                  <label className={LABEL_CLS}>Location (বাংলা)</label>
                  <input
                    className={INPUT_CLS}
                    value={settingsDraft.locationBn}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, locationBn: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className={LABEL_CLS}>WhatsApp URL</label>
                  <input
                    className={INPUT_CLS}
                    value={settingsDraft.whatsappUrl}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, whatsappUrl: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className={LABEL_CLS}>Behance URL</label>
                  <input
                    className={INPUT_CLS}
                    value={settingsDraft.behanceUrl}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, behanceUrl: e.target.value })
                    }
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className={LABEL_CLS}>Summary Bio (EN)</label>
                  <textarea
                    rows={3}
                    className={INPUT_CLS}
                    value={settingsDraft.summary}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, summary: e.target.value })
                    }
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className={LABEL_CLS}>Summary Bio (বাংলা)</label>
                  <textarea
                    rows={3}
                    className={INPUT_CLS}
                    value={settingsDraft.summaryBn}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, summaryBn: e.target.value })
                    }
                  />
                </div>
                <div className="sm:col-span-2">
                  <ImageUploadField
                    label="Portrait Image (Upload or URL)"
                    value={settingsDraft.portrait}
                    onChange={(next) => setSettingsDraft({ ...settingsDraft, portrait: next })}
                    media={mediaList}
                    onUploaded={handleMediaUploaded}
                    maxDim={960}
                    preserveTransparency
                  />
                </div>
                <div className="sm:col-span-2">
                  <ImageUploadField
                    label="Navbar Logo Mark PNG (Upload or URL)"
                    value={settingsDraft.logoMarkPng}
                    onChange={(next) => setSettingsDraft({ ...settingsDraft, logoMarkPng: next })}
                    media={mediaList}
                    onUploaded={handleMediaUploaded}
                    maxDim={600}
                    preserveTransparency
                  />
                </div>
                <div className="sm:col-span-2">
                  <ImageUploadField
                    label="Footer Logo PNG (Upload or URL)"
                    value={settingsDraft.logoPng}
                    onChange={(next) => setSettingsDraft({ ...settingsDraft, logoPng: next })}
                    media={mediaList}
                    onUploaded={handleMediaUploaded}
                    maxDim={600}
                    preserveTransparency
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 border-t border-white/10 pt-4 sm:grid-cols-3">
                {(
                  [
                    { n: 1, valKey: 'stat1Value', lblKey: 'stat1Label', lblBnKey: 'stat1LabelBn' },
                    { n: 2, valKey: 'stat2Value', lblKey: 'stat2Label', lblBnKey: 'stat2LabelBn' },
                    { n: 3, valKey: 'stat3Value', lblKey: 'stat3Label', lblBnKey: 'stat3LabelBn' },
                  ] as const
                ).map(({ n, valKey, lblKey, lblBnKey }) => (
                  <div key={n} className="space-y-2 rounded-2xl border border-white/10 bg-[#050b18]/70 p-3.5">
                    <label className={LABEL_CLS}>Stat {n} Value</label>
                    <input
                      className={INPUT_CLS}
                      value={settingsDraft[valKey]}
                      onChange={(e) =>
                        setSettingsDraft({
                          ...settingsDraft,
                          [valKey]: e.target.value,
                        })
                      }
                    />
                    <label className={LABEL_CLS}>Stat {n} Label (EN)</label>
                    <input
                      className={INPUT_CLS}
                      value={settingsDraft[lblKey]}
                      onChange={(e) =>
                        setSettingsDraft({
                          ...settingsDraft,
                          [lblKey]: e.target.value,
                        })
                      }
                    />
                    <label className={LABEL_CLS}>Stat {n} Label (বাংলা)</label>
                    <input
                      className={INPUT_CLS}
                      value={settingsDraft[lblBnKey]}
                      onChange={(e) =>
                        setSettingsDraft({
                          ...settingsDraft,
                          [lblBnKey]: e.target.value,
                        })
                      }
                    />
                  </div>
                ))}
              </div>
            </form>
          )}
        </main>
      </div>

      {/* Work Add/Edit Modal */}
      {editingWork && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <form
            onSubmit={(e) => void handleSaveWork(e)}
            className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-cyan-500/30 bg-[#0b1326] p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-lg font-bold text-white">
                {editingWork.id ? 'Edit Design Work' : 'Add Design Work'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingWork(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div>
                <label className={LABEL_CLS}>Title (EN)</label>
                <input
                  required
                  className={INPUT_CLS}
                  value={editingWork.title ?? ''}
                  onChange={(e) => setEditingWork({ ...editingWork, title: e.target.value })}
                />
              </div>
              <div>
                <label className={LABEL_CLS}>Title (বাংলা)</label>
                <input
                  className={INPUT_CLS}
                  value={editingWork.titleBn ?? ''}
                  onChange={(e) => setEditingWork({ ...editingWork, titleBn: e.target.value })}
                />
              </div>
              <div>
                <label className={LABEL_CLS}>Category</label>
                <select
                  className={INPUT_CLS}
                  value={editingWork.category ?? 'printdesign'}
                  onChange={(e) =>
                    setEditingWork({
                      ...editingWork,
                      category: e.target.value as Exclude<DesignCategory, 'all'>,
                    })
                  }
                >
                  <option value="printdesign">Print Design</option>
                  <option value="socialmediadesign">Social Media Design</option>
                  <option value="typography">Typography &amp; Logo</option>
                  <option value="eventbranding">Event Branding (Video / Design)</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className={LABEL_CLS}>Aspect</label>
                  <select
                    className={INPUT_CLS}
                    value={editingWork.aspect ?? 'wide'}
                    onChange={(e) =>
                      setEditingWork({
                        ...editingWork,
                        aspect: e.target.value === 'square' ? 'square' : 'wide',
                      })
                    }
                  >
                    <option value="wide">Wide</option>
                    <option value="square">Square</option>
                  </select>
                </div>
                <div>
                  <label className={LABEL_CLS}>Order</label>
                  <input
                    type="number"
                    min={0}
                    className={INPUT_CLS}
                    value={editingWork.order ?? 0}
                    onChange={(e) =>
                      setEditingWork({ ...editingWork, order: Number(e.target.value) || 0 })
                    }
                  />
                </div>
              </div>
              <div className="sm:col-span-2 space-y-2">
                <label className={LABEL_CLS}>
                  Video Link — YouTube / Facebook (Optional{editingWork.category === 'eventbranding' ? ' · Recommended for Event Branding' : ''})
                </label>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <input
                    type="url"
                    placeholder="https://www.youtube.com/watch?v=... বা https://www.facebook.com/share/v/..."
                    className={INPUT_CLS}
                    value={editingWork.videoUrl ?? ''}
                    onChange={(e) => {
                      const nextUrl = e.target.value;
                      setVideoFetchMsg(null);
                      const ytThumb = !editingWork.image ? getAutoVideoThumbnail(nextUrl) : '';
                      setEditingWork({
                        ...editingWork,
                        videoUrl: nextUrl,
                        ...(ytThumb ? { image: ytThumb } : {}),
                      });
                      if (
                        /facebook\.com\/share\/(v|r)\//i.test(nextUrl) ||
                        /fb\.watch\//i.test(nextUrl)
                      ) {
                        void handleFetchVideoMeta(nextUrl);
                      }
                    }}
                  />
                  <button
                    type="button"
                    disabled={resolvingVideo || !editingWork.videoUrl?.trim()}
                    onClick={() => void handleFetchVideoMeta()}
                    className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-cyan-400/40 bg-cyan-500/15 px-3.5 py-2 text-xs font-bold text-cyan-200 transition-colors hover:bg-cyan-500/25 cursor-pointer disabled:opacity-50"
                  >
                    {resolvingVideo ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                    ) : (
                      <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>{resolvingVideo ? 'Fetching...' : 'Fetch Thumbnail'}</span>
                  </button>
                </div>
                {videoFetchMsg && (
                  <p
                    className={`text-[11px] font-medium ${
                      videoFetchMsg.kind === 'ok' ? 'text-emerald-300' : 'text-amber-300'
                    }`}
                  >
                    {videoFetchMsg.text}
                  </p>
                )}
                {editingWork.videoUrl?.trim() && (() => {
                  const preview = parseVideoEmbed(editingWork.videoUrl);
                  if (!preview) {
                    return (
                      <p className="text-[11px] font-medium text-amber-300">
                        YouTube (watch, youtu.be, shorts) বা Facebook (share/v, watch, video, reel, fb.watch) ভিডিও লিংক দিন।
                      </p>
                    );
                  }
                  const isUnresolvedShare =
                    preview.platform === 'facebook' &&
                    (/\/share\/(v|r)\//i.test(preview.originalUrl) || /fb\.watch/i.test(preview.originalUrl));
                  return (
                    <div className="overflow-hidden rounded-2xl border border-cyan-500/30 bg-[#040812] p-2">
                      <p className="mb-1.5 px-1 text-[11px] font-semibold text-cyan-300">
                        {isUnresolvedShare
                          ? 'Converting Facebook share link to embeddable reel/video URL...'
                          : preview.platform === 'youtube'
                            ? 'YouTube video detected — ready to embed'
                            : 'Facebook video detected — ready to embed (make sure the post is Public)'}
                      </p>
                      <div
                        className={
                          preview.isPortrait
                            ? 'mx-auto aspect-[9/16] w-full max-w-[260px] overflow-hidden rounded-xl bg-black'
                            : 'aspect-video w-full overflow-hidden rounded-xl bg-black'
                        }
                      >
                        <iframe
                          src={preview.embedUrl}
                          title="Video preview"
                          className="h-full w-full border-0"
                          allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                          allowFullScreen
                          referrerPolicy="strict-origin-when-cross-origin"
                        />
                      </div>
                    </div>
                  );
                })()}
              </div>
              <div className="sm:col-span-2">
                <ImageUploadField
                  label={
                    parseVideoEmbed(editingWork.videoUrl)
                      ? 'Cover Thumbnail Image (Optional for Videos — auto-filled for YouTube)'
                      : 'Design Image (Upload Directly or Paste URL)'
                  }
                  value={editingWork.image ?? ''}
                  onChange={(next) => setEditingWork({ ...editingWork, image: next })}
                  media={mediaList}
                  onUploaded={handleMediaUploaded}
                  required={!parseVideoEmbed(editingWork.videoUrl)}
                  maxDim={1280}
                />
              </div>
              <div className="sm:col-span-2">
                <label className={LABEL_CLS}>Tools (comma separated)</label>
                <input
                  className={INPUT_CLS}
                  value={workToolsStr}
                  onChange={(e) => setWorkToolsStr(e.target.value)}
                />
              </div>
              <div className="sm:col-span-2">
                <label className={LABEL_CLS}>Description (EN)</label>
                <textarea
                  required
                  rows={2}
                  className={INPUT_CLS}
                  value={editingWork.description ?? ''}
                  onChange={(e) => setEditingWork({ ...editingWork, description: e.target.value })}
                />
              </div>
              <div className="sm:col-span-2">
                <label className={LABEL_CLS}>Description (বাংলা)</label>
                <textarea
                  rows={2}
                  className={INPUT_CLS}
                  value={editingWork.descriptionBn ?? ''}
                  onChange={(e) =>
                    setEditingWork({ ...editingWork, descriptionBn: e.target.value })
                  }
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingWork(null)}
                className="rounded-xl border border-white/15 px-4 py-2 text-xs font-semibold text-slate-300 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busy}
                className="rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-5 py-2 text-xs font-bold text-white cursor-pointer disabled:opacity-50"
              >
                {busy ? 'Saving...' : 'Save Design'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Service Modal */}
      {editingService && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <form
            onSubmit={(e) => void handleSaveService(e)}
            className="w-full max-w-xl rounded-3xl border border-cyan-500/30 bg-[#0b1326] p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-lg font-bold text-white">
                {editingService.id ? 'Edit Service' : 'Add Service'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingService(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div>
                <label className={LABEL_CLS}>Title (EN)</label>
                <input
                  required
                  className={INPUT_CLS}
                  value={editingService.title ?? ''}
                  onChange={(e) => setEditingService({ ...editingService, title: e.target.value })}
                />
              </div>
              <div>
                <label className={LABEL_CLS}>Title (বাংলা)</label>
                <input
                  className={INPUT_CLS}
                  value={editingService.titleBn ?? ''}
                  onChange={(e) =>
                    setEditingService({ ...editingService, titleBn: e.target.value })
                  }
                />
              </div>
              <div>
                <label className={LABEL_CLS}>Glow Accent Color</label>
                <select
                  className={INPUT_CLS}
                  value={editingService.accent ?? 'cyan'}
                  onChange={(e) =>
                    setEditingService({
                      ...editingService,
                      accent: e.target.value as ExpertiseItem['accent'],
                    })
                  }
                >
                  {ACCENT_OPTIONS.map((a) => (
                    <option key={a} value={a}>
                      {a}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={LABEL_CLS}>Order</label>
                <input
                  type="number"
                  min={0}
                  className={INPUT_CLS}
                  value={editingService.order ?? 0}
                  onChange={(e) =>
                    setEditingService({ ...editingService, order: Number(e.target.value) || 0 })
                  }
                />
              </div>
              <div className="sm:col-span-2">
                <label className={LABEL_CLS}>Description (EN)</label>
                <textarea
                  required
                  rows={2}
                  className={INPUT_CLS}
                  value={editingService.desc ?? ''}
                  onChange={(e) => setEditingService({ ...editingService, desc: e.target.value })}
                />
              </div>
              <div className="sm:col-span-2">
                <label className={LABEL_CLS}>Description (বাংলা)</label>
                <textarea
                  rows={2}
                  className={INPUT_CLS}
                  value={editingService.descBn ?? ''}
                  onChange={(e) =>
                    setEditingService({ ...editingService, descBn: e.target.value })
                  }
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingService(null)}
                className="rounded-xl border border-white/15 px-4 py-2 text-xs font-semibold text-slate-300 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busy}
                className="rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-5 py-2 text-xs font-bold text-white cursor-pointer disabled:opacity-50"
              >
                Save Service
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Skill Modal */}
      {editingSkill && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <form
            onSubmit={(e) => void handleSaveSkill(e)}
            className="w-full max-w-md rounded-3xl border border-cyan-500/30 bg-[#0b1326] p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-lg font-bold text-white">
                {editingSkill.id ? 'Edit Tool' : 'Add Tool'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingSkill(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className={LABEL_CLS}>Software / Tool Name</label>
                <input
                  required
                  placeholder="e.g. Figma"
                  className={INPUT_CLS}
                  value={editingSkill.name ?? ''}
                  onChange={(e) => setEditingSkill({ ...editingSkill, name: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={LABEL_CLS}>Short Icon Label</label>
                  <input
                    required
                    maxLength={6}
                    placeholder="e.g. Fg"
                    className={INPUT_CLS}
                    value={editingSkill.label ?? ''}
                    onChange={(e) => setEditingSkill({ ...editingSkill, label: e.target.value })}
                  />
                </div>
                <div>
                  <label className={LABEL_CLS}>Order</label>
                  <input
                    type="number"
                    min={0}
                    className={INPUT_CLS}
                    value={editingSkill.order ?? 0}
                    onChange={(e) =>
                      setEditingSkill({ ...editingSkill, order: Number(e.target.value) || 0 })
                    }
                  />
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingSkill(null)}
                className="rounded-xl border border-white/15 px-4 py-2 text-xs font-semibold text-slate-300 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busy}
                className="rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-5 py-2 text-xs font-bold text-white cursor-pointer disabled:opacity-50"
              >
                Save Tool
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Education Modal */}
      {editingEdu && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <form
            onSubmit={(e) => void handleSaveEdu(e)}
            className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-cyan-500/30 bg-[#0b1326] p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-lg font-bold text-white">
                {editingEdu.id ? 'Edit Entry' : 'Add Education / Course'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingEdu(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div>
                <label className={LABEL_CLS}>Type</label>
                <select
                  className={INPUT_CLS}
                  value={editingEdu.kind ?? 'academic'}
                  onChange={(e) =>
                    setEditingEdu({
                      ...editingEdu,
                      kind: e.target.value === 'course' ? 'course' : 'academic',
                    })
                  }
                >
                  <option value="academic">Academic Qualification</option>
                  <option value="course">Skill Development Course</option>
                </select>
              </div>
              <div>
                <label className={LABEL_CLS}>Order</label>
                <input
                  type="number"
                  min={0}
                  className={INPUT_CLS}
                  value={editingEdu.order ?? 0}
                  onChange={(e) =>
                    setEditingEdu({ ...editingEdu, order: Number(e.target.value) || 0 })
                  }
                />
              </div>
              <div>
                <label className={LABEL_CLS}>Degree / Course (EN)</label>
                <input
                  required
                  className={INPUT_CLS}
                  value={editingEdu.degree ?? ''}
                  onChange={(e) => setEditingEdu({ ...editingEdu, degree: e.target.value })}
                />
              </div>
              <div>
                <label className={LABEL_CLS}>Degree / Course (বাংলা)</label>
                <input
                  className={INPUT_CLS}
                  value={editingEdu.degreeBn ?? ''}
                  onChange={(e) => setEditingEdu({ ...editingEdu, degreeBn: e.target.value })}
                />
              </div>
              <div>
                <label className={LABEL_CLS}>Institute (EN)</label>
                <input
                  required
                  className={INPUT_CLS}
                  value={editingEdu.institute ?? ''}
                  onChange={(e) => setEditingEdu({ ...editingEdu, institute: e.target.value })}
                />
              </div>
              <div>
                <label className={LABEL_CLS}>Institute (বাংলা)</label>
                <input
                  className={INPUT_CLS}
                  value={editingEdu.instituteBn ?? ''}
                  onChange={(e) => setEditingEdu({ ...editingEdu, instituteBn: e.target.value })}
                />
              </div>
              <div>
                <label className={LABEL_CLS}>Year (EN)</label>
                <input
                  required
                  className={INPUT_CLS}
                  value={editingEdu.year ?? ''}
                  onChange={(e) => setEditingEdu({ ...editingEdu, year: e.target.value })}
                />
              </div>
              <div>
                <label className={LABEL_CLS}>Year (বাংলা)</label>
                <input
                  className={INPUT_CLS}
                  value={editingEdu.yearBn ?? ''}
                  onChange={(e) => setEditingEdu({ ...editingEdu, yearBn: e.target.value })}
                />
              </div>
              <div>
                <label className={LABEL_CLS}>Group (optional)</label>
                <input
                  className={INPUT_CLS}
                  value={editingEdu.group ?? ''}
                  onChange={(e) => setEditingEdu({ ...editingEdu, group: e.target.value })}
                />
              </div>
              <div>
                <label className={LABEL_CLS}>GPA (optional)</label>
                <input
                  className={INPUT_CLS}
                  value={editingEdu.gpa ?? ''}
                  onChange={(e) => setEditingEdu({ ...editingEdu, gpa: e.target.value })}
                />
              </div>
              <div className="sm:col-span-2">
                <label className={LABEL_CLS}>Achievement Note (optional)</label>
                <input
                  className={INPUT_CLS}
                  value={editingEdu.note ?? ''}
                  onChange={(e) => setEditingEdu({ ...editingEdu, note: e.target.value })}
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingEdu(null)}
                className="rounded-xl border border-white/15 px-4 py-2 text-xs font-semibold text-slate-300 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busy}
                className="rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-5 py-2 text-xs font-bold text-white cursor-pointer disabled:opacity-50"
              >
                Save Entry
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Article / Interview Modal */}
      {editingPub && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <form
            onSubmit={(e) => void handleSavePublication(e)}
            className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-cyan-500/30 bg-[#0b1326] p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-lg font-bold text-white">
                {editingPub.id
                  ? 'Edit Article / Interview / Book Review'
                  : 'Add Article / Interview / Book Review'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingPub(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Live Preview Box */}
            {(editingPub.image || (editingPub.url && isSafeHttpUrl(editingPub.url))) && (
              <div className="overflow-hidden rounded-2xl border border-white/12 bg-[#040812]">
                {getPreviewThumbnail(editingPub.image ?? '', editingPub.url ?? '') ? (
                  <div className="aspect-[16/9] max-h-44 w-full overflow-hidden">
                    <ResilientImage
                      src={getPreviewThumbnail(editingPub.image ?? '', editingPub.url ?? '')}
                      alt="Preview"
                      className="h-full w-full object-cover"
                    />
                  </div>
                ) : null}
                <div className="px-4 py-3 text-xs text-slate-300">
                  <p className="font-semibold text-cyan-400">
                    Preview:{' '}
                    {editingPub.source ||
                      (editingPub.url ? getPublicationDomain(editingPub.url) : '') ||
                      (editingPub.kind === 'book_review' ? 'Book Review' : 'Link')}
                  </p>
                  <p className="mt-0.5 truncate font-bold text-white">
                    {editingPub.title || editingPub.url || 'Untitled'}
                  </p>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className={LABEL_CLS}>
                  {editingPub.kind === 'book_review'
                    ? 'External Link (optional for Book Review)'
                    : 'Article or Interview URL (https://...)'}
                </label>
                <input
                  required={editingPub.kind !== 'book_review'}
                  type="url"
                  placeholder={
                    editingPub.kind === 'book_review'
                      ? 'Optional — https://goodreads.com/... or blog / Facebook post link'
                      : 'https://youtube.com/watch?v=... or https://example.com/article'
                  }
                  className={INPUT_CLS}
                  value={editingPub.url ?? ''}
                  onChange={(e) => {
                    const nextUrl = e.target.value;
                    setEditingPub({
                      ...editingPub,
                      url: nextUrl,
                      source: editingPub.source || getPublicationDomain(nextUrl),
                    });
                  }}
                />
              </div>
              <div>
                <label className={LABEL_CLS}>Type</label>
                <select
                  className={INPUT_CLS}
                  value={editingPub.kind ?? 'article'}
                  onChange={(e) => {
                    const next = e.target.value;
                    setEditingPub({
                      ...editingPub,
                      kind:
                        next === 'interview' || next === 'book_review' ? next : 'article',
                    });
                  }}
                >
                  <option value="article">Article (আর্টিকেল)</option>
                  <option value="interview">Interview (সাক্ষাৎকার)</option>
                  <option value="book_review">Book Review (বুক রিভিউ)</option>
                </select>
              </div>
              <div>
                <label className={LABEL_CLS}>Order</label>
                <input
                  type="number"
                  min={0}
                  className={INPUT_CLS}
                  value={editingPub.order ?? 0}
                  onChange={(e) =>
                    setEditingPub({ ...editingPub, order: Number(e.target.value) || 0 })
                  }
                />
              </div>
              <div>
                <label className={LABEL_CLS}>Title (EN)</label>
                <input
                  required
                  className={INPUT_CLS}
                  value={editingPub.title ?? ''}
                  onChange={(e) => setEditingPub({ ...editingPub, title: e.target.value })}
                />
              </div>
              <div>
                <label className={LABEL_CLS}>Title (বাংলা)</label>
                <input
                  className={INPUT_CLS}
                  value={editingPub.titleBn ?? ''}
                  onChange={(e) => setEditingPub({ ...editingPub, titleBn: e.target.value })}
                />
              </div>
              <div>
                <label className={LABEL_CLS}>Publisher / Source (optional)</label>
                <input
                  placeholder="e.g. YouTube, Prothom Alo, Medium"
                  className={INPUT_CLS}
                  value={editingPub.source ?? ''}
                  onChange={(e) => setEditingPub({ ...editingPub, source: e.target.value })}
                />
              </div>
              <div>
                <label className={LABEL_CLS}>Published Date (optional)</label>
                <input
                  placeholder="e.g. Dec 2026"
                  className={INPUT_CLS}
                  value={editingPub.publishedDate ?? ''}
                  onChange={(e) =>
                    setEditingPub({ ...editingPub, publishedDate: e.target.value })
                  }
                />
              </div>
              <div className="sm:col-span-2">
                <ImageUploadField
                  label="Cover Image (Upload Directly or URL — YouTube auto-generates thumbnail)"
                  value={editingPub.image ?? ''}
                  onChange={(next) => setEditingPub({ ...editingPub, image: next })}
                  media={mediaList}
                  onUploaded={handleMediaUploaded}
                  maxDim={1200}
                />
              </div>
              <div className="sm:col-span-2">
                <label className={LABEL_CLS}>
                  {editingPub.kind === 'book_review'
                    ? 'Book Review Text / Summary (EN)'
                    : 'Preview Summary (EN)'}
                </label>
                <textarea
                  rows={editingPub.kind === 'book_review' ? 4 : 2}
                  className={INPUT_CLS}
                  value={editingPub.excerpt ?? ''}
                  onChange={(e) => setEditingPub({ ...editingPub, excerpt: e.target.value })}
                />
              </div>
              <div className="sm:col-span-2">
                <label className={LABEL_CLS}>
                  {editingPub.kind === 'book_review'
                    ? 'Book Review Text / Summary (বাংলা)'
                    : 'Preview Summary (বাংলা)'}
                </label>
                <textarea
                  rows={editingPub.kind === 'book_review' ? 4 : 2}
                  className={INPUT_CLS}
                  value={editingPub.excerptBn ?? ''}
                  onChange={(e) => setEditingPub({ ...editingPub, excerptBn: e.target.value })}
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingPub(null)}
                className="rounded-xl border border-white/15 px-4 py-2 text-xs font-semibold text-slate-300 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busy}
                className="rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-5 py-2 text-xs font-bold text-white cursor-pointer disabled:opacity-50"
              >
                {busy ? 'Saving...' : 'Save Link'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
