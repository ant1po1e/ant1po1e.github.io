import React from "react";
import { PROJECTS_LIST } from "../../data/projectsData";
import { PageItem } from "../../types";

interface OrbitDeepFieldArrayProps {
    pages: PageItem[];
    activeIndex: number;
    onSelectIndex: (index: number) => void;
    onOpenPage: (path: string) => void;
    isPlaying?: boolean;
}

const TOTAL_SEGMENTS = 12;

interface ProjectSkillBar {
    label: string;
    count: number;
    pct: number;
    segments: number;
}

const PROJECT_SKILL_BARS: ProjectSkillBar[] = (() => {
    const counts = new Map<string, number>();
    for (const project of PROJECTS_LIST) {
        const seen = new Set<string>();
        for (const raw of project.stack) {
            const key = raw.trim().toUpperCase();
            if (!key || seen.has(key)) continue;
            seen.add(key);
            counts.set(key, (counts.get(key) ?? 0) + 1);
        }
    }

    const totalProjects = Math.max(PROJECTS_LIST.length, 1);

    return Array.from(counts.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([label, count]) => {
            const pct = Math.round((count / totalProjects) * 100);
            const segments = Math.max(
                1,
                Math.min(
                    TOTAL_SEGMENTS,
                    Math.round((count / totalProjects) * TOTAL_SEGMENTS),
                ),
            );
            return { label, count, pct, segments };
        });
})();

export const OrbitDeepFieldArray: React.FC<OrbitDeepFieldArrayProps> = ({
    pages,
    activeIndex,
    onSelectIndex,
    onOpenPage,
}) => {
    const activePage = pages[activeIndex] || pages[0];

    // 12-tile 4x3 matrix: first 6 map to real portfolio pages, next 6 are muted slots
    const matrixNodes = Array.from({ length: 12 }).map((_, i) => {
        const page = pages[i];
        return {
            index: i,
            page,
            code: page ? page.title.slice(0, 3) : `S0${i - 5}`,
            tone:
                i === activeIndex
                    ? "active"
                    : i < pages.length
                      ? i % 2 === 0
                          ? "teal"
                          : "aqua"
                      : i % 3 === 0
                        ? "slate"
                        : "muted",
        };
    });

    return (
        <section
            aria-label="Project Skills and Pages Matrix"
            className="orbit-panel flex flex-col justify-between min-w-0 lg:min-h-0 p-2.5 gap-2 lg:overflow-hidden">
            {/* Header Row */}
            <div className="shrink-0 flex items-center justify-between gap-2 pb-1.5 border-b border-orbit-border">
                <div className="flex items-center gap-2 min-w-0">
                    <span className="font-bold text-xs font-mono text-orbit-teal">
                        05
                    </span>
                    <h2 className="text-xs font-mono font-bold tracking-[0.14em] text-orbit-ink uppercase truncate">
                        SKILLS &amp; PAGES
                    </h2>
                </div>

                <span className="shrink-0 text-[11px] font-mono text-orbit-muted tracking-wider uppercase">
                    {PROJECTS_LIST.length} PROJECTS
                </span>
            </div>

            {/* 2-Column Body: Project Stack Skills | 4x3 Page Matrix */}
            <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,1.35fr)_minmax(168px,1fr)] gap-3 items-center lg:flex-1 lg:min-h-0">
                {/* Left: Segmented Skill Bars derived from PROJECTS_LIST */}
                <div className="flex flex-col gap-1.5 min-w-0 sm:pr-3 sm:border-r sm:border-orbit-border-soft">
                    <span className="text-[11px] font-mono font-semibold uppercase tracking-[0.14em] text-orbit-muted leading-none mb-0.5">
                        SKILLS
                    </span>
                    {PROJECT_SKILL_BARS.map((bar) => (
                        <div
                            key={bar.label}
                            title={`${bar.label}: used in ${bar.count} of ${PROJECTS_LIST.length} projects (${bar.pct}%)`}
                            className="flex items-center gap-2 min-w-0">
                            <span className="w-[66px] shrink-0 text-[11px] font-mono text-orbit-ink-soft truncate">
                                {bar.label}
                            </span>
                            <div className="flex-1 min-w-[48px] flex items-center gap-[2px] h-2.5">
                                {Array.from({ length: TOTAL_SEGMENTS }).map(
                                    (_, seg) => (
                                        <span
                                            key={seg}
                                            className={`flex-1 h-full ${
                                                seg < bar.segments
                                                    ? seg >= 8
                                                        ? "bg-orbit-teal"
                                                        : "bg-orbit-blue"
                                                    : "bg-orbit-border-soft dark:bg-[#223047]"
                                            }`}
                                        />
                                    ),
                                )}
                            </div>
                            <span className="w-11 shrink-0 pr-0.5 text-right text-[11px] font-mono tabular-nums text-orbit-muted">
                                {bar.pct}%
                            </span>
                        </div>
                    ))}
                </div>

                {/* Right: Interactive 4x3 Page Matrix */}
                <div className="flex flex-col items-center justify-center gap-1.5 min-w-0">
                    <span className="text-[11px] font-mono font-semibold uppercase tracking-[0.14em] text-orbit-muted self-start leading-none">
                        PAGES
                    </span>
                    <div className="grid grid-cols-4 gap-1.5 sm:gap-1 w-full sm:max-w-[204px]">
                        {matrixNodes.map((node) => {
                            const isInteractive = Boolean(node.page);
                            const bgClass =
                                node.tone === "active"
                                    ? "bg-orbit-active-bg text-orbit-active-fg border-orbit-active-bg ring-1 ring-orbit-teal ring-offset-1 ring-offset-orbit-surface"
                                    : node.tone === "teal"
                                      ? "bg-[#1d8f9e] hover:bg-[#156f7b] text-white border-[#156f7b] dark:bg-[#1a5966] dark:hover:bg-[#38c2d2] dark:text-[#e6f9fc] dark:hover:text-[#0b131e] dark:border-[#38c2d2]/60"
                                      : node.tone === "aqua"
                                        ? "bg-[#55bcc7] hover:bg-[#1d8f9e] text-[#102a30] hover:text-white border-[#3fa3ae] dark:bg-[#24436e] dark:hover:bg-[#6aa0e6] dark:text-[#e6f0ff] dark:hover:text-[#0b131e] dark:border-[#6aa0e6]/55"
                                        : node.tone === "slate"
                                          ? "bg-[#9eb7d9]/70 text-[#263a57] border-[#8aa5ca] dark:bg-[#25354f] dark:text-[#b2c5df] dark:border-[#374c6e]"
                                          : "bg-[#dce4f0] text-[#5a6a82] border-[#c5d0df] dark:bg-[#162033] dark:text-[#7c92b3] dark:border-[#24334b]";

                            if (!isInteractive) {
                                return (
                                    <div
                                        key={node.index}
                                        aria-hidden="true"
                                        className={`h-9 sm:h-7 xl:h-8 border flex items-center justify-center text-[10px] font-mono select-none ${bgClass}`}>
                                        {node.code}
                                    </div>
                                );
                            }

                            return (
                                <button
                                    key={node.index}
                                    type="button"
                                    onClick={() => onSelectIndex(node.index)}
                                    onDoubleClick={() =>
                                        node.page && onOpenPage(node.page.path)
                                    }
                                    title={`Select ${node.page!.title} (double-click to open)`}
                                    className={`h-9 sm:h-7 xl:h-8 border flex items-center justify-center text-[11px] font-mono font-bold tracking-tight transition-colors cursor-pointer ${bgClass}`}>
                                    {node.code}
                                </button>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* Bottom Status Bar */}
            <div className="shrink-0 flex items-center justify-between gap-2 px-3 py-1.5 bg-orbit-surface-alt border border-orbit-border text-[11px] font-mono tracking-[0.14em] text-orbit-ink uppercase">
                <span className="truncate">
                    SECTOR 0{activeIndex + 1} · {activePage?.title}
                </span>
                <div className="flex items-center gap-2 shrink-0">
                    <span className="hidden sm:inline text-orbit-teal font-semibold">
                        {activePage?.catalogueNumber || "AP-000"}
                    </span>
                    <button
                        type="button"
                        onClick={() => activePage && onOpenPage(activePage.path)}
                        className="sm:hidden px-2 py-0.5 bg-orbit-active-bg text-orbit-active-fg font-semibold text-[10px] tracking-wider uppercase cursor-pointer">
                        OPEN →
                    </button>
                </div>
            </div>
        </section>
    );
};
