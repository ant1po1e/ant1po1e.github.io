import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
    Link,
    useLocation,
    useNavigate,
    useOutlet,
    useSearchParams,
} from "react-router-dom";
import { Menu, Moon, Pause, Play, Sun, Volume2, VolumeX, X } from "lucide-react";
import { NAV_PAGES } from "../data/pagesData";
import { OrbitHeroFrame } from "../components/orbit/OrbitHeroFrame";
import {
    OrbitEmbedContext,
    type OrbitLayoutOutletContext,
} from "../components/orbit/orbitLayoutContext";
import { useIsMobile } from "../hooks/useIsMobile";
import { useSwap } from "../hooks/useSwap";
import { EASE, withMotion } from "../lib/motionUtils";
import { bgmPlayer, BgmSnapshot, formatAudioTime } from "../lib/bgmPlayer";
import { useTheme } from "../lib/theme";

export const OrbitExperimentPage: React.FC = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [searchParams] = useSearchParams();
    const initialSlug = searchParams.get("p") || undefined;
    const isMobile = useIsMobile();

    const [previewIndex, setPreviewIndex] = useState<number>(() => {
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

    const normalizedPath = location.pathname.replace(/\/$/, "") || "/";
    const routeIndex = NAV_PAGES.findIndex((p) => p.path === normalizedPath);
    const isHome = routeIndex === -1;
    const activeIndex = isHome ? previewIndex : routeIndex;
    const activePage = NAV_PAGES[activeIndex] || NAV_PAGES[0];

    useEffect(() => {
        if (routeIndex >= 0) {
            setPreviewIndex(routeIndex);
        }
    }, [routeIndex]);

    const selectIndex = useCallback(
        (idx: number) => {
            if (isHome) {
                setPreviewIndex(idx);
            } else {
                const target = NAV_PAGES[idx];
                if (target) {
                    navigate(target.path);
                }
            }
        },
        [isHome, navigate],
    );

    useEffect(() => {
        return bgmPlayer.subscribe(setAudioState);
    }, []);

    useEffect(() => {
        if (isHome) {
            document.title = `${activePage.title} — ant1po1e`;
        }
    }, [isHome, activePage]);

    // Keyboard shortcuts: Space toggles audio everywhere; Left/Right/Enter switch/open sector on Home
    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            const target = e.target as HTMLElement | null;
            if (
                target &&
                (["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName) ||
                    target.isContentEditable)
            ) {
                return;
            }
            if (e.key === " ") {
                e.preventDefault();
                void bgmPlayer.toggle();
                return;
            }
            if (!isHome) return;
            if (e.key === "ArrowRight") {
                e.preventDefault();
                setPreviewIndex((prev) => (prev + 1) % NAV_PAGES.length);
            } else if (e.key === "ArrowLeft") {
                e.preventDefault();
                setPreviewIndex(
                    (prev) => (prev - 1 + NAV_PAGES.length) % NAV_PAGES.length,
                );
            } else if (e.key === "Enter") {
                e.preventDefault();
                navigate(activePage.path);
            }
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [isHome, activePage.path, navigate]);

    const progressPct =
        audioState.duration > 0
            ? (audioState.currentTime / audioState.duration) * 100
            : 18;

    const outletContext = useMemo<OrbitLayoutOutletContext>(
        () => ({
            activeIndex,
            selectIndex,
            openPage: (path: string) => navigate(path),
            audioState,
            progressPct,
        }),
        [activeIndex, selectIndex, navigate, audioState, progressPct],
    );

    const outlet = useOutlet(outletContext);
    const swapRef = useRef<HTMLDivElement>(null);
    const shownOutlet = useSwap(outlet, normalizedPath, swapRef, {
        exit: withMotion(isMobile, {
            opacity: 0,
            y: 8,
            duration: 0.2,
            ease: EASE.soft,
        }),
        enterFrom: { opacity: 0, y: 8 },
        enterTo: withMotion(isMobile, {
            opacity: 1,
            y: 0,
            duration: 0.28,
            ease: EASE.soft,
        }),
    });

    return (
        <div
            className={`orbit-theme orbit-home-canvas relative w-full h-dvh flex flex-col overflow-y-auto lg:overflow-hidden overscroll-contain orbit-scrollbar ${
                !audioState.isPlaying ? "orbit-paused" : ""
            }`}>
            {/* Floating Soft Header Bar */}
            <div className="sticky top-0 lg:static z-40 shrink-0 px-2.5 sm:px-4 pt-2.5 sm:pt-3 pb-1">
                <header className="orbit-soft-header flex items-center justify-between gap-2 sm:gap-3 px-3.5 sm:px-4 py-2">
                    <Link
                        to="/"
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex items-center gap-2.5 min-w-0 hover:opacity-85 transition-opacity">
                        <span className="inline-block w-2.5 h-2.5 rounded-full bg-orbit-teal shrink-0 orbit-pulse" />
                        <span className="font-display font-bold text-base sm:text-lg tracking-[0.16em] text-orbit-ink uppercase truncate">
                            antipole
                        </span>
                    </Link>

                    {/* Horizontal Sector Nav */}
                    <nav
                        aria-label="Main Portfolio Navigation"
                        className="hidden xl:flex items-center gap-1 p-1 rounded-lg bg-orbit-surface-alt border border-orbit-border-soft">
                        <button
                            type="button"
                            onClick={() => navigate("/")}
                            className={`px-3 py-1 rounded-md text-xs font-medium capitalize transition-all duration-200 cursor-pointer ${
                                isHome
                                    ? "bg-orbit-active-bg text-orbit-active-fg shadow-xs"
                                    : "bg-transparent text-orbit-muted hover:text-orbit-ink hover:bg-orbit-card/70"
                            }`}>
                            home
                        </button>
                        {NAV_PAGES.map((page, idx) => {
                            const isActive = routeIndex === idx;
                            return (
                                <button
                                    key={page.id}
                                    type="button"
                                    onClick={() => navigate(page.path)}
                                    onMouseEnter={() => {
                                        if (isHome) setPreviewIndex(idx);
                                    }}
                                    className={`px-3 py-1 rounded-md text-xs font-medium capitalize transition-all duration-200 cursor-pointer ${
                                        isActive
                                            ? "bg-orbit-active-bg text-orbit-active-fg shadow-xs"
                                            : "bg-transparent text-orbit-muted hover:text-orbit-ink hover:bg-orbit-card/70"
                                    }`}>
                                    {page.title.toLowerCase()}
                                </button>
                            );
                        })}
                    </nav>

                    {/* Right Controls: BGM + Mute + Theme + Time + Mobile Menu */}
                    <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                        <button
                            type="button"
                            onClick={() => void bgmPlayer.toggle()}
                            aria-label={
                                audioState.isPlaying ? "Pause BGM" : "Play BGM"
                            }
                            className={`h-8 inline-flex items-center gap-1.5 px-3 sm:px-3.5 rounded-md border text-xs font-medium transition-all duration-200 cursor-pointer ${
                                audioState.isPlaying
                                    ? "border-orbit-teal/50 bg-orbit-teal-tint text-orbit-teal-deep"
                                    : "border-orbit-border bg-orbit-card hover:border-orbit-teal/60 text-orbit-ink"
                            }`}>
                            {audioState.isPlaying ? (
                                <>
                                    <Pause className="w-3.5 h-3.5 text-orbit-teal" />
                                    <span className="sm:hidden">Pause</span>
                                    <span className="hidden sm:inline">
                                        Pause BGM
                                    </span>
                                </>
                            ) : (
                                <>
                                    <Play className="w-3.5 h-3.5 text-orbit-teal" />
                                    <span className="sm:hidden">BGM</span>
                                    <span className="hidden sm:inline">
                                        Play BGM
                                    </span>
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

                        <div className="hidden md:flex flex-col items-end leading-tight text-[11px] font-mono text-orbit-muted min-w-[84px] pl-1">
                            <span className="text-orbit-ink font-medium tracking-wider font-japanese">
                                アンチポール
                            </span>
                            <span className="tabular-nums opacity-85">
                                {formatAudioTime(audioState.currentTime)} /{" "}
                                {formatAudioTime(audioState.duration)}
                            </span>
                        </div>

                        <button
                            type="button"
                            onClick={() => setMobileMenuOpen((v) => !v)}
                            aria-label="Toggle navigation menu"
                            aria-expanded={mobileMenuOpen}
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

            {/* Mobile / Tablet Quick Navigation Drawer */}
            {mobileMenuOpen && (
                <div className="xl:hidden shrink-0 z-20 px-2.5 sm:px-4 pt-1">
                    <nav
                        aria-label="Mobile Navigation"
                        className="orbit-soft-header grid grid-cols-2 sm:flex sm:flex-wrap gap-1.5 p-2.5">
                        <button
                            type="button"
                            onClick={() => {
                                setMobileMenuOpen(false);
                                navigate("/");
                            }}
                            className={`px-3.5 py-2 sm:py-1.5 rounded-md text-xs font-medium capitalize border text-left sm:text-center transition-all duration-200 cursor-pointer ${
                                isHome
                                    ? "bg-orbit-active-bg text-orbit-active-fg border-orbit-active-bg"
                                    : "bg-orbit-surface-alt text-orbit-muted border-transparent hover:text-orbit-ink"
                            }`}>
                            home
                        </button>
                        {NAV_PAGES.map((page, idx) => {
                            const isActive = routeIndex === idx;
                            return (
                                <button
                                    key={page.id}
                                    type="button"
                                    onClick={() => {
                                        setMobileMenuOpen(false);
                                        navigate(page.path);
                                    }}
                                    className={`px-3.5 py-2 sm:py-1.5 rounded-md text-xs font-medium capitalize border text-left sm:text-center transition-all duration-200 cursor-pointer ${
                                        isActive
                                            ? "bg-orbit-active-bg text-orbit-active-fg border-orbit-active-bg"
                                            : "bg-orbit-surface-alt text-orbit-muted border-transparent hover:text-orbit-ink"
                                    }`}>
                                    {page.title.toLowerCase()}
                                </button>
                            );
                        })}
                    </nav>
                </div>
            )}

            {/* Relaxed Bento Dashboard Main Area */}
            <main className="shrink-0 lg:shrink lg:flex-1 lg:min-h-0 w-full p-2.5 sm:p-4 pt-2 sm:pt-2.5 grid grid-cols-1 lg:grid-cols-[minmax(300px,0.92fr)_minmax(0,2fr)] lg:grid-rows-[minmax(0,1fr)] gap-3 sm:gap-3.5">
                {/* Left Column: 01 Tall Anime Visual Hero Frame */}
                <div className={isHome ? "contents" : "hidden lg:contents"}>
                    <OrbitHeroFrame
                        pages={NAV_PAGES}
                        activeIndex={activeIndex}
                        onSelectIndex={selectIndex}
                        onOpenPage={(path) => navigate(path)}
                        isPageOpen={!isHome}
                        onGoHome={() => navigate("/")}
                    />
                </div>

                {/* Right Column: Swaps between Home Dashboard & Inner Pages */}
                <OrbitEmbedContext.Provider value={true}>
                    <div
                        ref={swapRef}
                        className="min-w-0 lg:min-h-0 lg:h-full flex flex-col">
                        {shownOutlet}
                    </div>
                </OrbitEmbedContext.Provider>
            </main>
        </div>
    );
};
