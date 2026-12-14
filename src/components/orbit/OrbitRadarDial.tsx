import React from "react";
import { PageItem } from "../../types";

interface OrbitRadarDialProps {
    pages: PageItem[];
    activeIndex: number;
    onSelectIndex: (index: number) => void;
    onOpenPage: (path: string) => void;
}

export const OrbitRadarDial: React.FC<OrbitRadarDialProps> = ({
    pages,
    activeIndex,
    onSelectIndex,
    onOpenPage,
}) => {
    const activePage = pages[activeIndex] || pages[0];
    const rotationDeg = activeIndex * 60;

    return (
        <section
            aria-label="Orbital Sector Dial"
            className="orbit-panel flex flex-col justify-between min-w-0 min-h-[175px] p-2.5 overflow-clip bg-orbit-surface-alt">
            {/* Mobile compact header strip */}
            <div className="flex md:hidden items-center justify-between pb-1.5 mb-2 border-b border-orbit-border text-xs font-mono uppercase tracking-[0.14em]">
                <span className="font-bold text-orbit-ink">
                    <span className="text-orbit-teal mr-1.5">06</span>
                    RADAR
                </span>
                <span className="text-[11px] text-orbit-muted">
                    TAP DIAL TO OPEN
                </span>
            </div>

            <div className="flex flex-row md:flex-col items-center md:items-stretch justify-between gap-3 flex-1 min-h-0">
                {/* Top-left mini sector legend */}
                <div className="flex items-start justify-between gap-2 z-10">
                    <div className="flex flex-col gap-1 md:gap-0.5 text-xs md:text-[11px] font-mono leading-tight">
                        {pages.map((p, idx) => {
                            const isActive = idx === activeIndex;
                            return (
                                <button
                                    key={p.id}
                                    type="button"
                                    onClick={() => onSelectIndex(idx)}
                                    className={`flex items-center gap-1.5 py-0.5 md:py-0 text-left transition-colors cursor-pointer ${
                                        isActive
                                            ? "text-orbit-ink font-bold"
                                            : "text-orbit-muted hover:text-orbit-teal"
                                    }`}>
                                    <span
                                        className={`inline-block w-1.5 h-1.5 ${
                                            isActive
                                                ? "bg-orbit-teal"
                                                : "bg-orbit-border-strong"
                                        }`}
                                    />
                                    <span>
                                        0{idx + 1}-{p.title.slice(0, 4)}
                                    </span>
                                </button>
                            );
                        })}
                    </div>

                    <span className="hidden md:inline text-[11px] font-mono font-semibold uppercase tracking-[0.14em] text-orbit-muted">
                        06 RADAR
                    </span>
                </div>

                {/* Circular Quadrant Radar SVG */}
                <div className="relative flex-1 flex items-center justify-center min-h-[136px] md:min-h-[126px] md:-mt-4">
                    <button
                        type="button"
                        onClick={() => onOpenPage(activePage.path)}
                        title={`Open ${activePage.title}`}
                        className="relative w-[132px] h-[132px] sm:w-[144px] sm:h-[144px] flex items-center justify-center group cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-orbit-teal rounded-full">
                    <svg
                        viewBox="0 0 160 160"
                        className="w-full h-full overflow-visible block"
                        aria-hidden="true">
                        {/* Rotating Quadrant Shading */}
                        <g
                            style={{
                                transformOrigin: "80px 80px",
                                transform: `rotate(${rotationDeg}deg)`,
                                transition:
                                    "transform 450ms cubic-bezier(0.22, 1, 0.36, 1)",
                            }}>
                            {/* Top-left quadrant */}
                            <path
                                d="M80,80 L80,14 A66,66 0 0,0 14,80 Z"
                                fill="var(--orbit-blue)"
                                fillOpacity="0.32"
                            />
                            {/* Bottom-right quadrant */}
                            <path
                                d="M80,80 L146,80 A66,66 0 0,1 80,146 Z"
                                fill="var(--orbit-teal)"
                                fillOpacity="0.22"
                            />
                            {/* Signal blips inside bottom-right quadrant */}
                            <circle
                                cx="108"
                                cy="112"
                                r="4.5"
                                fill="var(--orbit-ink)"
                                fillOpacity="0.55"
                            />
                            <circle
                                cx="116"
                                cy="105"
                                r="2.8"
                                fill="var(--orbit-teal)"
                                fillOpacity="0.9"
                            />
                        </g>

                        {/* Concentric Rings */}
                        <circle
                            cx="80"
                            cy="80"
                            r="66"
                            fill="none"
                            stroke="var(--orbit-border-strong)"
                            strokeWidth="1"
                        />
                        <circle
                            cx="80"
                            cy="80"
                            r="48"
                            fill="none"
                            stroke="var(--orbit-border-strong)"
                            strokeOpacity="0.7"
                            strokeWidth="0.75"
                            strokeDasharray="2 2"
                        />
                        <circle
                            cx="80"
                            cy="80"
                            r="30"
                            fill="var(--orbit-surface)"
                            stroke="var(--orbit-border-strong)"
                            strokeWidth="0.9"
                        />

                        {/* Cardinal Crosshairs */}
                        <line
                            x1="80"
                            y1="6"
                            x2="80"
                            y2="154"
                            stroke="var(--orbit-border-strong)"
                            strokeOpacity="0.8"
                            strokeWidth="0.75"
                        />
                        <line
                            x1="6"
                            y1="80"
                            x2="154"
                            y2="80"
                            stroke="var(--orbit-border-strong)"
                            strokeOpacity="0.8"
                            strokeWidth="0.75"
                        />

                        {/* Cardinal Numbers (1, 2, 3, 4) */}
                        <text
                            x="80"
                            y="4"
                            textAnchor="middle"
                            fill="var(--orbit-muted)"
                            fontSize="10"
                            fontFamily="monospace">
                            1
                        </text>
                        <text
                            x="157"
                            y="83"
                            textAnchor="start"
                            fill="var(--orbit-muted)"
                            fontSize="10"
                            fontFamily="monospace">
                            2
                        </text>
                        <text
                            x="80"
                            y="163"
                            textAnchor="middle"
                            fill="var(--orbit-muted)"
                            fontSize="10"
                            fontFamily="monospace">
                            3
                        </text>
                        <text
                            x="3"
                            y="83"
                            textAnchor="end"
                            fill="var(--orbit-muted)"
                            fontSize="10"
                            fontFamily="monospace">
                            4
                        </text>
                    </svg>

                    {/* Center Readout */}
                    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                        <span className="text-[10px] font-mono tracking-[0.18em] text-orbit-muted uppercase">
                            SEC
                        </span>
                        <span className="text-xl font-mono font-bold text-orbit-ink leading-none group-hover:text-orbit-teal transition-colors">
                            {activeIndex + 1}
                        </span>
                        <span className="text-[10px] font-mono text-orbit-muted mt-0.5">
                            4 / 4
                        </span>
                    </div>
                </button>
            </div>
            </div>
        </section>
    );
};
