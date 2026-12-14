import type { VercelRequest, VercelResponse } from '@vercel/node';
import { verifyAuth } from './_lib/auth';
import { cookieReader } from './_lib/cookies';
import { getSupabaseAdmin, VAULT_BUCKET } from './_lib/supabaseAdmin';
import {
  isAllowedUploadExtension,
  isValidVaultPath,
  parseJsonBody,
  verifySameOrigin,
  setNoStore,
} from './_lib/security';

// Replaces @vercel/blob's onBeforeGenerateToken/onUploadCompleted handshake.
// The client already reserved `pathname` via /api/slug (authenticated), so
// this just re-checks it targets the vault's own "v/" prefix and mints a
// short-lived signed upload URL the client can PUT the file to directly —
// the file bytes never pass through this function.
export default async function handler(req: VercelRequest, res: VercelResponse) {
  setNoStore(res);
  if (!verifyAuth(cookieReader(req))) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  if (!verifySameOrigin(req)) {
    return res.status(403).json({ error: 'Forbidden' });
  }

  const body = parseJsonBody(req);
  const { pathname } = body;

  if (!isValidVaultPath(pathname)) {
    return res.status(400).json({ error: 'Invalid upload path.' });
  }

  const extMatch = /\.([a-z0-9]{1,10})$/i.exec(pathname);
  if (!extMatch || !isAllowedUploadExtension(extMatch[1])) {
    return res.status(400).json({ error: 'Disallowed file extension.' });
  }

  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase.storage.from(VAULT_BUCKET).createSignedUploadUrl(pathname);
    if (error || !data) throw error || new Error('Could not create signed upload URL.');

    return res.status(200).json({ path: data.path, token: data.token });
  } catch (err) {
    console.error('upload handler error:', err);
    return res.status(500).json({ error: 'Failed to prepare upload.' });
  }
}
