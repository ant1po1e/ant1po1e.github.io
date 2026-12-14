import React, { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Menu, Moon, Pause, Play, Sun, Volume2, VolumeX, X } from "lucide-react";
import { NAV_PAGES } from "../data/pagesData";
import { OrbitHeroFrame } from "../components/orbit/OrbitHeroFrame";
import { OrbitWaveformPanel } from "../components/orbit/OrbitWaveformPanel";
import { OrbitPianoRoll } from "../components/orbit/OrbitPianoRoll";
import { OrbitDeepFieldArray } from "../components/orbit/OrbitDeepFieldArray";
import { OrbitRadarDial } from "../components/orbit/OrbitRadarDial";
import { bgmPlayer, BgmSnapshot, formatAudioTime } from "../lib/bgmPlayer";
import { useTheme } from "../lib/theme";

export const OrbitExperimentPage: React.FC = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const initialSlug = searchParams.get("p") || undefined;

    const [activeIndex, setActiveIndex] = useState<number>(() => {
        if (initialSlug) {
            const idx = NAV_PAGES.findIndex((p) => p.slug === initialSlug);
            return idx >= 0 ? idx : 0;
        }
        return 0;
    });

    const [audioState, setAudioState] = useState<BgmSnapshot>(() =>
        bgmPlayer.getSnapshot(),
    );
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const { isDark, toggleTheme } = useTheme();

    const activePage = NAV_PAGES[activeIndex] || NAV_PAGES[0];

    useEffect(() => {
        return bgmPlayer.subscribe(setAudioState);
    }, []);

    useEffect(() => {
        document.title = `${activePage.title} — ant1po1e`;
    }, [activePage]);

    // Keyboard shortcuts: Left/Right switch sector, Enter opens page, Space toggles audio
    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            if (["INPUT", "TEXTAREA"].includes((e.target as HTMLElement).tagName))
                return;
            if (e.key === "ArrowRight") {
                e.preventDefault();
                setActiveIndex((prev) => (prev + 1) % NAV_PAGES.length);
            } else if (e.key === "ArrowLeft") {
                e.preventDefault();
                setActiveIndex(
                    (prev) => (prev - 1 + NAV_PAGES.length) % NAV_PAGES.length,
                );
            } else if (e.key === "Enter") {
                e.preventDefault();
                navigate(activePage.path);
            } else if (e.key === " ") {
                e.preventDefault();
                void bgmPlayer.toggle();
            }
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [activePage.path, navigate]);

    const progressPct =
        audioState.duration > 0
            ? (audioState.currentTime / audioState.duration) * 100
            : 18;

    return (
        <div
            className={`orbit-theme relative w-full h-dvh flex flex-col overflow-y-auto lg:overflow-hidden overscroll-contain orbit-scrollbar ${
                !audioState.isPlaying ? "orbit-paused" : ""
            }`}>
            {/* Top HUD Header Bar */}
            <header className="sticky top-0 lg:static z-40 shrink-0 flex items-center justify-between gap-2 sm:gap-3 px-3 sm:px-5 py-2 border-b border-orbit-border bg-orbit-surface">
                <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                    <span className="font-display font-bold text-base sm:text-lg tracking-[0.22em] sm:tracking-[0.26em] text-orbit-ink uppercase truncate">
                        ANTIPOLE
                    </span>
                </div>

                {/* Horizontal Sector Nav (click to open page directly, hover/focus previews or click selects) */}
                <nav
                    aria-label="Main Portfolio Navigation"
                    className="hidden xl:flex items-center gap-1.5">
                    {NAV_PAGES.map((page, idx) => {
                        const isActive = idx === activeIndex;
                        return (
                            <button
                                key={page.id}
                                type="button"
                                onClick={() => navigate(page.path)}
                                onMouseEnter={() => setActiveIndex(idx)}
                                className={`px-2.5 py-1 text-xs font-mono uppercase tracking-[0.14em] border transition-colors cursor-pointer ${
                                    isActive
                                        ? "bg-orbit-active-bg text-orbit-active-fg border-orbit-active-bg font-semibold"
                                        : "bg-transparent text-orbit-muted border-transparent hover:border-orbit-border hover:text-orbit-ink"
                                }`}>
                                {page.title}
                            </button>
                        );
                    })}
                </nav>

                {/* Right Controls: Live BGM Play/Pause + Mute + Theme Toggle + Time Readout + Mobile Menu */}
                <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
                    <button
                        type="button"
                        onClick={() => void bgmPlayer.toggle()}
                        aria-label={
                            audioState.isPlaying ? "Pause BGM" : "Play BGM"
                        }
                        className={`h-8 inline-flex items-center gap-1.5 px-2.5 sm:px-3 border text-xs font-mono uppercase tracking-[0.12em] transition-colors cursor-pointer ${
                            audioState.isPlaying
                                ? "border-orbit-teal bg-orbit-teal-tint text-orbit-teal-deep"
                                : "border-orbit-border bg-orbit-card hover:border-orbit-teal text-orbit-ink"
                        }`}>
                        {audioState.isPlaying ? (
                            <>
                                <Pause className="w-3.5 h-3.5 text-orbit-teal" />
                                <span className="sm:hidden">PAUSE</span>
                                <span className="hidden sm:inline">
                                    PAUSE BGM
                                </span>
                            </>
                        ) : (
                            <>
                                <Play className="w-3.5 h-3.5 text-orbit-teal" />
                                <span className="sm:hidden">BGM</span>
                                <span className="hidden sm:inline">
                                    PLAY BGM
                                </span>
                            </>
                        )}
                    </button>

                    <button
                        type="button"
                        onClick={() => bgmPlayer.toggleMute()}
                        aria-label={
                            audioState.isMuted ? "Unmute audio" : "Mute audio"
                        }
                        title={audioState.isMuted ? "Unmute" : "Mute"}
                        className="w-8 h-8 flex items-center justify-center border border-orbit-border bg-orbit-card hover:border-orbit-teal text-orbit-ink transition-colors cursor-pointer">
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
                        className="w-8 h-8 flex items-center justify-center border border-orbit-border bg-orbit-card hover:border-orbit-teal text-orbit-ink transition-colors cursor-pointer">
                        {isDark ? (
                            <Sun className="w-4 h-4 text-orbit-teal" />
                        ) : (
                            <Moon className="w-4 h-4 text-orbit-ink" />
                        )}
                    </button>

                    <div className="hidden md:flex flex-col items-end leading-tight text-[11px] font-mono text-orbit-muted min-w-[92px]">
                        <span className="text-orbit-ink font-semibold tracking-wider">
                            アンチポール
                        </span>
                        <span className="tabular-nums">
                            {formatAudioTime(audioState.currentTime)} /{" "}
                            {formatAudioTime(audioState.duration)}
                        </span>
                    </div>

                    <button
                        type="button"
                        onClick={() => setMobileMenuOpen((v) => !v)}
                        aria-label="Toggle navigation menu"
                        aria-expanded={mobileMenuOpen}
                        className="xl:hidden w-8 h-8 flex items-center justify-center border border-orbit-border bg-orbit-card hover:border-orbit-teal text-orbit-ink transition-colors cursor-pointer">
                        {mobileMenuOpen ? (
                            <X className="w-4 h-4" />
                        ) : (
                            <Menu className="w-4 h-4" />
                        )}
                    </button>
                </div>
            </header>

            {/* Mobile / Tablet Quick Navigation Drawer */}
            {mobileMenuOpen && (
                <nav
                    aria-label="Mobile Navigation"
                    className="xl:hidden shrink-0 z-20 grid grid-cols-2 sm:flex sm:flex-wrap gap-1.5 px-3 py-2.5 border-b border-orbit-border bg-orbit-surface-alt">
                    {NAV_PAGES.map((page, idx) => {
                        const isActive = idx === activeIndex;
                        return (
                            <button
                                key={page.id}
                                type="button"
                                onClick={() => {
                                    setActiveIndex(idx);
                                    setMobileMenuOpen(false);
                                    navigate(page.path);
                                }}
                                className={`px-3 py-2 sm:py-1.5 text-xs font-mono uppercase tracking-[0.14em] border text-left sm:text-center transition-colors cursor-pointer ${
                                    isActive
                                        ? "bg-orbit-active-bg text-orbit-active-fg border-orbit-active-bg font-semibold"
                                        : "bg-orbit-surface text-orbit-muted border-orbit-border hover:text-orbit-ink"
                                }`}>
                                {page.title}
                            </button>
                        );
                    })}
                </nav>
            )}

            {/* Horizontal Bento Dashboard Main Area */}
            <main className="shrink-0 lg:shrink lg:flex-1 lg:min-h-0 w-full p-2.5 sm:p-3.5 grid grid-cols-1 lg:grid-cols-[minmax(300px,0.92fr)_minmax(0,2fr)] gap-2.5 sm:gap-3">
                {/* Left Column: 01 Tall Anime Visual Hero Frame */}
                <OrbitHeroFrame
                    pages={NAV_PAGES}
                    activeIndex={activeIndex}
                    onSelectIndex={setActiveIndex}
                    onOpenPage={(path) => navigate(path)}
                />

                {/* Right Horizontal Stack: 3 Clean Rows */}
                <div className="flex flex-col lg:grid lg:grid-rows-[minmax(0,0.85fr)_minmax(0,1.02fr)_minmax(0,1.33fr)] gap-2.5 sm:gap-3 min-w-0 lg:min-h-0">
                    {/* Row 1: 02 Visual Waveform (live audio) + 03 Spectrogram Profile */}
                    <OrbitWaveformPanel
                        isPlaying={audioState.isPlaying}
                        activeTitle={activePage.title}
                    />

                    {/* Row 2: 04 Full-width Horizontal Staffing Timeline */}
                    <OrbitPianoRoll
                        isPlaying={audioState.isPlaying}
                        progressPct={progressPct}
                        onOpenStaffing={() => navigate("/staffing")}
                    />

                    {/* Row 3: 05 Deep-Field Array + 06 Circular Orbital Dial */}
                    <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1.85fr)_minmax(210px,0.9fr)] gap-2.5 sm:gap-3 min-w-0 lg:min-h-0">
                        <OrbitDeepFieldArray
                            pages={NAV_PAGES}
                            activeIndex={activeIndex}
                            onSelectIndex={setActiveIndex}
                            onOpenPage={(path) => navigate(path)}
                            isPlaying={audioState.isPlaying}
                        />
                        <OrbitRadarDial
                            pages={NAV_PAGES}
                            activeIndex={activeIndex}
                            onSelectIndex={setActiveIndex}
                            onOpenPage={(path) => navigate(path)}
                        />
                    </div>
                </div>
            </main>
        </div>
    );
};
