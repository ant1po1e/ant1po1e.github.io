import React, { useState, useEffect, useCallback } from "react";
import { PROJECTS_LIST } from "../data/projectsData";
import { OrbitPageShell } from "../components/orbit/OrbitPageShell";
import {
    ChevronLeft,
    ChevronRight,
    Link as LinkIcon,
    Lock,
    Store,
    Code,
    ArrowUpRight,
    Download,
} from "lucide-react";

const ICON_MAP: Record<string, React.ElementType> = {
    link: LinkIcon,
    lock: Lock,
    store: Store,
    code: Code,
    download: Download
};

export const ProjectsPage: React.FC = () => {
    const [activeIndex, setActiveIndex] = useState<number>(0);

    useEffect(() => {
        document.title = "Projects & Games — Antipole (ant1po1e)";
    }, []);

    const currentProject = PROJECTS_LIST[activeIndex] || PROJECTS_LIST[0];

    const goToIndex = useCallback((index: number) => {
        if (PROJECTS_LIST.length === 0) return;
        setActiveIndex((index + PROJECTS_LIST.length) % PROJECTS_LIST.length);
    }, []);

    const handleNext = useCallback(
        () => goToIndex(activeIndex + 1),
        [activeIndex, goToIndex],
    );
    const handlePrev = useCallback(
        () => goToIndex(activeIndex - 1),
        [activeIndex, goToIndex],
    );

    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "ArrowRight" || e.key === "ArrowDown") {
                e.preventDefault();
                handleNext();
            } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
                e.preventDefault();
                handlePrev();
            }
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [handleNext, handlePrev]);

    const CurrentIcon = ICON_MAP[currentProject.icon] || LinkIcon;

    const toolbar = (
        <div className="flex items-center gap-1.5 font-mono text-xs">
            <span className="text-orbit-muted mr-1">
                {String(activeIndex + 1).padStart(2, "0")} /{" "}
                {String(PROJECTS_LIST.length).padStart(2, "0")}
            </span>
            <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous project"
                className="w-8 h-8 sm:w-7 sm:h-7 rounded-md flex items-center justify-center border border-orbit-border bg-orbit-card hover:border-orbit-teal hover:text-orbit-teal text-orbit-ink transition-colors cursor-pointer">
                <ChevronLeft className="w-4 h-4" />
            </button>
            <button
                type="button"
                onClick={handleNext}
                aria-label="Next project"
                className="w-8 h-8 sm:w-7 sm:h-7 rounded-md flex items-center justify-center border border-orbit-border bg-orbit-card hover:border-orbit-teal hover:text-orbit-teal text-orbit-ink transition-colors cursor-pointer">
                <ChevronRight className="w-4 h-4" />
            </button>
        </div>
    );

    return (
        <OrbitPageShell
            sectorCode="02"
            title="PROJECTS"
            backSlug="projects"
            toolbar={toolbar}
            footerLeft={`VIEWING ${activeIndex + 1} OF ${PROJECTS_LIST.length} ENTRIES // USE ARROWS OR SELECT`}
            nextLink={{ label: "BEATMAPS", to: "/beatmaps" }}
            noBodyScroll>
            <div className="lg:flex-1 lg:min-h-0 grid grid-cols-1 lg:grid-cols-[1.55fr_1fr] gap-3.5 sm:gap-4">
                {/* Left: Main Visual Showcase Stage */}
                <section className="border border-orbit-border/80 rounded-lg bg-orbit-card flex flex-col min-w-0 aspect-square sm:aspect-[5/4] lg:aspect-auto min-h-[280px] lg:min-h-0 overflow-hidden">
                    <div className="relative flex-1 min-h-0 bg-orbit-bg overflow-clip">
                        <img
                            key={currentProject.id}
                            src={currentProject.image}
                            alt={currentProject.alt}
                            referrerPolicy="no-referrer"
                            className="block w-full h-full object-cover"
                        />

                        {/* Subtle technical scanline + dark bottom scrim for legibility */}
                        <div className="absolute inset-0 bg-gradient-to-t from-[#131d2e]/95 via-[#131d2e]/35 to-transparent pointer-events-none" />
                        <div className="absolute inset-0 orbit-scanlines opacity-40 pointer-events-none" />

                        {/* Viewfinder corner brackets */}
                        <div className="absolute inset-2.5 sm:inset-3 border border-white/30 pointer-events-none">
                            <span className="absolute -top-px -left-px w-3 h-3 border-t-2 border-l-2 border-white" />
                            <span className="absolute -top-px -right-px w-3 h-3 border-t-2 border-r-2 border-white" />
                            <span className="absolute -bottom-px -left-px w-3 h-3 border-b-2 border-l-2 border-white" />
                            <span className="absolute -bottom-px -right-px w-3 h-3 border-b-2 border-r-2 border-white" />
                        </div>

                        {/* Bottom Metadata & Action Bar */}
                        <div className="absolute inset-x-5 bottom-5 sm:inset-x-7 sm:bottom-7 flex flex-col sm:flex-row sm:items-end justify-between gap-2.5 sm:gap-3">
                            <div className="min-w-0">
                                <span className="text-[11px] sm:text-xs font-mono uppercase tracking-[0.18em] text-[#9adbe6]">
                                    ENTRY #
                                    {String(activeIndex + 1).padStart(2, "0")}
                                </span>
                                <h2 className="text-xl sm:text-3xl font-display font-bold uppercase tracking-wider text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.6)] truncate">
                                    {currentProject.title}
                                </h2>
                                <div className="flex flex-wrap gap-1.5 mt-1.5 sm:mt-2">
                                    {currentProject.stack.map((s) => (
                                        <span
                                            key={s}
                                            className="px-2 sm:px-2.5 py-0.5 rounded-md bg-orbit-surface/95 text-orbit-ink border border-orbit-border/60 text-[11px] sm:text-xs font-mono uppercase font-semibold">
                                            {s}
                                        </span>
                                    ))}
                                </div>
                            </div>

                            {currentProject.link ? (
                                <a
                                    href={currentProject.link}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="w-fit shrink-0 inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-md bg-orbit-teal hover:bg-orbit-teal-deep text-white dark:text-[#0b131e] text-xs font-mono font-semibold uppercase tracking-widest transition-colors">
                                    <CurrentIcon className="w-3.5 h-3.5" />
                                    <span>{currentProject.linkText}</span>
                                    <ArrowUpRight className="w-3.5 h-3.5" />
                                </a>
                            ) : (
                                <span className="w-fit shrink-0 inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-md bg-[#131c2c]/90 text-white/85 border border-white/25 text-xs font-mono uppercase tracking-widest">
                                    <CurrentIcon className="w-3.5 h-3.5" />
                                    <span>{currentProject.linkText}</span>
                                </span>
                            )}
                        </div>
                    </div>
                </section>

                {/* Right: Scrollable Project Directory Index */}
                <aside className="border border-orbit-border/80 rounded-lg bg-orbit-card flex flex-col min-w-0 max-h-[380px] lg:max-h-none lg:min-h-0 overflow-hidden">
                    <div className="shrink-0 flex items-center justify-between px-4 py-2.5 border-b border-orbit-border bg-orbit-surface-alt text-xs font-mono uppercase tracking-[0.14em] text-orbit-muted">
                        <span className="font-bold text-orbit-ink">
                            PROJECT INDEX
                        </span>
                        <span>{PROJECTS_LIST.length} TRACKS</span>
                    </div>

                    <div className="flex-1 min-h-0 overflow-y-auto orbit-scrollbar overscroll-contain divide-y divide-orbit-border-soft">
                        {PROJECTS_LIST.map((project, idx) => {
                            const isActive = idx === activeIndex;
                            return (
                                <button
                                    key={project.id}
                                    type="button"
                                    onClick={() => setActiveIndex(idx)}
                                    className={`w-full text-left px-4 py-3 flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                                        isActive
                                            ? "bg-orbit-active-bg text-orbit-active-fg"
                                            : "bg-orbit-card hover:bg-orbit-surface-alt text-orbit-ink"
                                    }`}>
                                    <div className="flex items-center gap-3 min-w-0">
                                        <span
                                            className={`text-xs font-mono shrink-0 ${
                                                isActive
                                                    ? "text-[#4eb9c5] dark:text-[#0b131e] font-bold"
                                                    : "text-orbit-muted"
                                            }`}>
                                            {String(idx + 1).padStart(2, "0")}
                                        </span>
                                        <div className="min-w-0">
                                            <div className="text-sm font-semibold truncate">
                                                {project.title}
                                            </div>
                                            <div
                                                className={`text-xs font-mono uppercase truncate ${
                                                    isActive
                                                        ? "text-white/75 dark:text-[#0b131e]/80"
                                                        : "text-orbit-muted"
                                                }`}>
                                                {project.stack.join(" · ")}
                                            </div>
                                        </div>
                                    </div>
                                    <span
                                        className={`text-[11px] font-mono uppercase px-2 py-0.5 rounded-md border shrink-0 ${
                                            isActive
                                                ? "border-[#4eb9c5]/60 text-[#4eb9c5] dark:border-[#0b131e]/40 dark:text-[#0b131e] font-semibold"
                                                : "border-orbit-border text-orbit-muted"
                                        }`}>
                                        {project.linkText}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </aside>
            </div>
        </OrbitPageShell>
    );
};
