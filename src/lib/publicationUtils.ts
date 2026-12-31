import { isMediaRef, resolveMediaSrc } from './mediaUtils';

export function isSafeHttpUrl(raw: string): boolean {
  try {
    const u = new URL(raw.trim());
    return u.protocol === 'https:' || u.protocol === 'http:';
  } catch {
    return false;
  }
}

export function getPublicationDomain(raw: string): string {
  try {
    const u = new URL(raw.trim());
    return u.hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
}

export function extractYouTubeId(raw: string): string | null {
  try {
    const u = new URL(raw.trim());
    const host = u.hostname.replace(/^www\./, '').toLowerCase();
    if (host === 'youtu.be') {
      const id = u.pathname.split('/').filter(Boolean)[0];
      return id && /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
    }
    if (host === 'youtube.com' || host === 'm.youtube.com') {
      if (u.pathname === '/watch') {
        const v = u.searchParams.get('v');
        return v && /^[a-zA-Z0-9_-]{11}$/.test(v) ? v : null;
      }
      const parts = u.pathname.split('/').filter(Boolean);
      if (parts[0] === 'embed' || parts[0] === 'shorts' || parts[0] === 'live') {
        const id = parts[1];
        return id && /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
      }
    }
    return null;
  } catch {
    return null;
  }
}

export function getYouTubeThumbnailUrl(videoId: string): string {
  return `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
}

export function getPreviewThumbnail(image: string, url: string): string {
  const trimmed = image.trim();
  if (trimmed) {
    if (isMediaRef(trimmed)) {
      const resolved = resolveMediaSrc(trimmed);
      if (resolved) return resolved;
    } else if (isSafeHttpUrl(trimmed) || trimmed.startsWith('/')) {
      return trimmed;
    }
  }
  const ytId = extractYouTubeId(url);
  if (ytId) {
    return getYouTubeThumbnailUrl(ytId);
  }
  return '';
}
