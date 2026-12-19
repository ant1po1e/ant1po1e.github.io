import React, { useMemo, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { STAFFING_RECORDS } from "../../data/staffingData";
import { StaffingRecord } from "../../types";

interface OrbitPianoRollProps {
    isPlaying: boolean;
    progressPct: number; // 0..100 driven by real audio playback
    onOpenStaffing: () => void;
}

interface TimelineNote {
    record: StaffingRecord;
    shortLabel: string;
    lane: number; // 0..7
    startPct: number;
    widthPct: number;
    tone: "teal" | "blue" | "slate";
}

const YEARS = [2021, 2022, 2023, 2024, 2025, 2026];
const MIN_YEAR = 2021;
const TOTAL_SPAN = YEARS.length; // 2021.0 -> 2027.0

const SHORT_LABELS: Record<string, string> = {
    "osu-mania-secret-santa-contest-2026": "Secret Santa 2026",
    "datenshi-pw-2021": "Datenshi.pw (BN)",
    "osu-mania-4k-indonesia-cup-2022": "OMIC 2022 4K",
    "combro-cup": "Combro Cup",
    "akatsuki-gg": "Akatsuki.gg (BN)",
    "quaver-official-4k-tournament-2023": "Quaver 4K 2023",
    "quaver-official-4k-tournament-2024": "Quaver 4K 2024",
    "gulano-cup-4": "Gulano Cup #4",
    "gulano-cup-5": "Gulano Cup #5",
    "fins-all-mode-event": "Fin's All Mode",
    "osu-mania-4k-world-cup-2026": "MWC 2026 4K",
    "datenshi-pw-2026": "Datenshi.pw (BN)",
};

// Dedicated non-overlapping lane assignment across 8 piano-roll rows
const LANE_MAP: Record<string, number> = {
    "osu-mania-secret-santa-contest-2026": 4,
    "datenshi-pw-2021": 1,
    "osu-mania-4k-indonesia-cup-2022": 3,
    "combro-cup": 5,
    "akatsuki-gg": 2,
    "quaver-official-4k-tournament-2023": 6,
    "quaver-official-4k-tournament-2024": 4,
    "gulano-cup-4": 1,
    "gulano-cup-5": 3,
    "fins-all-mode-event": 5,
    "osu-mania-4k-world-cup-2026": 2,
    "datenshi-pw-2026": 0,
};

function parseYearRange(dateStr: string): [number, number] {
    const matches = dateStr.match(/\d{4}/g);
    if (!matches || matches.length === 0) return [2026, 2027];
    const start = Number(matches[0]);
    if (dateStr.toLowerCase().includes("present")) {
        return [start, 2027];
    }
    const end = matches.length > 1 ? Number(matches[1]) + 0.85 : start + 0.9;
    return [start, Math.min(2027, end)];
}

function getToneForRecord(record: StaffingRecord): "teal" | "blue" | "slate" {
    const joined = record.roles.join(" ").toLowerCase();
    if (joined.includes("nominator")) return "teal";
    if (joined.includes("organizer") || joined.includes("mappooler"))
        return "blue";
    return "slate";
}

const BLACK_KEYS = new Set([1, 3, 6]);

export const OrbitPianoRoll: React.FC<OrbitPianoRollProps> = ({
    isPlaying,
    progressPct,
    onOpenStaffing,
}) => {
    const timelineNotes = useMemo<TimelineNote[]>(() => {
        return STAFFING_RECORDS.map((record, idx) => {
            const [startY, endY] = parseYearRange(record.date);
            const startPct = Math.max(
                0.5,
                ((startY - MIN_YEAR) / TOTAL_SPAN) * 100,
            );
            const rawWidth = ((endY - startY) / TOTAL_SPAN) * 100;
            const widthPct = Math.max(
                13.5,
                Math.min(100 - startPct - 0.5, rawWidth),
            );
            return {
                record,
                shortLabel: SHORT_LABELS[record.id] || record.title,
                lane: LANE_MAP[record.id] ?? idx % 8,
                startPct,
                widthPct,
                tone: getToneForRecord(record),
            };
        });
    }, []);

    const [selectedNote, setSelectedNote] = useState<TimelineNote>(
        timelineNotes[0],
    );

    const clampedPlayhead = Math.max(0, Math.min(99.5, progressPct));

    return (
        <section
            aria-label="Staffing History Timeline"
            className="orbit-soft-panel isolate flex flex-col min-w-0 min-h-[168px] overflow-hidden">
            {/* Top Strip */}
            <div className="shrink-0 flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-1.5 sm:gap-2 px-4 py-2.5 border-b border-orbit-border-soft text-xs">
                <div className="flex items-center justify-between sm:justify-start gap-2 min-w-0">
                    <div className="flex items-center gap-2 min-w-0">
                        <span className="font-semibold text-orbit-ink truncate">
                            Staffing Timeline
                        </span>
                        <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-md bg-orbit-surface-alt text-[11px] font-mono text-orbit-muted">
                            2021–2026 · {timelineNotes.length}
                        </span>
                    </div>
                    <span className="sm:hidden text-[11px] text-orbit-muted shrink-0">
                        Swipe →
                    </span>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-2 min-w-0">
                    <span className="text-orbit-ink font-medium truncate max-w-[190px] sm:max-w-[230px]">
                        {selectedNote.record.title}
                    </span>
                    <span className="hidden md:inline text-[11px] px-2.5 py-0.5 rounded-md bg-orbit-surface-alt text-orbit-ink-soft border border-orbit-border-soft truncate max-w-[210px]">
                        {selectedNote.record.roles.join(" · ")}
                    </span>
                    <div className="flex items-center gap-1.5 shrink-0">
                        {selectedNote.record.link && (
                            <a
                                href={selectedNote.record.link}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-0.5 px-2.5 py-1 sm:py-0.5 rounded-md bg-orbit-teal hover:bg-orbit-teal-deep text-white dark:text-[#0b131e] text-[11px] font-semibold transition-colors shrink-0">
                                <span>Info</span>
                                <ArrowUpRight className="w-3 h-3" />
                            </a>
                        )}
                        <button
                            type="button"
                            onClick={onOpenStaffing}
                            className="inline-flex items-center gap-0.5 px-2.5 py-1 sm:py-0.5 rounded-md bg-orbit-active-bg hover:bg-orbit-teal text-orbit-active-fg hover:text-white dark:hover:bg-orbit-teal-deep dark:hover:text-[#0b131e] text-[11px] font-semibold transition-colors cursor-pointer shrink-0">
                            <span>All</span>
                            <ArrowUpRight className="w-3 h-3" />
                        </button>
                    </div>
                </div>
            </div>

            {/* Horizontally scrollable wrapper on mobile so 2021-2026 bars remain legible */}
            <div className="flex-1 flex flex-col min-h-0 overflow-x-auto orbit-scrollbar">
                <div className="min-w-[600px] sm:min-w-0 flex-1 flex flex-col min-h-0">
                    {/* Year Ruler (2021 .. 2026) */}
                    <div className="shrink-0 flex border-b border-orbit-border-soft bg-orbit-surface-alt/70 text-[11px] font-mono text-orbit-muted">
                        <div className="w-8 shrink-0 border-r border-orbit-border-soft text-center py-0.5 text-[10px] opacity-70">
                            YR
                        </div>
                        <div className="flex-1 grid grid-cols-6">
                            {YEARS.map((yr) => (
                                <div
                                    key={yr}
                                    className="px-2 py-0.5 border-r border-orbit-border-soft/60 last:border-r-0 flex items-center justify-between">
                                    <span className="font-medium text-orbit-ink-soft">
                                        {yr}
                                    </span>
                                    <span className="hidden sm:inline text-[10px] opacity-55">
                                        {yr === 2026 ? "now" : `q1`}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Piano Keys + Timeline Lanes */}
                    <div className="relative flex flex-1 min-h-[176px] lg:min-h-[136px] bg-orbit-card/85 dark:bg-[#101826]/90 overflow-clip">
                        {/* Left Piano Key Strip */}
                        <div
                            aria-hidden="true"
                            className="w-8 shrink-0 border-r border-orbit-border-soft grid grid-rows-8 bg-orbit-surface-alt/60 p-0.5 gap-y-[1px]">
                            {Array.from({ length: 8 }).map((_, lane) => (
                                <div
                                    key={lane}
                                    className={`rounded-r-sm flex items-center ${
                                        BLACK_KEYS.has(lane)
                                            ? "bg-[#2b3b54] dark:bg-[#0b111c] w-4/5"
                                            : "bg-white/95 dark:bg-[#23324b] border border-orbit-border-soft/50"
                                    }`}
                                />
                            ))}
                        </div>

                        {/* Horizontal Grid & Interactive Staffing Bars */}
                        <div className="relative flex-1 min-w-0">
                            {/* Horizontal lane lines */}
                            <div
                                aria-hidden="true"
                                className="absolute inset-0 grid grid-rows-8 pointer-events-none">
                                {Array.from({ length: 8 }).map((_, i) => (
                                    <div
                                        key={i}
                                        className={`border-b border-orbit-border-soft/55 last:border-b-0 ${
                                            BLACK_KEYS.has(i)
                                                ? "bg-orbit-surface-alt/40 dark:bg-[#152033]/55"
                                                : ""
                                        }`}
                                    />
                                ))}
                            </div>

                            {/* Vertical year lines */}
                            <div
                                aria-hidden="true"
                                className="absolute inset-0 grid grid-cols-6 pointer-events-none">
                                {YEARS.map((yr) => (
                                    <div
                                        key={yr}
                                        className="border-r border-orbit-border-soft/50 last:border-r-0"
                                    />
                                ))}
                            </div>

                            {/* Interactive Staffing Event Bars */}
                            {timelineNotes.map((note) => {
                                const isSelected =
                                    selectedNote.record.id === note.record.id;
                                const colorClass = isSelected
                                    ? "bg-orbit-teal text-white dark:text-[#0b131e] border-orbit-teal-deep shadow-xs z-20"
                                    : note.tone === "teal"
                                      ? "bg-[#4eb9c5]/80 hover:bg-[#1d8f9e] text-[#0e272e] hover:text-white border-[#1d8f9e]/35 dark:bg-[#1a5966] dark:hover:bg-[#38c2d2] dark:text-[#e6f9fc] dark:hover:text-[#0b131e] dark:border-[#38c2d2]/45 z-10"
                                      : note.tone === "blue"
                                        ? "bg-[#8eb0dc]/80 hover:bg-[#4a76b0] text-[#142540] hover:text-white border-[#4a76b0]/35 dark:bg-[#24436e] dark:hover:bg-[#6aa0e6] dark:text-[#e6f0ff] dark:hover:text-[#0b131e] dark:border-[#6aa0e6]/45 z-10"
                                        : "bg-[#b8c7dc]/85 hover:bg-[#1b2433] text-[#1b2433] hover:text-white border-[#7f94b2]/45 dark:bg-[#2c3c56] dark:hover:bg-[#93a7c4] dark:text-[#e6eef8] dark:hover:text-[#0b131e] dark:border-[#4b6184] z-10";

                                return (
                                    <button
                                        key={note.record.id}
                                        type="button"
                                        onClick={() => setSelectedNote(note)}
                                        onMouseEnter={() =>
                                            setSelectedNote(note)
                                        }
                                        title={`${note.record.title} (${note.record.date}) — ${note.record.roles.join(", ")}`}
                                        className={`absolute px-2 rounded-none border text-[10px] font-medium leading-none flex items-center justify-between gap-1 truncate transition-colors duration-150 cursor-pointer ${colorClass}`}
                                        style={{
                                            top: `calc(${note.lane * 12.5}% + 1px)`,
                                            height: "calc(12.5% - 2px)",
                                            left: `${note.startPct}%`,
                                            width: `${note.widthPct}%`,
                                        }}>
                                        <span className="truncate font-semibold">
                                            {note.shortLabel}
                                        </span>
                                    </button>
                                );
                            })}

                            {/* Playhead synced to real audio playback progress */}
                            <div
                                aria-hidden="true"
                                className="absolute inset-y-0 left-0 w-full pointer-events-none z-30 will-change-transform"
                                style={{
                                    transform: `translate3d(${clampedPlayhead}%, 0, 0)`,
                                    transition: isPlaying
                                        ? "transform 220ms linear"
                                        : "none",
                                }}>
                                <div className="w-[1.5px] h-full bg-orbit-teal/80 relative">
                                    <span className="absolute -top-0.5 -left-[3px] w-2 h-2 rounded-full bg-orbit-teal" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};
