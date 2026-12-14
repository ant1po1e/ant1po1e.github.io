import type { VercelRequest, VercelResponse } from '@vercel/node';
import crypto from 'node:crypto';
import { verifyAuth } from './_lib/auth';
import { cookieReader } from './_lib/cookies';
import { getSupabaseAdmin } from './_lib/supabaseAdmin';
import { isValidHttpUrl, parseJsonBody, verifySameOrigin, setNoStore } from './_lib/security';

// No 0/O/1/I/l — avoids ambiguous-looking short links.
const SLUG_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
const SLUG_RE = /^[A-Za-z0-9]{1,32}$/;
const UNIQUE_VIOLATION = '23505';

interface ShortLinkRow {
  slug: string;
  url: string;
  created_at: string;
  clicks: number;
}

function randomSlug(length = 6): string {
  let out = '';
  for (let i = 0; i < length; i++) {
    out += SLUG_CHARS[crypto.randomInt(0, SLUG_CHARS.length)];
  }
  return out;
}

function toShortLink(row: ShortLinkRow) {
  return { slug: row.slug, url: row.url, createdAt: row.created_at, clicks: row.clicks };
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  let supabase;
  try {
    supabase = getSupabaseAdmin();
  } catch (err) {
    console.error('shortlinks handler: Supabase client init failed:', err);
    return res.status(500).json({ error: 'Database service is not configured.' });
  }

  // Public redirect: /s/:slug is rewritten (see vercel.json) to
  // /api/shortlinks?redirect=:slug — no auth required for this branch.
  const redirectSlug = typeof req.query.redirect === 'string' ? req.query.redirect : '';
  if (redirectSlug) {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.setHeader('Allow', 'GET, HEAD');
      return res.status(405).json({ error: 'Method not allowed.' });
    }
    if (!SLUG_RE.test(redirectSlug)) {
      return res.status(400).json({ error: 'Invalid short link.' });
    }

    const { data: match } = await supabase
      .from('shortlinks')
      .select('slug, url, clicks')
      .eq('slug', redirectSlug)
      .maybeSingle();

    if (!match || !isValidHttpUrl(match.url)) {
      return res.status(404).json({ error: 'Short link not found.' });
    }

    // Best-effort click counter — never let this delay or block the redirect.
    void supabase
      .from('shortlinks')
      .update({ clicks: match.clicks + 1 })
      .eq('slug', redirectSlug)
      .then(() => {}, () => {});

    setNoStore(res);
    return res.redirect(302, match.url);
  }

  // Everything else (list / create / delete) is vault-only.
  setNoStore(res);
  if (!verifyAuth(cookieReader(req))) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  if (req.method === 'GET') {
    const { data, error } = await supabase
      .from('shortlinks')
      .select('slug, url, created_at, clicks')
      .order('created_at', { ascending: false });
    if (error) {
      console.error('shortlinks GET error:', error);
      return res.status(500).json({ error: 'Failed to load short links.' });
    }
    return res.status(200).json({ links: (data || []).map(toShortLink) });
  }

  if (req.method === 'POST') {
    if (!verifySameOrigin(req)) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    const body = parseJsonBody(req);
    if (!isValidHttpUrl(body.url)) {
      return res.status(400).json({ error: 'Please provide a valid http(s) URL.' });
    }

    // Rely on the slug's primary-key uniqueness constraint to resolve
    // collisions atomically, rather than reading the whole table first.
    let attempts = 0;
    while (attempts < 10) {
      const slug = randomSlug();
      const { data, error } = await supabase
        .from('shortlinks')
        .insert({ slug, url: body.url, clicks: 0 })
        .select('slug, url, created_at, clicks')
        .single();

      if (!error && data) {
        return res.status(200).json({ link: toShortLink(data) });
      }
      if (error && error.code !== UNIQUE_VIOLATION) {
        console.error('shortlinks POST error:', error);
        return res.status(500).json({ error: 'Failed to create short link.' });
      }
      attempts += 1;
    }

    return res.status(500).json({ error: 'Could not generate a unique slug, please try again.' });
  }

  if (req.method === 'DELETE') {
    if (!verifySameOrigin(req)) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    const body = parseJsonBody(req);
    if (typeof body.slug !== 'string' || !SLUG_RE.test(body.slug)) {
      return res.status(400).json({ error: 'Invalid slug.' });
    }
    const { error } = await supabase.from('shortlinks').delete().eq('slug', body.slug);
    if (error) {
      console.error('shortlinks DELETE error:', error);
      return res.status(500).json({ error: 'Failed to delete short link.' });
    }
    return res.status(200).json({ ok: true });
  }

  res.setHeader('Allow', 'GET, POST, DELETE');
  return res.status(405).json({ error: 'Method not allowed.' });
}
