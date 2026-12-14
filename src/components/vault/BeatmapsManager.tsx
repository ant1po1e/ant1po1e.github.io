import React, { useEffect, useState } from 'react';
import {
  fetchAdminBeatmaps,
  fetchBeatmapMeta,
  createBeatmap,
  deleteBeatmap,
  type AdminBeatmap,
} from '../../lib/vaultApi';
import { RefreshCw, Music, Wand2, Plus, Trash2, ExternalLink } from 'lucide-react';

// Keep in sync with BADGE_STYLE in src/pages/BeatmapsPage.tsx and
// KNOWN_BADGES in api/beatmaps.ts.
const KNOWN_BADGES = ['ranked', 'tournaments', 'contest', 'hs', 'collab', 'gd'];

export const BeatmapsManager: React.FC = () => {
  const [beatmaps, setBeatmaps] = useState<AdminBeatmap[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [link, setLink] = useState('');
  const [title, setTitle] = useState('');
  const [artist, setArtist] = useState('');
  const [selectedBadges, setSelectedBadges] = useState<string[]>([]);
  const [fetchingMeta, setFetchingMeta] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const { beatmaps } = await fetchAdminBeatmaps();
      setBeatmaps(beatmaps);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleFetchMeta = async () => {
    if (!link.trim() || fetchingMeta) return;
    setFetchingMeta(true);
    setError('');
    try {
      const meta = await fetchBeatmapMeta(link.trim());
      setTitle(meta.title);
      setArtist(meta.artist);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setFetchingMeta(false);
    }
  };

  const toggleBadge = (badge: string) => {
    setSelectedBadges(prev => (prev.includes(badge) ? prev.filter(b => b !== badge) : [...prev, badge]));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!link.trim() || !title.trim() || !artist.trim() || submitting) return;
    setSubmitting(true);
    setError('');
    try {
      const { beatmap } = await createBeatmap({
        link: link.trim(),
        title: title.trim(),
        artist: artist.trim(),
        badges: selectedBadges,
      });
      setBeatmaps(prev => [beatmap, ...prev]);
      setLink('');
      setTitle('');
      setArtist('');
      setSelectedBadges([]);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await deleteBeatmap(id);
      setBeatmaps(prev => prev.filter(b => b.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div>
      <form onSubmit={handleSubmit} className="space-y-2.5 mb-4">
        <div className="flex items-center gap-2">
          <input
            type="url"
            value={link}
            onChange={e => setLink(e.target.value)}
            placeholder="https://osu.ppy.sh/beatmapsets/..."
            required
            className="flex-1 min-w-0 bg-orbit-surface border border-orbit-border text-orbit-ink text-sm font-mono px-3.5 py-2 focus:bg-orbit-card focus:outline-none focus:border-orbit-teal placeholder:text-orbit-muted/70 transition-colors"
          />
          <button
            type="button"
            onClick={handleFetchMeta}
            disabled={!link.trim() || fetchingMeta}
            title="Fetch title & artist from osu!"
            className="shrink-0 flex items-center gap-1.5 px-3.5 h-10 border border-orbit-border bg-orbit-card font-mono text-xs uppercase tracking-wider text-orbit-ink hover:text-orbit-teal hover:border-orbit-teal transition-colors disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
          >
            {fetchingMeta ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Wand2 className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">Fetch</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <input
            type="text"
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="Title"
            required
            className="flex-1 min-w-0 bg-orbit-surface border border-orbit-border text-orbit-ink text-sm font-mono px-3.5 py-2 focus:bg-orbit-card focus:outline-none focus:border-orbit-teal placeholder:text-orbit-muted/70 transition-colors"
          />
          <input
            type="text"
            value={artist}
            onChange={e => setArtist(e.target.value)}
            placeholder="Artist"
            required
            className="flex-1 min-w-0 bg-orbit-surface border border-orbit-border text-orbit-ink text-sm font-mono px-3.5 py-2 focus:bg-orbit-card focus:outline-none focus:border-orbit-teal placeholder:text-orbit-muted/70 transition-colors"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {KNOWN_BADGES.map(badge => (
            <button
              key={badge}
              type="button"
              onClick={() => toggleBadge(badge)}
              className={`px-2.5 py-1 text-xs font-mono uppercase tracking-wider transition-colors border cursor-pointer ${
                selectedBadges.includes(badge)
                  ? 'bg-orbit-active-bg text-orbit-active-fg font-semibold border-orbit-active-bg'
                  : 'bg-orbit-surface hover:border-orbit-teal text-orbit-muted hover:text-orbit-ink border-orbit-border'
              }`}
            >
              {badge}
            </button>
          ))}

          <button
            type="submit"
            disabled={!link.trim() || !title.trim() || !artist.trim() || submitting}
            className="ml-auto shrink-0 flex items-center gap-1.5 px-4 h-9 bg-orbit-active-bg hover:bg-orbit-teal text-orbit-active-fg hover:text-white dark:hover:bg-orbit-teal-deep dark:hover:text-[#0b131e] font-mono text-xs font-semibold uppercase tracking-wider transition-colors disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
          >
            {submitting ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
            Add
          </button>
        </div>
      </form>

      {error && <p className="font-mono text-xs text-red-600 dark:text-red-400 mb-4">{error}</p>}

      {loading ? (
        <div className="flex justify-center py-16">
          <RefreshCw className="w-6 h-6 text-orbit-muted animate-spin" />
        </div>
      ) : beatmaps.length === 0 ? (
        <div className="text-center py-16 text-orbit-muted">
          <Music className="w-7 h-7 mx-auto" />
          <p className="mt-2 text-xs font-mono">No beatmaps yet</p>
        </div>
      ) : (
        <div className="border-t border-orbit-border-soft pt-3 max-h-[38vh] overflow-y-auto custom-scrollbar pr-1">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="font-mono text-xs uppercase tracking-widest text-orbit-muted">
                <th className="pb-2 font-semibold">Title</th>
                <th className="pb-2 font-semibold">Artist</th>
                <th className="pb-2 font-semibold w-8"></th>
              </tr>
            </thead>
            <tbody>
              {beatmaps.map(b => (
                <tr key={b.id} className="border-t border-orbit-border-soft group">
                  <td className="py-2.5 pr-2 max-w-[200px]">
                    <a
                      href={b.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1.5 font-mono text-xs text-orbit-ink hover:text-orbit-teal transition-colors"
                    >
                      <span className="truncate">{b.title}</span>
                      <ExternalLink className="w-3 h-3 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </a>
                  </td>
                  <td className="py-2.5 pr-2 max-w-[140px]">
                    <span className="block truncate font-mono text-xs text-orbit-muted">{b.artist}</span>
                  </td>
                  <td className="py-2.5 text-right">
                    <button
                      onClick={() => handleDelete(b.id)}
                      disabled={deletingId === b.id}
                      title="Delete"
                      className="w-7 h-7 inline-flex items-center justify-center border border-orbit-border bg-orbit-card text-orbit-muted hover:text-red-500 hover:border-red-400 transition-colors disabled:opacity-40 cursor-pointer"
                    >
                      {deletingId === b.id ? (
                        <RefreshCw className="w-3 h-3 animate-spin" />
                      ) : (
                        <Trash2 className="w-3 h-3" />
                      )}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
