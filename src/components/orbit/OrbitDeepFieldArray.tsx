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
            className="orbit-soft-panel flex flex-col justify-between min-w-0 lg:min-h-0 p-3.5 gap-2.5 lg:overflow-hidden">
            {/* Header Row */}
            <div className="shrink-0 flex items-center justify-between gap-2 pb-2 border-b border-orbit-border-soft">
                <h2 className="text-xs font-semibold text-orbit-ink truncate">
                    Skills &amp; Pages
                </h2>

                <span className="shrink-0 px-2 py-0.5 rounded-md bg-orbit-surface-alt text-[11px] font-mono text-orbit-muted">
                    {PROJECTS_LIST.length} projects
                </span>
            </div>

            {/* 2-Column Body: Project Stack Skills | 4x3 Page Matrix */}
            <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,1.35fr)_minmax(168px,1fr)] gap-3.5 items-center lg:flex-1 lg:min-h-0">
                {/* Left: Rounded Skill Bars derived from PROJECTS_LIST */}
                <div className="flex flex-col gap-2 min-w-0 sm:pr-3.5 sm:border-r sm:border-orbit-border-soft">
                    <span className="text-[11px] font-medium text-orbit-muted leading-none">
                        Top Project Stack
                    </span>
                    {PROJECT_SKILL_BARS.map((bar) => (
                        <div
                            key={bar.label}
                            title={`${bar.label}: used in ${bar.count} of ${PROJECTS_LIST.length} projects (${bar.pct}%)`}
                            className="flex items-center gap-2.5 min-w-0">
                            <span className="w-[66px] shrink-0 text-[11px] font-medium text-orbit-ink-soft truncate">
                                {bar.label}
                            </span>
                            <div className="flex-1 min-w-[48px] flex items-center gap-[3px] h-2">
                                {Array.from({ length: TOTAL_SEGMENTS }).map(
                                    (_, seg) => (
                                        <span
                                            key={seg}
                                            className={`flex-1 h-full rounded-full ${
                                                seg < bar.segments
                                                    ? seg >= 8
                                                        ? "bg-orbit-teal"
                                                        : "bg-orbit-blue"
                                                    : "bg-orbit-border-soft/80 dark:bg-[#223047]"
                                            }`}
                                        />
                                    ),
                                )}
                            </div>
                            <span className="w-10 shrink-0 text-right text-[11px] font-mono tabular-nums text-orbit-muted">
                                {bar.pct}%
                            </span>
                        </div>
                    ))}
                </div>

                {/* Right: Interactive 4x3 Page Matrix */}
                <div className="flex flex-col items-center justify-center gap-2 min-w-0">
                    <span className="text-[11px] font-medium text-orbit-muted self-start leading-none">
                        Quick Jump
                    </span>
                    <div className="grid grid-cols-4 gap-1.5 w-full sm:max-w-[208px]">
                        {matrixNodes.map((node) => {
                            const isInteractive = Boolean(node.page);
                            const bgClass =
                                node.tone === "active"
                                    ? "bg-orbit-active-bg text-orbit-active-fg border-orbit-active-bg ring-2 ring-orbit-teal/40 shadow-xs"
                                    : node.tone === "teal"
                                      ? "bg-[#1d8f9e] hover:bg-[#156f7b] text-white border-[#156f7b]/40 dark:bg-[#1a5966] dark:hover:bg-[#38c2d2] dark:text-[#e6f9fc] dark:hover:text-[#0b131e] dark:border-[#38c2d2]/45"
                                      : node.tone === "aqua"
                                        ? "bg-[#55bcc7] hover:bg-[#1d8f9e] text-[#102a30] hover:text-white border-[#3fa3ae]/40 dark:bg-[#24436e] dark:hover:bg-[#6aa0e6] dark:text-[#e6f0ff] dark:hover:text-[#0b131e] dark:border-[#6aa0e6]/45"
                                        : node.tone === "slate"
                                          ? "bg-[#9eb7d9]/45 text-[#385073] border-transparent dark:bg-[#25354f]/70 dark:text-[#8fa7c8]"
                                          : "bg-orbit-surface-alt text-orbit-muted/65 border-transparent dark:bg-[#162033]/70 dark:text-[#5c7191]";

                            if (!isInteractive) {
                                return (
                                    <div
                                        key={node.index}
                                        aria-hidden="true"
                                        className={`h-9 sm:h-7 xl:h-8 rounded-md border flex items-center justify-center text-[10px] font-mono select-none ${bgClass}`}>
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
                                    className={`h-9 sm:h-7 xl:h-8 rounded-md border flex items-center justify-center text-[11px] font-mono font-semibold tracking-tight transition-all duration-200 hover:-translate-y-px cursor-pointer ${bgClass}`}>
                                    {node.code}
                                </button>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* Bottom Status Pill Bar */}
            <div className="shrink-0 flex items-center justify-between gap-2 px-3 py-1.5 rounded-lg bg-orbit-surface-alt border border-orbit-border-soft text-xs text-orbit-ink">
                <span className="truncate font-medium capitalize">
                    <span className="font-mono text-[11px] text-orbit-teal mr-1.5">
                        0{activeIndex + 1}
                    </span>
                    {activePage?.title.toLowerCase()}
                </span>
                <div className="flex items-center gap-2 shrink-0">
                    <span className="hidden sm:inline text-[11px] font-mono text-orbit-muted">
                        {activePage?.catalogueNumber || "AP-000"}
                    </span>
                    <button
                        type="button"
                        onClick={() => activePage && onOpenPage(activePage.path)}
                        className="sm:hidden px-2.5 py-0.5 rounded-md bg-orbit-active-bg text-orbit-active-fg font-semibold text-[11px] cursor-pointer">
                        Open →
                    </button>
                </div>
            </div>
        </section>
    );
};
