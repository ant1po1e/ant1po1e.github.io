import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { PROFILE_DATA } from "../data/profileData";
import { STAFFING_RECORDS } from "../data/staffingData";
import { PROJECTS_LIST } from "../data/projectsData";
import { useContributedBeatmaps } from "../hooks/useContributedBeatmaps";
import { OrbitPageShell } from "../components/orbit/OrbitPageShell";
import {
    Code2,
    Gamepad2,
    Users,
    Music2,
    Boxes,
    ArrowUpRight,
} from "lucide-react";

export const AboutPage: React.FC = () => {
    useEffect(() => {
        document.title = "About — Antipole (ant1po1e)";
    }, []);

    const currentOccupations = STAFFING_RECORDS.filter((r) =>
        r.date.toLowerCase().includes("present"),
    );

    const recentProjects = PROJECTS_LIST.slice(0, 3);

    const {
        beatmaps,
        loading: beatmapsLoading,
        configured: beatmapsConfigured,
    } = useContributedBeatmaps();
    const recentBeatmaps = beatmaps.slice(0, 3);

    return (
        <OrbitPageShell
            sectorCode="01"
            title="ABOUT"
            backSlug="about"
            footerLeft="SECTOR 01 // ANTIPOLE ARCHIVE"
            nextLink={{ label: "PROJECTS", to: "/projects" }}>
            <div className="space-y-5">
                {/* Top Bento: Bio & Identity + Core Skills Matrix */}
                <div className="grid grid-cols-1 lg:grid-cols-[1.25fr_1fr] gap-4">
                    {/* Identity & Bio Card */}
                    <section className="border border-orbit-border/80 bg-orbit-card rounded-lg p-4 sm:p-5 flex flex-col justify-between gap-4">
                        <div className="space-y-3">
                            <div className="flex items-center justify-between gap-3 pb-3 border-b border-orbit-border-soft">
                                <div className="flex items-center gap-3 min-w-0">
                                    <img
                                        src="https://a.ppy.sh/17258072"
                                        alt="Antipole avatar"
                                        className="w-11 h-11 rounded-md object-cover border border-orbit-border bg-orbit-surface-alt shrink-0"
                                    />
                                    <div className="min-w-0">
                                        <h2 className="text-lg sm:text-xl font-display font-bold uppercase tracking-[0.18em] text-orbit-ink truncate">
                                            {PROFILE_DATA.handle}
                                        </h2>
                                        <p className="text-xs sm:text-sm font-mono text-orbit-muted leading-snug">
                                            {PROFILE_DATA.role}
                                        </p>
                                        <p className="sm:hidden text-[11px] font-mono text-orbit-teal-deep uppercase tracking-wider mt-0.5">
                                            {PROFILE_DATA.location}
                                        </p>
                                    </div>
                                </div>
                                <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-orbit-teal/40 bg-orbit-teal-tint text-xs font-mono font-semibold text-orbit-teal-deep uppercase tracking-wider shrink-0">
                                    <span className="w-2 h-2 rounded-full bg-orbit-teal" />
                                    {PROFILE_DATA.location}
                                </span>
                            </div>

                            {PROFILE_DATA.bioParagraphs.map((para, i) => (
                                <p
                                    key={i}
                                    className="text-sm sm:text-base text-orbit-ink-soft leading-relaxed">
                                    {para}
                                </p>
                            ))}
                        </div>

                        {/* Quick Navigation Modules */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-3 border-t border-orbit-border-soft">
                            <Link
                                to="/projects"
                                className="group p-3.5 rounded-md border border-orbit-border bg-orbit-surface hover:bg-orbit-active-bg hover:border-orbit-active-bg transition-colors flex items-center justify-between">
                                <span className="flex items-center gap-2">
                                    <Gamepad2 className="w-4 h-4 text-orbit-teal group-hover:text-orbit-active-fg" />
                                    <span className="text-xs sm:text-sm font-mono font-bold uppercase tracking-wider text-orbit-ink group-hover:text-orbit-active-fg">
                                        Projects
                                    </span>
                                </span>
                                <ArrowUpRight className="w-4 h-4 text-orbit-muted group-hover:text-orbit-active-fg" />
                            </Link>

                            <Link
                                to="/staffing"
                                className="group p-3.5 rounded-md border border-orbit-border bg-orbit-surface hover:bg-orbit-active-bg hover:border-orbit-active-bg transition-colors flex items-center justify-between">
                                <span className="flex items-center gap-2">
                                    <Users className="w-4 h-4 text-orbit-blue group-hover:text-orbit-active-fg" />
                                    <span className="text-xs sm:text-sm font-mono font-bold uppercase tracking-wider text-orbit-ink group-hover:text-orbit-active-fg">
                                        Staffing
                                    </span>
                                </span>
                                <ArrowUpRight className="w-4 h-4 text-orbit-muted group-hover:text-orbit-active-fg" />
                            </Link>

                            <Link
                                to="/tools"
                                className="group p-3.5 rounded-md border border-orbit-border bg-orbit-surface hover:bg-orbit-active-bg hover:border-orbit-active-bg transition-colors flex items-center justify-between">
                                <span className="flex items-center gap-2">
                                    <Code2 className="w-4 h-4 text-orbit-teal group-hover:text-orbit-active-fg" />
                                    <span className="text-xs sm:text-sm font-mono font-bold uppercase tracking-wider text-orbit-ink group-hover:text-orbit-active-fg">
                                        Tools
                                    </span>
                                </span>
                                <ArrowUpRight className="w-4 h-4 text-orbit-muted group-hover:text-orbit-active-fg" />
                            </Link>
                        </div>
                    </section>

                    {/* Core Skills Matrix */}
                    <section className="border border-orbit-border/80 bg-orbit-card rounded-lg p-4 sm:p-5 flex flex-col gap-3">
                        <div className="flex items-center justify-between pb-2.5 border-b border-orbit-border-soft">
                            <span className="text-xs font-mono font-bold uppercase tracking-[0.16em] text-orbit-ink">
                                SKILL MATRIX // TOOLKIT
                            </span>
                            <span className="text-xs font-mono text-orbit-muted uppercase">
                                4 DOMAINS
                            </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 flex-1">
                            {PROFILE_DATA.skills.map((group) => (
                                <div
                                    key={group.category}
                                    className="p-3.5 rounded-md bg-orbit-surface border border-orbit-border-soft flex flex-col gap-2">
                                    <h3 className="text-xs font-mono font-bold uppercase tracking-[0.12em] text-orbit-teal-deep">
                                        {group.category}
                                    </h3>
                                    <div className="flex flex-wrap gap-1.5">
                                        {group.items.map((item) => (
                                            <span
                                                key={item}
                                                className="px-2 py-0.5 rounded-md bg-orbit-card border border-orbit-border text-xs font-mono text-orbit-ink-soft">
                                                {item}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>
                </div>

                {/* Bottom Bento: Current Snapshot (Occupation, Beatmaps, Projects) */}
                <div>
                    <div className="flex items-center justify-between mb-2.5">
                        <h2 className="text-xs font-mono font-bold uppercase tracking-[0.18em] text-orbit-muted">
                            CURRENT SNAPSHOT // TELEMETRY
                        </h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {/* Current Occupation */}
                        <div className="p-4 rounded-lg border border-orbit-border/80 bg-orbit-card flex flex-col gap-2.5">
                            <div className="flex items-center gap-2 pb-2 border-b border-orbit-border-soft">
                                <Users className="w-4 h-4 text-orbit-teal" />
                                <span className="text-xs font-mono font-bold text-orbit-ink uppercase tracking-wider">
                                    Current Occupation
                                </span>
                            </div>
                            <div className="flex flex-col gap-2">
                                {currentOccupations.length === 0 ? (
                                    <span className="text-sm font-mono text-orbit-muted">
                                        No active roles right now.
                                    </span>
                                ) : (
                                    currentOccupations.map((record) => (
                                        <a
                                            key={record.id}
                                            href={record.link}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="group flex flex-col gap-0.5 p-2.5 rounded-md bg-orbit-surface border border-orbit-border-soft hover:border-orbit-teal transition-colors">
                                            <span className="text-sm font-semibold text-orbit-ink group-hover:text-orbit-teal transition-colors">
                                                {record.title}
                                            </span>
                                            <span className="text-xs font-mono text-orbit-muted">
                                                {record.roles.join(" · ")}
                                            </span>
                                        </a>
                                    ))
                                )}
                            </div>
                        </div>

                        {/* Recent Beatmaps */}
                        <div className="p-4 rounded-lg border border-orbit-border/80 bg-orbit-card flex flex-col gap-2.5">
                            <div className="flex items-center gap-2 pb-2 border-b border-orbit-border-soft">
                                <Music2 className="w-4 h-4 text-orbit-blue" />
                                <span className="text-xs font-mono font-bold text-orbit-ink uppercase tracking-wider">
                                    Recent Beatmaps
                                </span>
                            </div>
                            <div className="flex flex-col gap-2">
                                {!beatmapsConfigured ? (
                                    <span className="text-sm font-mono text-orbit-muted">
                                        Beatmap feed not configured.
                                    </span>
                                ) : beatmapsLoading ? (
                                    <span className="text-sm font-mono text-orbit-muted">
                                        Loading…
                                    </span>
                                ) : recentBeatmaps.length === 0 ? (
                                    <span className="text-sm font-mono text-orbit-muted">
                                        No beatmaps found.
                                    </span>
                                ) : (
                                    recentBeatmaps.map((set) => (
                                        <a
                                            key={set.link}
                                            href={set.link}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="group flex flex-col gap-0.5 p-2.5 rounded-md bg-orbit-surface border border-orbit-border-soft hover:border-orbit-blue transition-colors">
                                            <span className="text-sm font-semibold text-orbit-ink group-hover:text-orbit-blue transition-colors truncate">
                                                {set.title}
                                            </span>
                                            <span className="text-xs font-mono text-orbit-muted truncate">
                                                {set.artist}
                                            </span>
                                        </a>
                                    ))
                                )}
                            </div>
                        </div>

                        {/* Recent Projects */}
                        <div className="p-4 rounded-lg border border-orbit-border/80 bg-orbit-card flex flex-col gap-2.5">
                            <div className="flex items-center gap-2 pb-2 border-b border-orbit-border-soft">
                                <Boxes className="w-4 h-4 text-orbit-teal" />
                                <span className="text-xs font-mono font-bold text-orbit-ink uppercase tracking-wider">
                                    Recent Projects
                                </span>
                            </div>
                            <div className="flex flex-col gap-2">
                                {recentProjects.map((project) => (
                                    <Link
                                        key={project.id}
                                        to="/projects"
                                        className="group flex flex-col gap-0.5 p-2.5 rounded-md bg-orbit-surface border border-orbit-border-soft hover:border-orbit-teal transition-colors">
                                        <span className="text-sm font-semibold text-orbit-ink group-hover:text-orbit-teal transition-colors">
                                            {project.title}
                                        </span>
                                        <span className="text-xs font-mono text-orbit-muted uppercase">
                                            {project.stack.join(" · ")}
                                        </span>
                                    </Link>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </OrbitPageShell>
    );
};
