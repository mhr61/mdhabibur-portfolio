import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

const ALLOWED_VIDEO_HOSTS = new Set([
  'facebook.com',
  'www.facebook.com',
  'web.facebook.com',
  'm.facebook.com',
  'fb.watch',
  'youtube.com',
  'www.youtube.com',
  'm.youtube.com',
  'youtu.be',
]);

function isAllowedVideoUrl(raw: string): URL | null {
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;
    if (!ALLOWED_VIDEO_HOSTS.has(parsed.hostname.toLowerCase())) return null;
    return parsed;
  } catch {
    return null;
  }
}

function isAllowedImageUrl(raw: string): URL | null {
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== 'https:') return null;
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'img.youtube.com' ||
      host === 'i.ytimg.com' ||
      host.endsWith('.fbcdn.net') ||
      host.endsWith('.fbsbx.com')
    ) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

function decodeHtmlEntities(input: string): string {
  return input
    .replaceAll('&amp;', '&')
    .replaceAll('&quot;', '"')
    .replaceAll('&#x27;', "'")
    .replaceAll('&#39;', "'")
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>');
}

function extractYouTubeId(url: URL): string | null {
  const host = url.hostname.toLowerCase().replace(/^www\./, '').replace(/^m\./, '');
  if (host === 'youtu.be') {
    const id = url.pathname.split('/').filter(Boolean)[0] ?? '';
    return /^[A-Za-z0-9_-]{11}$/.test(id) ? id : null;
  }
  if (host === 'youtube.com') {
    const parts = url.pathname.split('/').filter(Boolean);
    if (url.pathname === '/watch') {
      const id = url.searchParams.get('v') ?? '';
      return /^[A-Za-z0-9_-]{11}$/.test(id) ? id : null;
    }
    if ((parts[0] === 'shorts' || parts[0] === 'embed' || parts[0] === 'live') && parts[1]) {
      const id = parts[1];
      return /^[A-Za-z0-9_-]{11}$/.test(id) ? id : null;
    }
  }
  return null;
}

function cleanFacebookCanonicalUrl(url: URL): string {
  const pathLower = url.pathname.toLowerCase();
  const host = 'www.facebook.com';
  const reelMatch = url.pathname.match(/\/reel\/(\d+)/i);
  if (reelMatch) {
    return `https://${host}/reel/${reelMatch[1]}/`;
  }
  const videosMatch = url.pathname.match(/\/([^/]+)\/videos\/(\d+)/i);
  if (videosMatch) {
    return `https://${host}/${videosMatch[1]}/videos/${videosMatch[2]}/`;
  }
  if (pathLower.startsWith('/watch')) {
    const v = url.searchParams.get('v');
    if (v && /^\d+$/.test(v)) {
      return `https://${host}/watch/?v=${v}`;
    }
  }
  return `${url.origin}${url.pathname}`;
}

async function fetchWithAllowlistRedirects(
  startUrl: URL,
  validator: (raw: string) => URL | null,
  headers: Record<string, string>,
  maxHops = 5
): Promise<{ finalUrl: URL; response: Response }> {
  let current = startUrl;
  for (let hop = 0; hop <= maxHops; hop += 1) {
    const res = await fetch(current.toString(), {
      method: 'GET',
      redirect: 'manual',
      headers,
      signal: AbortSignal.timeout(8000),
    });
    if (res.status >= 300 && res.status < 400) {
      const loc = res.headers.get('location');
      if (!loc) return { finalUrl: current, response: res };
      const nextRaw = new URL(loc, current).toString();
      const nextUrl = validator(nextRaw);
      if (!nextUrl) {
        throw new Error('Redirect target is not in the allowed host list.');
      }
      current = nextUrl;
      continue;
    }
    return { finalUrl: current, response: res };
  }
  throw new Error('Too many redirects while resolving video URL.');
}

async function downloadThumbnailAsDataUrl(imageUrl: string): Promise<{
  dataUrl: string;
  mimeType: string;
} | null> {
  const safeUrl = isAllowedImageUrl(imageUrl);
  if (!safeUrl) return null;
  try {
    const { response } = await fetchWithAllowlistRedirects(
      safeUrl,
      isAllowedImageUrl,
      { 'User-Agent': 'Mozilla/5.0' },
      3
    );
    if (!response.ok) return null;
    const rawMime = (response.headers.get('content-type') ?? '').split(';')[0].trim().toLowerCase();
    if (!rawMime.startsWith('image/')) return null;
    const buf = Buffer.from(await response.arrayBuffer());
    if (buf.length === 0 || buf.length > 2_000_000) return null;
    return {
      dataUrl: `data:${rawMime};base64,${buf.toString('base64')}`,
      mimeType: rawMime,
    };
  } catch {
    return null;
  }
}

async function checkFacebookEmbedAllowed(canonicalUrl: string): Promise<boolean> {
  try {
    const pluginUrl = `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(
      canonicalUrl
    )}&show_text=false&width=560`;
    const res = await fetch(pluginUrl, {
      method: 'GET',
      headers: {
        'User-Agent': 'Mozilla/5.0',
        'Accept-Language': 'en-US,en;q=0.9',
      },
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) return true;
    const html = (await res.text()).slice(0, 120_000);
    if (
      /can't be embedded|may contain content|Video Unavailable|don't have permission to view/i.test(
        html
      )
    ) {
      return false;
    }
    return true;
  } catch {
    return true;
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '100kb' }));

  app.post('/api/resolve-video', async (req, res) => {
    const rawUrl = typeof req.body?.url === 'string' ? req.body.url.trim() : '';
    const checkOnly = req.body?.checkOnly === true;
    const parsed = isAllowedVideoUrl(rawUrl);
    if (!parsed) {
      res.status(400).json({ error: 'Only YouTube and Facebook video URLs are supported.' });
      return;
    }

    try {
      const ytId = extractYouTubeId(parsed);
      if (ytId) {
        if (checkOnly) {
          res.json({
            platform: 'youtube',
            resolvedUrl: parsed.toString(),
            embedBlocked: false,
            thumbnailDataUrl: '',
            thumbnailMime: 'image/jpeg',
          });
          return;
        }
        const candidates = [
          `https://img.youtube.com/vi/${ytId}/maxresdefault.jpg`,
          `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`,
        ];
        let thumb: { dataUrl: string; mimeType: string } | null = null;
        for (const c of candidates) {
          thumb = await downloadThumbnailAsDataUrl(c);
          if (thumb) break;
        }
        res.json({
          platform: 'youtube',
          resolvedUrl: parsed.toString(),
          embedBlocked: false,
          thumbnailDataUrl: thumb?.dataUrl ?? '',
          thumbnailMime: thumb?.mimeType ?? 'image/jpeg',
        });
        return;
      }

      // Resolve Facebook share/watch/reel redirects and extract og:image
      if (checkOnly) {
        const canonical = /\/share\/(v|r)\//i.test(parsed.pathname) || parsed.hostname.toLowerCase() === 'fb.watch'
          ? cleanFacebookCanonicalUrl(
              (
                await fetchWithAllowlistRedirects(
                  parsed,
                  isAllowedVideoUrl,
                  {
                    'User-Agent':
                      'facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)',
                  },
                  5
                )
              ).finalUrl
            )
          : cleanFacebookCanonicalUrl(parsed);
        const embedAllowed = await checkFacebookEmbedAllowed(canonical);
        res.json({
          platform: 'facebook',
          resolvedUrl: canonical,
          embedBlocked: !embedAllowed,
          thumbnailDataUrl: '',
          thumbnailMime: 'image/jpeg',
        });
        return;
      }

      const { finalUrl, response } = await fetchWithAllowlistRedirects(
        parsed,
        isAllowedVideoUrl,
        {
          'User-Agent': 'facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)',
          'Accept-Language': 'en-US,en;q=0.9',
        },
        5
      );
      const html = response.ok ? (await response.text()).slice(0, 200_000) : '';
      const resolvedUrl = cleanFacebookCanonicalUrl(finalUrl);

      const ogImageMatch = html.match(
        /<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i
      );
      const ogImageRaw = ogImageMatch ? decodeHtmlEntities(ogImageMatch[1]) : '';
      const [thumb, embedAllowed] = await Promise.all([
        ogImageRaw ? downloadThumbnailAsDataUrl(ogImageRaw) : Promise.resolve(null),
        checkFacebookEmbedAllowed(resolvedUrl),
      ]);

      res.json({
        platform: 'facebook',
        resolvedUrl,
        embedBlocked: !embedAllowed,
        thumbnailDataUrl: thumb?.dataUrl ?? '',
        thumbnailMime: thumb?.mimeType ?? 'image/jpeg',
      });
    } catch (err) {
      res.status(502).json({
        error: err instanceof Error ? err.message : 'Could not fetch video metadata.',
      });
    }
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

void startServer();
