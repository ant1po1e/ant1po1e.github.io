import React, { useState, useEffect, useMemo } from "react";
import { STAFFING_RECORDS } from "../data/staffingData";
import { OrbitPageShell } from "../components/orbit/OrbitPageShell";
import { Trophy, ExternalLink } from "lucide-react";

export const StaffingPage: React.FC = () => {
    const [selectedRole, setSelectedRole] = useState<string>("ALL");

    useEffect(() => {
        document.title = "Staffing History — Antipole (ant1po1e)";
    }, []);

    const roles = useMemo(() => {
        const unique = new Set<string>();
        STAFFING_RECORDS.forEach((r) =>
            r.roles.forEach((role) => unique.add(role)),
        );
        return ["ALL", ...Array.from(unique)];
    }, []);

    const filteredRecords =
        selectedRole === "ALL"
            ? STAFFING_RECORDS
            : STAFFING_RECORDS.filter((r) =>
                  r.roles.some(
                      (role) =>
                          role.toLowerCase() === selectedRole.toLowerCase(),
                  ),
              );

    const toolbar = (
        <>
            {roles.map((r) => (
                <button
                    key={r}
                    type="button"
                    onClick={() => setSelectedRole(r)}
                    className={`px-3 py-1 rounded-md text-xs font-mono uppercase tracking-wider border whitespace-nowrap transition-colors cursor-pointer ${
                        selectedRole === r
                            ? "bg-orbit-active-bg text-orbit-active-fg border-orbit-active-bg font-semibold"
                            : "bg-orbit-card hover:border-orbit-teal text-orbit-muted hover:text-orbit-ink border-orbit-border"
                    }`}>
                    {r}
                </button>
            ))}
        </>
    );

    return (
        <OrbitPageShell
            sectorCode="04"
            title="STAFFING HISTORY"
            backSlug="staffing"
            toolbar={toolbar}
            footerLeft={`SHOWING ${filteredRecords.length} OF ${STAFFING_RECORDS.length} TOURNAMENT RECORDS`}
            nextLink={{ label: "TOOLS", to: "/tools" }}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {filteredRecords.map((record, idx) => (
                    <article
                        key={record.id}
                        className="p-4 rounded-lg border border-orbit-border/80 bg-orbit-card hover:border-orbit-teal transition-colors flex flex-col justify-between gap-3">
                        <div className="flex items-start justify-between gap-3 pb-3 border-b border-orbit-border-soft">
                            <div className="min-w-0">
                                <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-orbit-teal-deep mb-1">
                                    <Trophy className="w-3.5 h-3.5 shrink-0 text-orbit-teal" />
                                    <span>{record.date}</span>
                                    <span className="text-orbit-border">/</span>
                                    <span className="text-orbit-muted">
                                        #{String(idx + 1).padStart(2, "0")}
                                    </span>
                                </div>
                                <h2 className="text-base sm:text-lg font-display font-bold uppercase tracking-wide text-orbit-ink leading-snug">
                                    {record.title}
                                </h2>
                            </div>

                            {record.link && (
                                <a
                                    href={record.link}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-orbit-surface hover:bg-orbit-active-bg hover:text-orbit-active-fg hover:border-orbit-active-bg border border-orbit-border text-xs font-mono uppercase tracking-wider text-orbit-ink transition-colors">
                                    <span>INFO</span>
                                    <ExternalLink className="w-3.5 h-3.5" />
                                </a>
                            )}
                        </div>

                        <div className="flex flex-wrap gap-1.5">
                            {record.roles.map((role) => (
                                <span
                                    key={role}
                                    className="px-2.5 py-0.5 rounded-md bg-orbit-surface-alt border border-orbit-border text-xs font-mono uppercase text-orbit-ink-soft">
                                    {role}
                                </span>
                            ))}
                        </div>
                    </article>
                ))}
            </div>
        </OrbitPageShell>
    );
};
