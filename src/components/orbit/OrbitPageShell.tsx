import React, { useContext, useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import {
    ArrowLeft,
    ArrowRight,
    Menu,
    Moon,
    Pause,
    Play,
    Sun,
    Volume2,
    VolumeX,
    X,
} from "lucide-react";
import { bgmPlayer, BgmSnapshot, formatAudioTime } from "../../lib/bgmPlayer";
import { useTheme } from "../../lib/theme";
import { OrbitEmbedContext } from "./orbitLayoutContext";

const NAV_ITEMS = [
    { label: "HOME", path: "/" },
    { label: "ABOUT", path: "/about" },
    { label: "PROJECTS", path: "/projects" },
    { label: "BEATMAPS", path: "/beatmaps" },
    { label: "STAFFING", path: "/staffing" },
    { label: "TOOLS", path: "/tools" },
    { label: "CONTACT", path: "/contact" },
];

interface OrbitPageShellProps {
    sectorCode: string; // e.g. "01"
    title: string; // e.g. "ABOUT"
    backSlug?: string; // e.g. "about" -> /?p=about
    toolbar?: React.ReactNode;
    footerLeft: string;
    nextLink?: { label: string; to: string };
    /** If true, inner body does not scroll (e.g. fixed-height carousel) */
    noBodyScroll?: boolean;
    children: React.ReactNode;
}

export const OrbitPageShell: React.FC<OrbitPageShellProps> = ({
    sectorCode,
    title,
    backSlug,
    toolbar,
    footerLeft,
    nextLink,
    noBodyScroll = false,
    children,
}) => {
    const embedded = useContext(OrbitEmbedContext);
    const [audioState, setAudioState] = useState<BgmSnapshot>(() =>
        bgmPlayer.getSnapshot(),
    );
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const { isDark, toggleTheme } = useTheme();

    useEffect(() => {
        if (embedded) return;
        return bgmPlayer.subscribe(setAudioState);
    }, [embedded]);

    if (embedded) {
        return (
            <section className="orbit-soft-panel flex flex-col min-w-0 lg:h-full lg:min-h-0 overflow-hidden">
                {/* Module Sub-Header Strip */}
                <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 px-4 sm:px-6 py-3 border-b border-orbit-border-soft bg-orbit-surface-alt/70">
                    <div className="flex items-center gap-2.5 min-w-0">
                        <span className="px-2 py-0.5 rounded-md bg-orbit-teal-tint-strong border border-orbit-teal/35 text-orbit-teal-deep text-xs font-mono font-semibold shrink-0">
                            {sectorCode}
                        </span>
                        <h1 className="text-sm sm:text-base font-display font-bold uppercase tracking-[0.12em] sm:tracking-[0.16em] text-orbit-ink truncate">
                            {title}
                        </h1>
                    </div>

                    {toolbar && (
                        <div className="flex flex-wrap items-center gap-1.5 max-w-full">
                            {toolbar}
                        </div>
                    )}
                </div>

                {/* Inner Page Content */}
                <div
                    className={`${
                        noBodyScroll
                            ? "lg:flex-1 lg:min-h-0 lg:overflow-hidden lg:flex lg:flex-col"
                            : "lg:flex-1 lg:min-h-0 lg:overflow-y-auto orbit-scrollbar overscroll-contain [scrollbar-gutter:stable]"
                    } p-4 sm:p-5`}>
                    {children}
                </div>

                {/* Bottom Status Strip */}
                <footer className="shrink-0 flex items-center justify-between gap-3 px-4 sm:px-6 py-2.5 border-t border-orbit-border-soft bg-orbit-surface-alt/70 text-[11px] sm:text-xs font-mono text-orbit-muted">
                    <span className="truncate">{footerLeft}</span>
                    {nextLink && (
                        <Link
                            to={nextLink.to}
                            className="shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-orbit-ink hover:bg-orbit-teal-tint hover:text-orbit-teal-deep font-sans text-xs font-semibold capitalize transition-colors">
                            <span>{nextLink.label.toLowerCase()}</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                    )}
                </footer>
            </section>
        );
    }

    return (
        <div
            className={`orbit-theme orbit-home-canvas relative w-full h-dvh flex flex-col overflow-hidden ${
                !audioState.isPlaying ? "orbit-paused" : ""
            }`}>
            {/* Top Unified Soft Header */}
            <div className="shrink-0 z-30 px-2.5 sm:px-4 pt-2.5 sm:pt-3 pb-1">
                <header className="orbit-soft-header flex items-center justify-between gap-2 sm:gap-3 px-3.5 sm:px-4 py-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                        <Link
                            to={backSlug ? `/?p=${backSlug}` : "/"}
                            aria-label="Back to ORBIT Home"
                            className="inline-flex items-center gap-1.5 text-orbit-ink hover:text-orbit-teal transition-colors shrink-0">
                            <ArrowLeft className="w-4 h-4" />
                            <span className="font-display font-bold text-base sm:text-lg tracking-[0.16em] uppercase">
                                antipole
                            </span>
                        </Link>
                        <span className="hidden sm:inline text-orbit-border">/</span>
                        <span className="hidden sm:inline text-xs font-medium tracking-wide text-orbit-muted capitalize truncate">
                            <span className="text-orbit-teal font-mono font-semibold mr-1.5">
                                {sectorCode}
                            </span>
                            {title.toLowerCase()}
                        </span>
                    </div>

                    {/* Desktop Horizontal Nav */}
                    <nav
                        aria-label="Main Portfolio Navigation"
                        className="hidden xl:flex items-center gap-1 p-1 rounded-lg bg-orbit-surface-alt border border-orbit-border-soft">
                        {NAV_ITEMS.map((item) => (
                            <NavLink
                                key={item.path}
                                to={item.path}
                                end={item.path === "/"}
                                className={({ isActive }) =>
                                    `px-3 py-1 rounded-md text-xs font-medium capitalize transition-all duration-200 ${
                                        isActive
                                            ? "bg-orbit-active-bg text-orbit-active-fg shadow-xs"
                                            : "bg-transparent text-orbit-muted hover:text-orbit-ink hover:bg-orbit-card/70"
                                    }`
                                }>
                                {item.label.toLowerCase()}
                            </NavLink>
                        ))}
                    </nav>

                    {/* Right Controls: BGM Play/Pause + Mute + Theme Toggle + Timer + Mobile Menu */}
                    <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                        <button
                            type="button"
                            onClick={() => void bgmPlayer.toggle()}
                            aria-label={
                                audioState.isPlaying ? "Pause BGM" : "Play BGM"
                            }
                            className={`h-8 inline-flex items-center gap-1.5 px-2.5 sm:px-3 rounded-md border text-xs font-medium transition-all duration-200 cursor-pointer ${
                                audioState.isPlaying
                                    ? "border-orbit-teal/50 bg-orbit-teal-tint text-orbit-teal-deep"
                                    : "border-orbit-border bg-orbit-card hover:border-orbit-teal/60 text-orbit-ink"
                            }`}>
                            {audioState.isPlaying ? (
                                <>
                                    <Pause className="w-3.5 h-3.5 text-orbit-teal" />
                                    <span className="hidden sm:inline">Pause</span>
                                </>
                            ) : (
                                <>
                                    <Play className="w-3.5 h-3.5 text-orbit-teal" />
                                    <span className="hidden sm:inline">BGM</span>
                                </>
                            )}
                        </button>

                        <button
                            type="button"
                            onClick={() => bgmPlayer.toggleMute()}
                            aria-label={
                                audioState.isMuted
                                    ? "Unmute audio"
                                    : "Mute audio"
                            }
                            title={audioState.isMuted ? "Unmute" : "Mute"}
                            className="w-8 h-8 rounded-md flex items-center justify-center border border-orbit-border bg-orbit-card hover:border-orbit-teal/60 text-orbit-ink transition-all duration-200 cursor-pointer">
                            {audioState.isMuted ? (
                                <VolumeX className="w-4 h-4 text-orbit-muted" />
                            ) : (
                                <Volume2 className="w-4 h-4 text-orbit-teal" />
                            )}
                        </button>

                        <button
                            type="button"
                            onClick={() => toggleTheme()}
                            aria-label={
                                isDark
                                    ? "Switch to light mode"
                                    : "Switch to dark mode"
                            }
                            title={
                                isDark
                                    ? "Switch to light mode"
                                    : "Switch to dark mode"
                            }
                            className="w-8 h-8 rounded-md flex items-center justify-center border border-orbit-border bg-orbit-card hover:border-orbit-teal/60 text-orbit-ink transition-all duration-200 cursor-pointer">
                            {isDark ? (
                                <Sun className="w-4 h-4 text-orbit-teal" />
                            ) : (
                                <Moon className="w-4 h-4 text-orbit-ink" />
                            )}
                        </button>

                        <span className="hidden md:inline text-[11px] font-mono text-orbit-muted tabular-nums min-w-[82px] text-right">
                            {formatAudioTime(audioState.currentTime)} /{" "}
                            {formatAudioTime(audioState.duration)}
                        </span>

                        <button
                            type="button"
                            onClick={() => setMobileMenuOpen((v) => !v)}
                            aria-label="Toggle navigation menu"
                            className="xl:hidden w-8 h-8 rounded-md flex items-center justify-center border border-orbit-border bg-orbit-card hover:border-orbit-teal/60 text-orbit-ink transition-all duration-200 cursor-pointer">
                            {mobileMenuOpen ? (
                                <X className="w-4 h-4" />
                            ) : (
                                <Menu className="w-4 h-4" />
                            )}
                        </button>
                    </div>
                </header>
            </div>

            {/* Mobile Nav Drawer */}
            {mobileMenuOpen && (
                <div className="xl:hidden shrink-0 z-20 px-2.5 sm:px-4 pt-1">
                    <nav
                        aria-label="Mobile Navigation"
                        className="orbit-soft-header grid grid-cols-2 sm:flex sm:flex-wrap gap-1.5 p-2.5">
                        {NAV_ITEMS.map((item) => (
                            <NavLink
                                key={item.path}
                                to={item.path}
                                end={item.path === "/"}
                                onClick={() => setMobileMenuOpen(false)}
                                className={({ isActive }) =>
                                    `px-3 py-2 sm:py-1.5 rounded-md text-xs font-medium capitalize border transition-colors ${
                                        isActive
                                            ? "bg-orbit-active-bg text-orbit-active-fg border-orbit-active-bg"
                                            : "bg-orbit-surface-alt text-orbit-muted border-transparent hover:text-orbit-ink"
                                    }`
                                }>
                                {item.label.toLowerCase()}
                            </NavLink>
                        ))}
                    </nav>
                </div>
            )}

            {/* Main Framed Container */}
            <main className="flex-1 min-h-0 w-full p-2.5 sm:p-4 pt-2 sm:pt-2.5 flex flex-col">
                <div className="orbit-soft-panel flex-1 min-h-0 w-full max-w-[1440px] mx-auto flex flex-col overflow-hidden">
                    {/* Module Sub-Header Strip */}
                    <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 px-4 sm:px-6 py-3 border-b border-orbit-border-soft bg-orbit-surface-alt/70">
                        <div className="flex items-center gap-2.5 min-w-0">
                            <span className="px-2 py-0.5 rounded-md bg-orbit-teal-tint-strong border border-orbit-teal/35 text-orbit-teal-deep text-xs font-mono font-semibold shrink-0">
                                {sectorCode}
                            </span>
                            <h1 className="text-sm sm:text-base font-display font-bold uppercase tracking-[0.12em] sm:tracking-[0.16em] text-orbit-ink truncate">
                                {title}
                            </h1>
                        </div>

                        {toolbar && (
                            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar max-w-full w-full sm:w-auto pb-0.5 sm:pb-0">
                                {toolbar}
                            </div>
                        )}
                    </div>

                    {/* Inner Page Content */}
                    <div
                        className={`flex-1 min-h-0 ${
                            noBodyScroll
                                ? "overflow-y-auto orbit-scrollbar overscroll-contain lg:overflow-hidden lg:flex lg:flex-col"
                                : "overflow-y-auto orbit-scrollbar overscroll-contain [scrollbar-gutter:stable]"
                        } p-4 sm:p-6`}>
                        {children}
                    </div>

                    {/* Bottom Status Strip */}
                    <footer className="shrink-0 flex items-center justify-between gap-3 px-4 sm:px-6 py-2.5 border-t border-orbit-border-soft bg-orbit-surface-alt/70 text-[11px] sm:text-xs font-mono text-orbit-muted">
                        <span className="truncate">{footerLeft}</span>
                        {nextLink && (
                            <Link
                                to={nextLink.to}
                                className="shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-orbit-ink hover:bg-orbit-teal-tint hover:text-orbit-teal-deep font-sans text-xs font-semibold capitalize transition-colors">
                                <span>{nextLink.label.toLowerCase()}</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                            </Link>
                        )}
                    </footer>
                </div>
            </main>
        </div>
    );
};
