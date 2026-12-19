import React, { useEffect, useRef, useState } from "react";
import { Github, Gamepad2, Youtube, Twitter, Radio } from "lucide-react";
import { PROFILE_DATA } from "../../data/profileData";
import { STAFFING_RECORDS } from "../../data/staffingData";
import { bgmPlayer } from "../../lib/bgmPlayer";

interface OrbitWaveformPanelProps {
    isPlaying: boolean;
}

interface CanvasPalette {
    teal: string;
    tealSoft: string;
    blue: string;
    muted: string;
    border: string;
    isDark: boolean;
}

function withAlpha(color: string, alpha: number): string {
    const trimmed = color.trim();
    const hexMatch = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(trimmed);
    if (hexMatch) {
        const hex = hexMatch[1];
        const full =
            hex.length === 3
                ? hex
                      .split("")
                      .map((c) => c + c)
                      .join("")
                : hex;
        const r = parseInt(full.slice(0, 2), 16);
        const g = parseInt(full.slice(2, 4), 16);
        const b = parseInt(full.slice(4, 6), 16);
        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }
    const rgbMatch = /^rgba?\(([^)]+)\)$/i.exec(trimmed);
    if (rgbMatch) {
        const parts = rgbMatch[1]
            .split(/[\s,/]+/)
            .filter(Boolean)
            .slice(0, 3);
        if (parts.length === 3) {
            return `rgba(${parts[0]}, ${parts[1]}, ${parts[2]}, ${alpha})`;
        }
    }
    return trimmed;
}

function readCanvasPalette(): CanvasPalette {
    if (typeof window === "undefined") {
        return {
            teal: "#1d8f9e",
            tealSoft: "#4eb9c5",
            blue: "#4a76b0",
            muted: "#5a6a82",
            border: "#c5d0df",
            isDark: false,
        };
    }
    const root = document.documentElement;
    const style = getComputedStyle(root);
    const getVar = (name: string, fallback: string) =>
        style.getPropertyValue(name).trim() || fallback;

    return {
        teal: getVar("--orbit-teal", "#1d8f9e"),
        tealSoft: getVar("--orbit-teal-soft", "#4eb9c5"),
        blue: getVar("--orbit-blue", "#4a76b0"),
        muted: getVar("--orbit-muted", "#5a6a82"),
        border: getVar("--orbit-border", "#c5d0df"),
        isDark: root.getAttribute("data-theme") === "dark",
    };
}

const SPECTRUM_BARS = 36;

export const OrbitWaveformPanel: React.FC<OrbitWaveformPanelProps> = ({
    isPlaying,
}) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [isMuted, setIsMuted] = useState<boolean>(
        () => bgmPlayer.getSnapshot().isMuted,
    );

    useEffect(() => {
        return bgmPlayer.subscribe((snap) => {
            setIsMuted(snap.isMuted);
        });
    }, []);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const prefersReduced =
            typeof window !== "undefined" &&
            window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        const freqBinCount = bgmPlayer.getFrequencyBinCount();
        const freqBins = new Uint8Array(new ArrayBuffer(freqBinCount));

        // Precompute logarithmic frequency bin ranges (approx 38 Hz -> 15 kHz)
        const buildBandRanges = (sampleRate: number) => {
            const nyquist = sampleRate / 2;
            const minFreq = 38;
            const maxFreq = Math.min(15000, nyquist * 0.92);
            const ranges: Array<[number, number]> = [];
            for (let i = 0; i < SPECTRUM_BARS; i++) {
                const f0 =
                    minFreq * Math.pow(maxFreq / minFreq, i / SPECTRUM_BARS);
                const f1 =
                    minFreq *
                    Math.pow(maxFreq / minFreq, (i + 1) / SPECTRUM_BARS);
                const b0 = Math.max(
                    1,
                    Math.min(
                        freqBinCount - 1,
                        Math.floor((f0 / nyquist) * freqBinCount),
                    ),
                );
                const b1 = Math.max(
                    b0 + 1,
                    Math.min(
                        freqBinCount,
                        Math.ceil((f1 / nyquist) * freqBinCount),
                    ),
                );
                ranges.push([b0, b1]);
            }
            return ranges;
        };

        let sampleRate = bgmPlayer.getSampleRate();
        let bandRanges = buildBandRanges(sampleRate);

        const smoothedBars = new Float32Array(SPECTRUM_BARS);
        const peakBars = new Float32Array(SPECTRUM_BARS);
        let palette = readCanvasPalette();
        let rafId = 0;
        let reducedTimer: number | null = null;

        const drawRestingBars = (w: number, h: number) => {
            const gap = 2;
            const barW = Math.max(
                2,
                (w - gap * (SPECTRUM_BARS - 1)) / SPECTRUM_BARS,
            );
            const baseY = h - 2;
            const restH = 3;

            // Subtle baseline
            ctx.fillStyle = withAlpha(
                palette.border,
                palette.isDark ? 0.45 : 0.65,
            );
            ctx.fillRect(0, baseY, w, 1);

            for (let i = 0; i < SPECTRUM_BARS; i++) {
                const x = i * (barW + gap);
                ctx.fillStyle = withAlpha(
                    i % 2 === 0 ? palette.blue : palette.teal,
                    palette.isDark ? 0.3 : 0.24,
                );
                ctx.beginPath();
                if (ctx.roundRect) {
                    ctx.roundRect(x, baseY - restH - 1, barW, restH, 2);
                } else {
                    ctx.rect(x, baseY - restH - 1, barW, restH);
                }
                ctx.fill();
            }
        };

        const drawFrame = () => {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            const rect = canvas.getBoundingClientRect();
            const w = Math.max(1, Math.floor(rect.width));
            const h = Math.max(1, Math.floor(rect.height));

            if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
                canvas.width = w * dpr;
                canvas.height = h * dpr;
            }

            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            ctx.clearRect(0, 0, w, h);

            const currentRate = bgmPlayer.getSampleRate();
            if (currentRate !== sampleRate) {
                sampleRate = currentRate;
                bandRanges = buildBandRanges(sampleRate);
            }

            if (!isPlaying || isMuted) {
                drawRestingBars(w, h);
                return;
            }

            const hasFreq = bgmPlayer.getFrequencyData(freqBins);
            if (!hasFreq) {
                drawRestingBars(w, h);
                if (!prefersReduced) {
                    rafId = requestAnimationFrame(drawFrame);
                }
                return;
            }

            const gap = 2;
            const barW = Math.max(
                2,
                (w - gap * (SPECTRUM_BARS - 1)) / SPECTRUM_BARS,
            );
            const topPad = 4;
            const bottomPad = 2;
            const baseY = h - bottomPad;
            const maxBarH = Math.max(8, h - topPad - bottomPad);

            // Subtle floor baseline
            ctx.fillStyle = withAlpha(
                palette.border,
                palette.isDark ? 0.45 : 0.6,
            );
            ctx.fillRect(0, baseY, w, 1);

            // Shared vertical gradient for crisp full-height frequency bars
            const barGrad = ctx.createLinearGradient(0, topPad, 0, baseY);
            barGrad.addColorStop(
                0,
                withAlpha(palette.teal, palette.isDark ? 0.92 : 0.86),
            );
            barGrad.addColorStop(
                0.55,
                withAlpha(palette.teal, palette.isDark ? 0.58 : 0.52),
            );
            barGrad.addColorStop(
                1,
                withAlpha(palette.blue, palette.isDark ? 0.34 : 0.28),
            );

            for (let i = 0; i < SPECTRUM_BARS; i++) {
                const [b0, b1] = bandRanges[i];
                let sum = 0;
                let maxBin = 0;
                for (let b = b0; b < b1; b++) {
                    const val = freqBins[b];
                    sum += val;
                    if (val > maxBin) maxBin = val;
                }
                // Blend average + peak so kick/snare transients pop cleanly
                const avg = sum / Math.max(1, b1 - b0);
                const rawNorm = (avg * 0.42 + maxBin * 0.58) / 255;
                const shaped = Math.pow(rawNorm, 1.08);

                if (prefersReduced) {
                    smoothedBars[i] = shaped;
                    peakBars[i] = shaped;
                } else {
                    const prev = smoothedBars[i];
                    smoothedBars[i] =
                        shaped > prev
                            ? prev + (shaped - prev) * 0.68
                            : prev + (shaped - prev) * 0.22;

                    if (smoothedBars[i] >= peakBars[i]) {
                        peakBars[i] = smoothedBars[i];
                    } else {
                        peakBars[i] = Math.max(0, peakBars[i] - 0.014);
                    }
                }

                const barH = Math.max(3, smoothedBars[i] * maxBarH);
                const x = i * (barW + gap);
                const y = baseY - barH;
                const radius = Math.min(barW / 2, 4);

                ctx.fillStyle = barGrad;
                ctx.beginPath();
                if (ctx.roundRect) {
                    ctx.roundRect(x, y, barW, barH, [radius, radius, 1, 1]);
                } else {
                    ctx.rect(x, y, barW, barH);
                }
                ctx.fill();

                // Soft pill peak-hold cap
                if (peakBars[i] > 0.025) {
                    const peakY = Math.max(
                        topPad,
                        baseY - peakBars[i] * maxBarH - 3,
                    );
                    ctx.fillStyle = withAlpha(
                        palette.teal,
                        palette.isDark ? 0.92 : 0.82,
                    );
                    ctx.beginPath();
                    if (ctx.roundRect) {
                        ctx.roundRect(x, peakY, barW, 2.5, 2);
                    } else {
                        ctx.rect(x, peakY, barW, 2.5);
                    }
                    ctx.fill();
                }
            }

            if (!prefersReduced) {
                rafId = requestAnimationFrame(drawFrame);
            }
        };

        // Re-read CSS variables and redraw immediately when theme toggles
        const themeObserver = new MutationObserver(() => {
            palette = readCanvasPalette();
            if (!isPlaying || isMuted || prefersReduced) {
                drawFrame();
            }
        });
        themeObserver.observe(document.documentElement, {
            attributes: true,
            attributeFilter: ["data-theme", "class"],
        });

        // Redraw cleanly on container resize even when paused
        const resizeObserver =
            typeof ResizeObserver !== "undefined"
                ? new ResizeObserver(() => {
                      if (!isPlaying || isMuted || prefersReduced) {
                          drawFrame();
                      }
                  })
                : null;
        if (resizeObserver && canvas.parentElement) {
            resizeObserver.observe(canvas.parentElement);
        }

        drawFrame();

        if (isPlaying && !isMuted && prefersReduced) {
            reducedTimer = window.setInterval(() => {
                drawFrame();
            }, 350);
        }

        return () => {
            cancelAnimationFrame(rafId);
            if (reducedTimer !== null) {
                window.clearInterval(reducedTimer);
            }
            themeObserver.disconnect();
            resizeObserver?.disconnect();
        };
    }, [isPlaying, isMuted]);

    const activeRoles = STAFFING_RECORDS.filter((r) =>
        r.date.toLowerCase().includes("present"),
    );

    const socials = [
        {
            label: "GH",
            href: PROFILE_DATA.socials.github,
            icon: <Github className="w-3.5 h-3.5" />,
            name: "GitHub",
        },
        {
            label: "ITCH",
            href: PROFILE_DATA.socials.itchio,
            icon: <Gamepad2 className="w-3.5 h-3.5" />,
            name: "Itch.io",
        },
        {
            label: "YT",
            href: PROFILE_DATA.socials.youtube,
            icon: <Youtube className="w-3.5 h-3.5" />,
            name: "YouTube",
        },
        {
            label: "X",
            href: PROFILE_DATA.socials.x,
            icon: <Twitter className="w-3.5 h-3.5" />,
            name: "X",
        },
    ];

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-3.5 min-w-0 lg:min-h-0">
            {/* 02 VISUAL: Live Audio Frequency Spectrum */}
            <section
                aria-label="Audio Frequency Spectrum"
                className="orbit-soft-panel flex flex-col min-w-0 min-h-[140px] overflow-hidden">
                <div className="shrink-0 flex items-center justify-between px-4 py-2.5 border-b border-[var(--orbit-border-soft,#d5dfec)] text-xs">
                    <span className="inline-flex items-center gap-2 text-[var(--orbit-ink,#1b2433)] font-semibold">
                        <span className="w-1.5 h-1.5 rounded-full bg-[var(--orbit-teal,#1d8f9e)]" />
                        <span>Audio</span>
                    </span>
                    <span className="text-[11px] font-mono text-[var(--orbit-muted,#5a6a82)] truncate ml-2">
                        blooming with you.flac
                    </span>
                </div>

                <div className="relative h-[112px] sm:h-auto sm:flex-1 sm:min-h-[96px] px-3.5 py-2.5 bg-[var(--orbit-surface-alt,#edf2f8)]/60">
                    <canvas
                        ref={canvasRef}
                        className="block w-full h-full min-h-[96px]"
                        aria-hidden="true"
                    />
                </div>
            </section>

            {/* 03 PROFILE CARD */}
            <section
                aria-label="Spectrogram Profile"
                className="orbit-soft-panel flex flex-col justify-between min-w-0 min-h-[140px] overflow-hidden"
                style={{
                    background:
                        "linear-gradient(145deg, color-mix(in srgb, var(--orbit-teal, #1d8f9e) 11%, var(--orbit-surface, #f4f7fb)) 0%, color-mix(in srgb, var(--orbit-blue, #4a76b0) 14%, var(--orbit-surface-alt, #edf2f8)) 55%, var(--orbit-surface, #f4f7fb) 100%)",
                }}>
                <div className="relative z-10 flex items-center justify-between px-4 py-2.5 border-b border-[var(--orbit-border-soft,#d5dfec)]/80 text-xs text-[var(--orbit-ink,#1b2433)]">
                    <span className="font-semibold">Profile</span>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-[var(--orbit-teal-tint,#e6f5f7)] text-[var(--orbit-teal-deep,#125d67)] text-[11px] font-medium">
                        <Radio className="w-3 h-3" />
                        Online
                    </span>
                </div>

                <div className="relative z-10 flex-1 flex flex-col justify-between px-4 py-3 gap-2.5">
                    <div>
                        <p className="text-sm font-semibold text-[var(--orbit-ink,#1b2433)] leading-snug">
                            Game &amp; Web Dev · osu!mania 4K Mapper
                        </p>
                        <p className="text-xs text-[var(--orbit-muted,#5a6a82)] mt-1 leading-relaxed line-clamp-2">
                            {activeRoles.length > 0
                                ? `Currently: ${activeRoles.map((r) => r.title).join(", ")}`
                                : PROFILE_DATA.location}
                        </p>
                    </div>

                    {/* Quick Social Chips */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-[var(--orbit-border-soft,#d5dfec)]/80">
                        <div className="flex flex-wrap items-center gap-1.5">
                            {socials.map((s) => (
                                <a
                                    key={s.label}
                                    href={s.href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label={s.name}
                                    title={s.name}
                                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[var(--orbit-card,#ffffff)]/90 hover:bg-[var(--orbit-active-bg,#1b2433)] hover:text-[var(--orbit-active-fg,#ffffff)] text-[var(--orbit-ink,#1b2433)] border border-[var(--orbit-border,#c5d0df)]/80 text-[11px] font-medium transition-all duration-200 hover:-translate-y-px">
                                    {s.icon}
                                    <span>{s.name}</span>
                                </a>
                            ))}
                        </div>
                        <span className="hidden sm:inline text-[11px] font-mono text-[var(--orbit-muted,#5a6a82)]">
                            UTC+7
                        </span>
                    </div>
                </div>
            </section>
        </div>
    );
};
