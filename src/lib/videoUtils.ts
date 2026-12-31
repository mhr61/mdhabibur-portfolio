export type VideoPlatform = 'youtube' | 'facebook';

export interface ParsedVideoEmbed {
  platform: VideoPlatform;
  originalUrl: string;
  embedUrl: string;
  thumbnailUrl: string;
  isPortrait: boolean;
}

function isSafeHttpUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function extractYouTubeId(raw: string): { id: string; isPortrait: boolean } | null {
  try {
    const url = new URL(raw);
    const host = url.hostname.toLowerCase().replace(/^www\./, '').replace(/^m\./, '');
    if (host === 'youtu.be') {
      const id = url.pathname.split('/').filter(Boolean)[0] ?? '';
      return /^[A-Za-z0-9_-]{11}$/.test(id) ? { id, isPortrait: false } : null;
    }
    if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
      const parts = url.pathname.split('/').filter(Boolean);
      if (url.pathname === '/watch') {
        const id = url.searchParams.get('v') ?? '';
        return /^[A-Za-z0-9_-]{11}$/.test(id) ? { id, isPortrait: false } : null;
      }
      if ((parts[0] === 'shorts' || parts[0] === 'embed' || parts[0] === 'live') && parts[1]) {
        const id = parts[1];
        return /^[A-Za-z0-9_-]{11}$/.test(id)
          ? { id, isPortrait: parts[0] === 'shorts' }
          : null;
      }
    }
  } catch {
    return null;
  }
  return null;
}

export function isFacebookVideoUrl(raw: string): { isFb: boolean; isPortrait: boolean } {
  try {
    const url = new URL(raw);
    const host = url.hostname.toLowerCase().replace(/^www\./, '').replace(/^m\./, '');
    if (host === 'fb.watch') {
      return { isFb: true, isPortrait: false };
    }
    if (host === 'facebook.com' || host === 'web.facebook.com') {
      const p = url.pathname.toLowerCase();
      if (
        p.includes('/videos/') ||
        p.startsWith('/watch') ||
        p.includes('/reel/') ||
        p.startsWith('/share/v/') ||
        p.startsWith('/share/r/') ||
        p.includes('/video.php')
      ) {
        return {
          isFb: true,
          isPortrait: p.includes('/reel/') || p.startsWith('/share/r/'),
        };
      }
    }
  } catch {
    return { isFb: false, isPortrait: false };
  }
  return { isFb: false, isPortrait: false };
}

export function parseVideoEmbed(rawInput: string | undefined): ParsedVideoEmbed | null {
  const raw = (rawInput ?? '').trim();
  if (!raw || !isSafeHttpUrl(raw)) return null;

  const yt = extractYouTubeId(raw);
  if (yt) {
    return {
      platform: 'youtube',
      originalUrl: raw,
      embedUrl: `https://www.youtube.com/embed/${yt.id}?rel=0&modestbranding=1`,
      thumbnailUrl: `https://img.youtube.com/vi/${yt.id}/hqdefault.jpg`,
      isPortrait: yt.isPortrait,
    };
  }

  const fb = isFacebookVideoUrl(raw);
  if (fb.isFb) {
    return {
      platform: 'facebook',
      originalUrl: raw,
      embedUrl: `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(raw)}&show_text=false&width=560`,
      thumbnailUrl: '',
      isPortrait: fb.isPortrait,
    };
  }

  return null;
}

export function getAutoVideoThumbnail(rawInput: string | undefined): string {
  const parsed = parseVideoEmbed(rawInput);
  return parsed?.thumbnailUrl ?? '';
}

export function isSupportedVideoUrl(rawInput: string | undefined): boolean {
  return parseVideoEmbed(rawInput) !== null;
}

export interface ResolvedVideoResponse {
  platform: VideoPlatform;
  resolvedUrl: string;
  embedBlocked?: boolean;
  thumbnailDataUrl: string;
  thumbnailMime: string;
}

const embedStatusCache = new Map<string, { resolvedUrl: string; embedBlocked: boolean }>();

export async function resolveVideoFromServer(
  rawUrl: string,
  options?: { checkOnly?: boolean }
): Promise<ResolvedVideoResponse> {
  const res = await fetch('/api/resolve-video', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url: rawUrl.trim(), checkOnly: Boolean(options?.checkOnly) }),
  });
  if (!res.ok) {
    let msg = 'Could not fetch video details.';
    try {
      const body = (await res.json()) as { error?: string };
      if (body?.error) msg = body.error;
    } catch {
      // ignore json parse failure
    }
    throw new Error(msg);
  }
  const data = (await res.json()) as ResolvedVideoResponse;
  embedStatusCache.set(rawUrl.trim(), {
    resolvedUrl: data.resolvedUrl,
    embedBlocked: Boolean(data.embedBlocked),
  });
  return data;
}

export async function checkVideoEmbedStatus(
  rawUrl: string
): Promise<{ resolvedUrl: string; embedBlocked: boolean }> {
  const key = rawUrl.trim();
  const cached = embedStatusCache.get(key);
  if (cached) return cached;
  const data = await resolveVideoFromServer(key, { checkOnly: true });
  return {
    resolvedUrl: data.resolvedUrl,
    embedBlocked: Boolean(data.embedBlocked),
  };
}

export function dataUrlToImageFile(dataUrl: string, titleHint: string): File {
  const commaIdx = dataUrl.indexOf(',');
  const header = dataUrl.slice(0, commaIdx);
  const b64 = dataUrl.slice(commaIdx + 1);
  const mimeMatch = header.match(/data:(image\/[a-zA-Z0-9.+-]+);base64/);
  const mime = mimeMatch?.[1] || 'image/jpeg';
  const ext = mime.includes('png') ? 'png' : mime.includes('webp') ? 'webp' : 'jpg';
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) {
    bytes[i] = bin.charCodeAt(i);
  }
  const safeName = (titleHint || 'video-thumbnail')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 50) || 'video-thumbnail';
  return new File([bytes], `${safeName}.${ext}`, { type: mime });
}
