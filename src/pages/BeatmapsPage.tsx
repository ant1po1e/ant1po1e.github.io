import React, {
    useEffect,
    useMemo,
    useRef,
    useState,
    type ReactNode,
} from "react";
import {
    useContributedBeatmaps,
    extractBeatmapsetId,
} from "../hooks/useContributedBeatmaps";
import { OrbitPageShell } from "../components/orbit/OrbitPageShell";
import { RefreshCw, Settings2 } from "lucide-react";

const ITEMS_PER_PAGE = 6;

const BADGE_STYLE: Record<string, string> = {
    ranked: "bg-emerald-500/25 text-emerald-200 border border-emerald-400/50",
    tournaments: "bg-amber-500/25 text-amber-200 border border-amber-400/50",
    contest: "bg-pink-500/25 text-pink-200 border border-pink-400/50",
    hs: "bg-orange-500/25 text-orange-200 border border-orange-400/50",
    collab: "bg-violet-500/25 text-violet-200 border border-violet-400/50",
    gd: "bg-red-500/25 text-red-200 border border-red-400/50",
};

function TruncTooltip({
    children,
    className,
}: {
    children: ReactNode;
    className: string;
}) {
    const ref = useRef<HTMLParagraphElement>(null);
    const [showTooltip, setShowTooltip] = useState(false);

    useEffect(() => {
        if (ref.current) {
            setShowTooltip(ref.current.scrollWidth > ref.current.clientWidth);
        }
    }, [children]);

    return (
        <p
            ref={ref}
            className={`${className} truncate`}
            title={showTooltip ? String(children) : ""}>
            {children}
        </p>
    );
}

export const BeatmapsPage: React.FC = () => {
    const { beatmaps, loading, error, refetch, configured } =
        useContributedBeatmaps();
    const [currentPage, setCurrentPage] = useState(1);
    const [selectedBadge, setSelectedBadge] = useState("ALL");

    useEffect(() => {
        document.title = "Beatmaps & osu!mania — Antipole (ant1po1e)";
    }, []);

    const availableBadges = useMemo(() => {
        const unique = new Set<string>();
        beatmaps.forEach((b) =>
            b.badges?.forEach((badge) => unique.add(badge)),
        );
        return ["ALL", ...Array.from(unique)];
    }, [beatmaps]);

    useEffect(() => {
        setCurrentPage(1);
    }, [selectedBadge]);

    const filteredBeatmaps =
        selectedBadge === "ALL"
            ? beatmaps
            : beatmaps.filter((b) => b.badges?.includes(selectedBadge));

    const totalPages = Math.ceil(filteredBeatmaps.length / ITEMS_PER_PAGE);
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    const currentBeatmaps = filteredBeatmaps.slice(
        start,
        start + ITEMS_PER_PAGE,
    );

    const toolbar =
        configured && availableBadges.length > 1 && !error ? (
            <>
                {availableBadges.map((b) => (
                    <button
                        key={b}
                        type="button"
                        onClick={() => setSelectedBadge(b)}
                        className={`px-3 py-1 rounded-md text-xs font-mono uppercase tracking-wider border whitespace-nowrap transition-colors cursor-pointer ${
                            selectedBadge === b
                                ? "bg-orbit-active-bg text-orbit-active-fg border-orbit-active-bg font-semibold"
                                : "bg-orbit-card hover:border-orbit-teal text-orbit-muted hover:text-orbit-ink border-orbit-border"
                        }`}>
                        {b}
                    </button>
                ))}
            </>
        ) : undefined;

    return (
        <OrbitPageShell
            sectorCode="03"
            title="CONTRIBUTED BEATMAPS"
            backSlug="beatmaps"
            toolbar={toolbar}
            footerLeft={
                configured
                    ? `SHOWING ${filteredBeatmaps.length} OF ${beatmaps.length} CHARTS`
                    : "FEED NOT CONFIGURED"
            }
            nextLink={{ label: "STAFFING", to: "/staffing" }}>
            {!configured ? (
                <div className="max-w-md mx-auto p-6 rounded-lg border border-orbit-border/80 bg-orbit-card text-center space-y-2">
                    <Settings2 className="w-5 h-5 text-orbit-muted mx-auto" />
                    <p className="font-mono text-sm font-semibold text-orbit-ink">
                        Beatmap feed isn't configured yet.
                    </p>
                    <p className="font-mono text-xs text-orbit-muted leading-relaxed">
                        Set <code>VITE_SUPABASE_URL</code> and{" "}
                        <code>VITE_SUPABASE_ANON_KEY</code> in{" "}
                        <code>.env</code> and restart the dev server.
                    </p>
                </div>
            ) : error ? (
                <div className="max-w-md mx-auto p-6 rounded-lg border border-orbit-border/80 bg-orbit-card text-center space-y-3">
                    <p className="font-mono text-sm text-red-600 dark:text-red-400">
                        {error}
                    </p>
                    <button
                        type="button"
                        onClick={refetch}
                        className="inline-flex items-center gap-1.5 rounded-md font-mono text-xs font-semibold uppercase tracking-wider px-3.5 py-2 bg-orbit-active-bg hover:bg-orbit-teal text-orbit-active-fg hover:text-white dark:hover:bg-orbit-teal-deep dark:hover:text-[#0b131e] transition-colors cursor-pointer">
                        <RefreshCw className="w-3 h-3" />
                        <span>Retry</span>
                    </button>
                </div>
            ) : (
                <div className="space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {loading ? (
                            [...Array(6)].map((_, i) => (
                                <div
                                    key={i}
                                    className="relative w-full h-40 rounded-lg overflow-hidden border border-orbit-border/80 bg-orbit-surface-alt">
                                    <div className="absolute inset-0 -translate-x-full animate-[shimmer_2s_infinite] bg-linear-to-r from-transparent via-white/70 dark:via-white/10 to-transparent" />
                                </div>
                            ))
                        ) : filteredBeatmaps.length === 0 ? (
                            <div className="col-span-full font-mono text-xs text-orbit-muted py-10 text-center">
                                No beatmaps found for this badge.
                            </div>
                        ) : (
                            currentBeatmaps.map((set, index) => {
                                const beatmapId = extractBeatmapsetId(set.link);
                                return (
                                    <a
                                        key={`${set.link}-${index}`}
                                        href={set.link}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="group relative h-40 rounded-lg border border-orbit-border/80 hover:border-orbit-teal overflow-hidden transition-colors bg-[#131c2c]"
                                        style={{
                                            backgroundImage: `url(https://assets.ppy.sh/beatmaps/${beatmapId}/covers/card.jpg)`,
                                            backgroundSize: "cover",
                                            backgroundPosition: "center",
                                        }}
                                        aria-label={`Beatmap ${set.title} by ${set.artist}`}>
                                        <div className="absolute inset-0 bg-gradient-to-t from-[#131d2e]/95 via-[#131d2e]/65 to-[#131d2e]/15 p-4 flex flex-col justify-end transition-colors group-hover:from-[#131d2e]/90">
                                            <TruncTooltip className="font-display font-semibold text-base sm:text-lg text-white mb-0.5">
                                                {set.title}
                                            </TruncTooltip>
                                            <TruncTooltip className="font-mono text-xs text-white/80 mb-2">
                                                {set.artist}
                                            </TruncTooltip>

                                            {set.badges &&
                                                set.badges.length > 0 && (
                                                    <div className="flex flex-wrap gap-1.5">
                                                        {set.badges.map(
                                                            (badge, i) => (
                                                                <span
                                                                    key={i}
                                                                    className={`px-2 py-0.5 rounded-md font-mono text-[11px] uppercase font-semibold ${
                                                                        BADGE_STYLE[
                                                                            badge.toLowerCase()
                                                                        ] ||
                                                                        "bg-white/15 text-white border border-white/30"
                                                                    }`}>
                                                                    {badge}
                                                                </span>
                                                            ),
                                                        )}
                                                    </div>
                                                )}
                                        </div>
                                    </a>
                                );
                            })
                        )}
                    </div>

                    {totalPages > 1 && !loading && (
                        <div className="flex justify-center items-center gap-3 font-mono">
                            <button
                                type="button"
                                disabled={currentPage === 1}
                                onClick={() =>
                                    setCurrentPage((prev) =>
                                        Math.max(1, prev - 1),
                                    )
                                }
                                className="px-3.5 py-1.5 rounded-md text-xs uppercase tracking-wider bg-orbit-card hover:border-orbit-teal text-orbit-ink border border-orbit-border disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer">
                                Prev
                            </button>

                            <span className="text-orbit-muted text-xs uppercase tracking-wider">
                                Page {currentPage} / {totalPages}
                            </span>

                            <button
                                type="button"
                                disabled={currentPage === totalPages}
                                onClick={() =>
                                    setCurrentPage((prev) =>
                                        Math.min(totalPages, prev + 1),
                                    )
                                }
                                className="px-3.5 py-1.5 rounded-md text-xs uppercase tracking-wider bg-orbit-card hover:border-orbit-teal text-orbit-ink border border-orbit-border disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer">
                                Next
                            </button>
                        </div>
                    )}
                </div>
            )}
        </OrbitPageShell>
    );
};
