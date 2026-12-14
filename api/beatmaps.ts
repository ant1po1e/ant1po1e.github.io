import type { VercelRequest, VercelResponse } from '@vercel/node';
import { verifyAuth } from './_lib/auth';
import { cookieReader } from './_lib/cookies';
import { getSupabaseAdmin } from './_lib/supabaseAdmin';
import { isValidHttpUrl, parseJsonBody, verifySameOrigin, setNoStore } from './_lib/security';

// Keep in sync with BADGE_STYLE in src/pages/BeatmapsPage.tsx.
const KNOWN_BADGES = ['ranked', 'tournaments', 'contest', 'hs', 'collab', 'gd'];
const MAX_TITLE_LEN = 200;
const MAX_ARTIST_LEN = 200;
const MAX_ID_LEN = 128;

interface BeatmapRow {
  id: string;
  link: string;
  title: string;
  artist: string;
  badges: string[] | null;
  last_updated: string;
}

function toBeatmap(row: BeatmapRow) {
  return {
    id: row.id,
    link: row.link,
    title: row.title,
    artist: row.artist,
    badges: row.badges || [],
    lastUpdated: row.last_updated,
  };
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  setNoStore(res);
  if (!verifyAuth(cookieReader(req))) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  let supabase;
  try {
    supabase = getSupabaseAdmin();
  } catch (err) {
    console.error('beatmaps handler: Supabase client init failed:', err);
    return res.status(500).json({ error: 'Database service is not configured.' });
  }

  if (req.method === 'GET') {
    const { data, error } = await supabase
      .from('beatmaps')
      .select('id, link, title, artist, badges, last_updated')
      .order('last_updated', { ascending: false });
    if (error) {
      console.error('beatmaps GET error:', error);
      return res.status(500).json({ error: 'Failed to load beatmaps.' });
    }

    return res.status(200).json({ beatmaps: (data || []).map(toBeatmap) });
  }

  if (req.method === 'POST') {
    if (!verifySameOrigin(req)) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    const body = parseJsonBody(req);
    const link = typeof body.link === 'string' ? body.link.trim() : '';
    const title = typeof body.title === 'string' ? body.title.trim().slice(0, MAX_TITLE_LEN) : '';
    const artist = typeof body.artist === 'string' ? body.artist.trim().slice(0, MAX_ARTIST_LEN) : '';
    const badges = Array.isArray(body.badges)
      ? Array.from(new Set(body.badges.filter((b): b is string => typeof b === 'string' && KNOWN_BADGES.includes(b))))
      : [];

    if (!link || !title || !artist) {
      return res.status(400).json({ error: 'link, title and artist are required.' });
    }
    if (!isValidHttpUrl(link)) {
      return res.status(400).json({ error: 'link must be a valid http(s) URL.' });
    }

    const { data, error } = await supabase
      .from('beatmaps')
      .insert({ link, title, artist, badges, last_updated: new Date().toISOString() })
      .select('id, link, title, artist, badges, last_updated')
      .single();

    if (error) {
      console.error('beatmaps POST error:', error);
      return res.status(500).json({ error: 'Failed to save beatmap.' });
    }
    return res.status(200).json({ beatmap: toBeatmap(data) });
  }

  if (req.method === 'DELETE') {
    if (!verifySameOrigin(req)) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    const body = parseJsonBody(req);
    const id = typeof body.id === 'string' ? body.id.trim() : '';
    if (!id || id.length > MAX_ID_LEN) return res.status(400).json({ error: 'Invalid id.' });

    const { error } = await supabase.from('beatmaps').delete().eq('id', id);
    if (error) {
      console.error('beatmaps DELETE error:', error);
      return res.status(500).json({ error: 'Failed to delete beatmap.' });
    }
    return res.status(200).json({ ok: true });
  }

  res.setHeader('Allow', 'GET, POST, DELETE');
  return res.status(405).json({ error: 'Method not allowed.' });
}