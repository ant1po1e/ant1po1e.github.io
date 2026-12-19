import React, { useEffect, useState } from "react";
import { SnapCalculator } from "../components/tools/SnapCalculator";
import { BBCodeColorizer } from "../components/tools/BBCodeColorizer";
import { SkillRadarCard } from "../components/tools/SkillRadarCard";
import { OrbitPageShell } from "../components/orbit/OrbitPageShell";
import {
    Calculator,
    Palette,
    UserSquare2,
    ArrowUpRight,
} from "lucide-react";

type ToolKey = "snap" | "bbcode" | "skillcard";

const TOOL_TABS: { key: ToolKey; label: string; icon: React.ElementType }[] = [
    { key: "snap", label: "SNAP CALC", icon: Calculator },
    { key: "bbcode", label: "BBCODE", icon: Palette },
    { key: "skillcard", label: "SKILL CARD", icon: UserSquare2 },
];

export const ToolsPage: React.FC = () => {
    const [activeTool, setActiveTool] = useState<ToolKey>("snap");

    useEffect(() => {
        document.title = "Tools & Calculators — Antipole";
    }, []);

    const toolbar = (
        <>
            {TOOL_TABS.map((tab) => {
                const Icon = tab.icon;
                return (
                    <button
                        key={tab.key}
                        type="button"
                        onClick={() => setActiveTool(tab.key)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-mono uppercase tracking-wider border whitespace-nowrap transition-colors cursor-pointer ${
                            activeTool === tab.key
                                ? "bg-orbit-active-bg text-orbit-active-fg border-orbit-active-bg font-semibold"
                                : "bg-orbit-card hover:border-orbit-teal text-orbit-muted hover:text-orbit-ink border-orbit-border"
                        }`}>
                        <Icon className="w-3 h-3" />
                        <span>{tab.label}</span>
                    </button>
                );
            })}
        </>
    );

    return (
        <OrbitPageShell
            sectorCode="05"
            title="TOOLS & UTILITIES"
            backSlug="tools"
            toolbar={toolbar}
            footerLeft={`ACTIVE UTILITY: ${TOOL_TABS.find((t) => t.key === activeTool)?.label}`}
            nextLink={{ label: "CONTACT", to: "/contact" }}>
            <div className="max-w-4xl mx-auto space-y-5">
                {/* Active Tool Panel */}
                <div className="rounded-lg border border-orbit-border/80 bg-orbit-card p-4 sm:p-6">
                    {activeTool === "snap" && <SnapCalculator />}
                    {activeTool === "bbcode" && <BBCodeColorizer />}
                    {activeTool === "skillcard" && <SkillRadarCard />}
                </div>

                {/* External Tool — Barline Scope */}
                <a
                    href="https://barline-scope.vercel.app/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between p-4 rounded-lg border border-orbit-border/80 bg-orbit-card hover:border-orbit-teal transition-colors">
                    <div>
                        <span className="text-xs font-mono uppercase tracking-[0.16em] text-orbit-teal-deep block mb-0.5">
                            EXTERNAL TOOL // WEB APP
                        </span>
                        <h2 className="text-base sm:text-lg font-display font-bold uppercase tracking-wider text-orbit-ink group-hover:text-orbit-teal transition-colors">
                            Barline Scope
                        </h2>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-orbit-muted group-hover:text-orbit-teal transition-colors" />
                </a>
            </div>
        </OrbitPageShell>
    );
};
