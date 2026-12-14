import React, { useEffect, useState } from 'react';
import {
  fetchShortLinks,
  createShortLink,
  deleteShortLink,
  toShortUrl,
  type ShortLink,
} from '../../lib/vaultApi';
import { RefreshCw, Link2, Copy, Check, Trash2, ExternalLink } from 'lucide-react';

function formatDate(iso: string) {
  try {
    return new Date(iso).toLocaleString(undefined, {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

const CopyButton: React.FC<{ text: string }> = ({ text }) => {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard API unavailable/denied — silently ignore, the user can
      // still select-and-copy the text manually.
    }
  };

  return (
    <button
      onClick={copy}
      title="Copy short link"
      className={`shrink-0 w-8 h-8 flex items-center justify-center border transition-colors cursor-pointer ${
        copied
          ? 'text-orbit-teal-deep border-orbit-teal bg-orbit-teal-tint'
          : 'border-orbit-border bg-orbit-card text-orbit-muted hover:text-orbit-teal hover:border-orbit-teal'
      }`}
    >
      {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
    </button>
  );
};

export const LinkShortener: React.FC = () => {
  const [links, setLinks] = useState<ShortLink[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [longUrl, setLongUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [deletingSlug, setDeletingSlug] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const { links } = await fetchShortLinks();
      setLinks(links);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!longUrl.trim() || submitting) return;
    setSubmitting(true);
    setError('');
    try {
      const { link } = await createShortLink(longUrl.trim());
      setLinks(prev => [link, ...prev]);
      setLongUrl('');
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (slug: string) => {
    setDeletingSlug(slug);
    try {
      await deleteShortLink(slug);
      setLinks(prev => prev.filter(l => l.slug !== slug));
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setDeletingSlug(null);
    }
  };

  return (
    <div>
      <form onSubmit={handleSubmit} className="flex items-center gap-2 mb-4">
        <input
          type="url"
          value={longUrl}
          onChange={e => setLongUrl(e.target.value)}
          placeholder="https://example.com/a-very-long-link..."
          required
          className="flex-1 min-w-0 bg-orbit-surface border border-orbit-border text-orbit-ink text-sm font-mono px-3.5 py-2 focus:bg-orbit-card focus:outline-none focus:border-orbit-teal placeholder:text-orbit-muted/70 transition-colors"
        />
        <button
          type="submit"
          disabled={submitting || !longUrl.trim()}
          title="Shorten"
          className="shrink-0 flex items-center gap-1.5 px-4 h-10 bg-orbit-active-bg hover:bg-orbit-teal text-orbit-active-fg hover:text-white dark:hover:bg-orbit-teal-deep dark:hover:text-[#0b131e] font-mono text-xs font-semibold uppercase tracking-wider transition-colors disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
        >
          {submitting ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Link2 className="w-3.5 h-3.5" />}
          <span className="hidden sm:inline">Shorten</span>
        </button>
        <button
          type="button"
          onClick={load}
          title="Refresh"
          className="shrink-0 w-10 h-10 flex items-center justify-center border border-orbit-border bg-orbit-card text-orbit-muted hover:text-orbit-teal hover:border-orbit-teal transition-colors cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </form>

      {error && <p className="font-mono text-xs text-red-600 dark:text-red-400 mb-4">{error}</p>}

      {loading ? (
        <div className="flex justify-center py-16">
          <RefreshCw className="w-6 h-6 text-orbit-muted animate-spin" />
        </div>
      ) : links.length === 0 ? (
        <div className="text-center py-16 text-orbit-muted">
          <Link2 className="w-7 h-7 mx-auto" />
          <p className="mt-2 text-xs font-mono">No short links yet</p>
        </div>
      ) : (
        <div className="border-t border-orbit-border-soft pt-3 max-h-[42vh] overflow-y-auto custom-scrollbar pr-1 space-y-2">
          {links.map(link => {
            const shortUrl = toShortUrl(link.slug);
            return (
              <div
                key={link.slug}
                className="border border-orbit-border bg-orbit-surface p-3.5 flex flex-col gap-1.5"
              >
                <div className="flex items-center gap-2">
                  <a
                    href={shortUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 font-mono text-sm font-semibold text-orbit-teal-deep hover:text-orbit-teal hover:underline truncate"
                  >
                    {shortUrl.replace(/^https?:\/\//, '')}
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                  </a>
                  <div className="ml-auto flex items-center gap-1.5 shrink-0">
                    <CopyButton text={shortUrl} />
                    <button
                      onClick={() => handleDelete(link.slug)}
                      disabled={deletingSlug === link.slug}
                      title="Delete"
                      className="w-8 h-8 flex items-center justify-center border border-orbit-border bg-orbit-card text-orbit-muted hover:text-red-500 hover:border-red-400 transition-colors disabled:opacity-40 cursor-pointer"
                    >
                      {deletingSlug === link.slug ? (
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Trash2 className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>

                <p className="font-mono text-xs text-orbit-muted truncate">{link.url}</p>

                <div className="flex items-center gap-3 font-mono text-xs text-orbit-muted pt-1">
                  <span>{formatDate(link.createdAt)}</span>
                  <span>&middot;</span>
                  <span>{link.clicks} {link.clicks === 1 ? 'click' : 'clicks'}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
