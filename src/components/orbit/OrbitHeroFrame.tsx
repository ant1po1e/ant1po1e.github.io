import React from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { PageItem } from "../../types";

interface OrbitHeroFrameProps {
    pages: PageItem[];
    activeIndex: number;
    onSelectIndex: (index: number) => void;
    onOpenPage: (path: string) => void;
}

export const OrbitHeroFrame: React.FC<OrbitHeroFrameProps> = ({
    pages,
    activeIndex,
    onSelectIndex,
    onOpenPage,
}) => {
    const activePage = pages[activeIndex] || pages[0];
    const handlePrev = () =>
        onSelectIndex((activeIndex - 1 + pages.length) % pages.length);
    const handleNext = () => onSelectIndex((activeIndex + 1) % pages.length);

    return (
        <section
            aria-label="Visual Hero Module"
            className="orbit-panel flex flex-col min-w-0 lg:min-h-0 overflow-clip bg-orbit-surface-alt">
            {/* Top Module Strip */}
            <div className="shrink-0 flex items-center justify-between px-3.5 py-2 border-b border-orbit-border bg-orbit-surface text-xs font-mono tracking-[0.14em] text-orbit-muted uppercase">
                <div className="flex items-center gap-2 min-w-0">
                    <span className="font-bold text-orbit-teal">01</span>
                    <span className="text-orbit-ink font-semibold truncate">
                        VISUAL // {activePage.title}
                    </span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                    <span>{activePage.catalogueNumber}</span>
                    <span className="inline-block w-2 h-2 rounded-full bg-orbit-teal orbit-pulse" />
                </div>
            </div>

            {/* Main Artwork Stage */}
            <div className="relative h-[400px] sm:h-[440px] lg:h-auto lg:flex-1 lg:min-h-0 overflow-clip group bg-orbit-bg">
                {/* Full-bleed Anime Artwork */}
                <img
                    key={activePage.id}
                    src={activePage.cover}
                    alt={`${activePage.title} visual artwork`}
                    className="block w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />

                {/* Balanced Top & Bottom Scrims so HUD overlays stay crisp on bright anime art */}
                <div className="absolute inset-0 bg-gradient-to-b from-[#131d2e]/70 via-[#1b2940]/20 to-[#131d2e]/80 pointer-events-none" />
                <div className="absolute inset-0 orbit-scanlines opacity-55 pointer-events-none" />

                {/* Decorative HUD Glitch / Pixel-Slice Bars */}
                <div
                    aria-hidden="true"
                    className="absolute top-[14%] right-0 w-16 h-3 bg-[#7ba4d9]/45 border-l border-white/60 pointer-events-none"
                />
                <div
                    aria-hidden="true"
                    className="absolute top-[22%] right-3 w-8 h-5 bg-[#d9eef5]/70 pointer-events-none"
                />
                <div
                    aria-hidden="true"
                    className="absolute bottom-[30%] left-0 w-24 h-1.5 bg-white/55 pointer-events-none"
                />

                {/* Inner Technical Viewfinder Frame */}
                <div className="absolute inset-3 border border-white/40 pointer-events-none">
                    <span className="absolute -top-px -left-px w-3 h-3 border-t-2 border-l-2 border-white" />
                    <span className="absolute -top-px -right-px w-3 h-3 border-t-2 border-r-2 border-white" />
                    <span className="absolute -bottom-px -left-px w-3 h-3 border-b-2 border-l-2 border-white" />
                    <span className="absolute -bottom-px -right-px w-3 h-3 border-b-2 border-r-2 border-white" />

                    {/* Top Coordinate Readout */}
                    <div className="absolute top-2.5 left-3 right-3 flex items-center justify-between text-[11px] font-mono tracking-[0.14em] sm:tracking-[0.16em] text-white/95 drop-shadow-[0_1px_4px_rgba(15,23,42,0.85)]">
                        <span>ANT1PO1E // ID-0{activeIndex + 1}</span>
                        <span className="hidden sm:inline">
                            35.68°N · 106.84°E
                        </span>
                    </div>
                </div>

                {/* Editorial Overlay Typography */}
                <div className="absolute left-5 right-5 sm:left-6 sm:right-6 top-[14%] sm:top-[18%] pointer-events-none select-none">
                    <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                        <span className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white drop-shadow-[0_2px_12px_rgba(15,23,42,0.65)]">
                            antipole
                        </span>
                        <span className="font-mono text-xs tracking-widest text-white/90 whitespace-nowrap drop-shadow-[0_1px_6px_rgba(15,23,42,0.8)]">
                            (sector 0{activeIndex + 1})
                        </span>
                    </div>
                    <div className="font-display text-2xl sm:text-3xl font-medium tracking-tight text-[#d8ecff] -mt-0.5 drop-shadow-[0_2px_12px_rgba(15,23,42,0.75)]">
                        {activePage.title.toLowerCase()}
                    </div>
                </div>

                {/* Bottom Overlay Info + Open Page CTA */}
                <div className="absolute inset-x-3 bottom-3 p-3.5 bg-orbit-surface/95 border border-orbit-border flex flex-col gap-2.5">
                    <div className="flex items-start justify-between gap-2.5">
                        <div className="min-w-0">
                            <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-orbit-muted">
                                {activePage.metaLabels?.[0]?.label || "MODULE"}
                            </p>
                            <p className="text-sm font-semibold text-orbit-ink leading-snug mt-0.5">
                                {activePage.metaLabels?.[0]?.value ||
                                    activePage.title}
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={() => onOpenPage(activePage.path)}
                            className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 bg-orbit-active-bg hover:bg-orbit-teal text-orbit-active-fg hover:text-white dark:hover:bg-orbit-teal-deep dark:hover:text-[#0b131e] text-xs font-mono font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer">
                            <span>OPEN</span>
                            <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>
                    </div>

                    {/* Bottom Controls Row: Slide Switcher + Artwork Credit */}
                    <div className="flex items-center justify-between pt-2 border-t border-orbit-border/80">
                        <div className="flex items-center gap-1.5">
                            <button
                                type="button"
                                onClick={handlePrev}
                                aria-label="Previous artwork"
                                className="w-8 h-8 sm:w-7 sm:h-7 flex items-center justify-center border border-orbit-border bg-orbit-card hover:border-orbit-teal hover:text-orbit-teal text-orbit-ink transition-colors cursor-pointer">
                                <ChevronLeft className="w-4 h-4" />
                            </button>
                            <button
                                type="button"
                                onClick={handleNext}
                                aria-label="Next artwork"
                                className="w-8 h-8 sm:w-7 sm:h-7 flex items-center justify-center border border-orbit-border bg-orbit-card hover:border-orbit-teal hover:text-orbit-teal text-orbit-ink transition-colors cursor-pointer">
                                <ChevronRight className="w-4 h-4" />
                            </button>
                            <span className="ml-1.5 text-xs font-mono font-medium text-orbit-muted">
                                0{activeIndex + 1} / 0{pages.length}
                            </span>
                        </div>

                        {activePage.source && (
                            <a
                                href={activePage.source}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-xs font-mono uppercase tracking-[0.12em] text-orbit-muted hover:text-orbit-teal underline decoration-orbit-border underline-offset-2 transition-colors">
                                ART CREDIT
                            </a>
                        )}
                    </div>
                </div>
            </div>
        </section>
    );
};
