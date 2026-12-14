import type { VercelRequest, VercelResponse } from '@vercel/node';
import { Readable } from 'node:stream';
import { getSupabaseAdmin, VAULT_BUCKET } from './_lib/supabaseAdmin';
import { isValidVaultPath } from './_lib/security';

const ACTIVE_CONTENT_TYPES = new Set([
  'text/html',
  'application/xhtml+xml',
  'text/javascript',
  'application/javascript',
  'application/x-javascript',
]);

// Public, stable, same-domain URL for a vault file (e.g. for link previews /
// OG embeds), proxied from Supabase Storage's own public URL rather than
// redirecting to it directly.
export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  const raw = req.query.path;
  const pathname = Array.isArray(raw) ? raw.join('/') : raw || '';

  if (!isValidVaultPath(pathname)) {
    return res.status(400).json({ error: 'Invalid path.' });
  }

  try {
    const supabase = getSupabaseAdmin();
    const { data: pub } = supabase.storage.from(VAULT_BUCKET).getPublicUrl(pathname);

    // Defense-in-depth SSRF check: ensure the resolved URL stays on the
    // configured Supabase origin.
    const expectedOrigin = new URL(process.env.SUPABASE_URL || '').origin;
    const resolvedUrl = new URL(pub.publicUrl);
    if (resolvedUrl.origin !== expectedOrigin) {
      return res.status(400).json({ error: 'Invalid path.' });
    }

    const upstream = await fetch(resolvedUrl.toString());
    if (!upstream.ok || !upstream.body) {
      return res.status(404).json({ error: 'File not found.' });
    }

    const rawType = upstream.headers.get('content-type') || 'application/octet-stream';
    const mimeType = rawType.split(';')[0].trim().toLowerCase();

    // Prevent same-origin stored XSS if an HTML/JS/SVG file is ever served
    // from /i/:path* under the portfolio's own domain.
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Security-Policy', "default-src 'none'; sandbox");

    if (ACTIVE_CONTENT_TYPES.has(mimeType)) {
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment');
    } else {
      res.setHeader('Content-Type', rawType);
    }

    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.status(200);
    if (req.method === 'HEAD') {
      return res.end();
    }
    Readable.fromWeb(upstream.body as never).pipe(res);
  } catch {
    return res.status(404).json({ error: 'File not found.' });
  }
}
