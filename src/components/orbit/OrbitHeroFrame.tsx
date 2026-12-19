import React from "react";
import {
    ArrowUpRight,
    ChevronLeft,
    ChevronRight,
    LayoutGrid,
} from "lucide-react";
import { PageItem } from "../../types";

interface OrbitHeroFrameProps {
    pages: PageItem[];
    activeIndex: number;
    onSelectIndex: (index: number) => void;
    onOpenPage: (path: string) => void;
    isPageOpen?: boolean;
    onGoHome?: () => void;
}

export const OrbitHeroFrame: React.FC<OrbitHeroFrameProps> = ({
    pages,
    activeIndex,
    onSelectIndex,
    onOpenPage,
    isPageOpen = false,
    onGoHome,
}) => {
    const activePage = pages[activeIndex] || pages[0];
    const handlePrev = () =>
        onSelectIndex((activeIndex - 1 + pages.length) % pages.length);
    const handleNext = () => onSelectIndex((activeIndex + 1) % pages.length);

    return (
        <section
            aria-label="Visual Hero Module"
            className="orbit-soft-panel flex flex-col min-w-0 lg:min-h-0 overflow-hidden bg-orbit-surface-alt">
            {/* Main Artwork Stage */}
            <div className="relative h-[420px] sm:h-[460px] lg:h-auto lg:flex-1 lg:min-h-0 overflow-hidden group bg-orbit-bg">
                {/* Full-bleed Anime Artwork */}
                <img
                    key={activePage.id}
                    src={activePage.cover}
                    alt={`${activePage.title} visual artwork`}
                    className="block w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />

                {/* Soft Top & Bottom Scrims for crisp readability */}
                <div className="absolute inset-0 bg-gradient-to-b from-[#131d2e]/60 via-transparent to-[#131d2e]/80 pointer-events-none" />

                {/* Top Floating Pill Badges */}
                <div className="absolute top-3.5 inset-x-3.5 flex items-center justify-between gap-2 pointer-events-none">
                    <span className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-[#0f172a]/55 text-white text-xs font-medium border border-white/20">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#4ee0ee] orbit-pulse" />
                        <span className="font-mono text-[11px] opacity-85">
                            0{activeIndex + 1}
                        </span>
                        <span className="capitalize">
                            {activePage.title.toLowerCase()}
                        </span>
                    </span>

                    <span className="px-2.5 py-1 rounded-md bg-[#0f172a]/45 text-white/90 text-[11px] font-mono border border-white/15">
                        {activePage.catalogueNumber}
                    </span>
                </div>

                {/* Editorial Overlay Typography */}
                <div className="absolute left-5 right-5 sm:left-6 sm:right-6 top-[16%] sm:top-[18%] pointer-events-none select-none">
                    <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                        <span className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white drop-shadow-[0_2px_14px_rgba(15,23,42,0.6)]">
                            antipole
                        </span>
                        <span className="text-xs font-medium tracking-wide text-white/85 whitespace-nowrap drop-shadow-[0_1px_6px_rgba(15,23,42,0.8)]">
                            / {activePage.title.toLowerCase()}
                        </span>
                    </div>
                </div>

                {/* Bottom Floating Rounded Info Card */}
                <div className="absolute inset-x-3 bottom-3 p-3.5 sm:p-4 rounded-lg bg-orbit-surface/95 border border-orbit-border/80 shadow-[0_12px_28px_-14px_rgba(15,23,42,0.4)] flex flex-col gap-2.5">
                    <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                            <p className="text-[11px] font-medium uppercase tracking-wider text-orbit-teal-deep">
                                {activePage.metaLabels?.[0]?.label || "Featured"}
                            </p>
                            <p className="text-sm font-semibold text-orbit-ink leading-snug mt-0.5">
                                {activePage.metaLabels?.[0]?.value ||
                                    activePage.title}
                            </p>
                        </div>
                        {isPageOpen ? (
                            <button
                                type="button"
                                onClick={() => onGoHome?.()}
                                className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-orbit-active-bg hover:bg-orbit-teal text-orbit-active-fg hover:text-white dark:hover:bg-orbit-teal-deep dark:hover:text-[#0b131e] text-xs font-semibold transition-all duration-200 hover:-translate-y-px cursor-pointer">
                                <LayoutGrid className="w-3.5 h-3.5" />
                                <span>Overview</span>
                            </button>
                        ) : (
                            <button
                                type="button"
                                onClick={() => onOpenPage(activePage.path)}
                                className="shrink-0 inline-flex items-center gap-1 px-3.5 py-2 rounded-md bg-orbit-active-bg hover:bg-orbit-teal text-orbit-active-fg hover:text-white dark:hover:bg-orbit-teal-deep dark:hover:text-[#0b131e] text-xs font-semibold transition-all duration-200 hover:-translate-y-px cursor-pointer">
                                <span>Open</span>
                                <ArrowUpRight className="w-3.5 h-3.5" />
                            </button>
                        )}
                    </div>

                    {/* Bottom Controls Row: Slide Switcher Dots + Artwork Credit */}
                    <div className="flex items-center justify-between pt-2.5 border-t border-orbit-border-soft">
                        <div className="flex items-center gap-1.5">
                            <button
                                type="button"
                                onClick={handlePrev}
                                aria-label="Previous artwork"
                                className="w-8 h-8 sm:w-7 sm:h-7 rounded-md flex items-center justify-center border border-orbit-border bg-orbit-card hover:border-orbit-teal hover:text-orbit-teal text-orbit-ink transition-colors cursor-pointer">
                                <ChevronLeft className="w-4 h-4" />
                            </button>
                            <button
                                type="button"
                                onClick={handleNext}
                                aria-label="Next artwork"
                                className="w-8 h-8 sm:w-7 sm:h-7 rounded-md flex items-center justify-center border border-orbit-border bg-orbit-card hover:border-orbit-teal hover:text-orbit-teal text-orbit-ink transition-colors cursor-pointer">
                                <ChevronRight className="w-4 h-4" />
                            </button>

                            <div className="flex items-center gap-1 ml-1.5">
                                {pages.map((p, idx) => (
                                    <button
                                        key={p.id}
                                        type="button"
                                        onClick={() => onSelectIndex(idx)}
                                        aria-label={`View ${p.title}`}
                                        className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                                            idx === activeIndex
                                                ? "w-4 bg-orbit-teal"
                                                : "w-1.5 bg-orbit-border-strong/60 hover:bg-orbit-teal/60"
                                        }`}
                                    />
                                ))}
                            </div>
                        </div>

                        {activePage.source && (
                            <a
                                href={activePage.source}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[11px] font-medium text-orbit-muted hover:text-orbit-teal transition-colors">
                                Art credit ↗
                            </a>
                        )}
                    </div>
                </div>
            </div>
        </section>
    );
};
