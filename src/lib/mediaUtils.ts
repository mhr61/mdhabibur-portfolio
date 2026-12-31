export type SupportedImageMime = 'image/webp' | 'image/jpeg' | 'image/png';

export interface CompressedImageResult {
  title: string;
  dataUrl: string;
  mimeType: SupportedImageMime;
  width: number;
  height: number;
  sizeBytes: number;
}

export const MEDIA_REF_PREFIX = 'media:';
export const MAX_MEDIA_BYTES = 450_000;
export const MAX_MEDIA_DATA_URL_LEN = 640_000;

const mediaCache = new Map<string, string>();

export function buildMediaRef(mediaId: string): string {
  return `${MEDIA_REF_PREFIX}${mediaId}`;
}

export function isMediaRef(src: string | undefined | null): boolean {
  return Boolean(src && src.startsWith(MEDIA_REF_PREFIX) && src.length > MEDIA_REF_PREFIX.length);
}

export function extractMediaId(src: string): string {
  return src.slice(MEDIA_REF_PREFIX.length).trim();
}

export function registerMediaItem(id: string, dataUrl: string): void {
  if (id && dataUrl) {
    mediaCache.set(id, dataUrl);
  }
}

export function unregisterMediaItem(id: string): void {
  mediaCache.delete(id);
}

export function registerMediaItems(items: ReadonlyArray<{ id: string; dataUrl: string }>): void {
  mediaCache.clear();
  for (const item of items) {
    if (item.id && item.dataUrl) {
      mediaCache.set(item.id, item.dataUrl);
    }
  }
}

export function resolveMediaSrc(raw: string | undefined | null): string {
  const trimmed = (raw ?? '').trim();
  if (!trimmed) return '';
  if (isMediaRef(trimmed)) {
    const id = extractMediaId(trimmed);
    return mediaCache.get(id) ?? '';
  }
  return trimmed;
}

export function estimateDataUrlBytes(dataUrl: string): number {
  const commaIdx = dataUrl.indexOf(',');
  if (commaIdx < 0) return dataUrl.length;
  const base64 = dataUrl.slice(commaIdx + 1);
  const padding = base64.endsWith('==') ? 2 : base64.endsWith('=') ? 1 : 0;
  return Math.max(1, Math.floor((base64.length * 3) / 4) - padding);
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB';
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${Math.round(kb)} KB`;
  return `${(kb / 1024).toFixed(1)} MB`;
}

function loadImageFromFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Could not read the selected image file.'));
    };
    img.src = url;
  });
}

function encodeCanvas(
  canvas: HTMLCanvasElement,
  mime: SupportedImageMime,
  quality: number
): string {
  try {
    const out = canvas.toDataURL(mime, quality);
    if (out.startsWith(`data:${mime};base64,`)) {
      return out;
    }
  } catch {
    // Fallback below
  }
  return canvas.toDataURL('image/jpeg', quality);
}

function cleanFileTitle(name: string): string {
  const base = name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();
  return (base || 'Uploaded Image').slice(0, 160);
}

/**
 * Compresses an uploaded image file cleanly in the browser so it stays sharp
 * while fitting safely below Firestore's 1 MB document limit.
 */
export async function compressImageFile(
  file: File,
  options?: { maxDim?: number; preserveTransparency?: boolean }
): Promise<CompressedImageResult> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose a valid image file (PNG, JPG, WebP, or GIF).');
  }
  if (file.size > 20 * 1024 * 1024) {
    throw new Error('Image is too large (max 20 MB before compression).');
  }

  const img = await loadImageFromFile(file);
  const origW = img.naturalWidth || img.width;
  const origH = img.naturalHeight || img.height;
  if (!origW || !origH) {
    throw new Error('Invalid image dimensions.');
  }

  const maxDimStart = options?.maxDim ?? 1280;
  const isPng = file.type === 'image/png' || Boolean(options?.preserveTransparency);

  // Preserve original crisp bytes verbatim when already compact and within dimensions
  const isDirectSupported =
    file.type === 'image/jpeg' || file.type === 'image/png' || file.type === 'image/webp';
  if (isDirectSupported && file.size <= MAX_MEDIA_BYTES && Math.max(origW, origH) <= maxDimStart) {
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result ?? ''));
      reader.onerror = () => reject(new Error('Could not read the selected image file.'));
      reader.readAsDataURL(file);
    });
    const sizeBytes = estimateDataUrlBytes(dataUrl);
    if (sizeBytes <= MAX_MEDIA_BYTES && dataUrl.length <= MAX_MEDIA_DATA_URL_LEN) {
      return {
        title: cleanFileTitle(file.name),
        dataUrl,
        mimeType: file.type as SupportedImageMime,
        width: origW,
        height: origH,
        sizeBytes,
      };
    }
  }

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas is unavailable in this browser.');
  }

  const preferredMime: SupportedImageMime = isPng ? 'image/webp' : 'image/webp';
  const dimSteps = [maxDimStart, 1024, 860, 720, 580];
  const qualitySteps = [0.94, 0.88, 0.8, 0.7, 0.6];

  let best: CompressedImageResult | null = null;

  for (const maxDim of dimSteps) {
    const scale = Math.min(1, maxDim / Math.max(origW, origH));
    const width = Math.max(1, Math.round(origW * scale));
    const height = Math.max(1, Math.round(origH * scale));
    canvas.width = width;
    canvas.height = height;
    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);

    for (const q of qualitySteps) {
      let dataUrl = encodeCanvas(canvas, preferredMime, q);
      let mimeType: SupportedImageMime = dataUrl.startsWith('data:image/webp;')
        ? 'image/webp'
        : dataUrl.startsWith('data:image/png;')
          ? 'image/png'
          : 'image/jpeg';

      // If WebP encoding isn't supported and user uploaded PNG logo, keep PNG if compact
      if (isPng && mimeType === 'image/jpeg') {
        const pngCandidate = canvas.toDataURL('image/png');
        const pngBytes = estimateDataUrlBytes(pngCandidate);
        if (pngBytes <= MAX_MEDIA_BYTES && pngCandidate.length <= MAX_MEDIA_DATA_URL_LEN) {
          dataUrl = pngCandidate;
          mimeType = 'image/png';
        }
      }

      const sizeBytes = estimateDataUrlBytes(dataUrl);
      best = {
        title: cleanFileTitle(file.name),
        dataUrl,
        mimeType,
        width,
        height,
        sizeBytes,
      };

      if (sizeBytes <= MAX_MEDIA_BYTES && dataUrl.length <= MAX_MEDIA_DATA_URL_LEN) {
        return best;
      }
    }
  }

  if (best && best.sizeBytes <= MAX_MEDIA_BYTES && best.dataUrl.length <= MAX_MEDIA_DATA_URL_LEN) {
    return best;
  }

  throw new Error('Could not compress this image under 450 KB. Please try a smaller image.');
}
