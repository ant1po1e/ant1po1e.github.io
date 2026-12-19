import React, { useState } from "react";
import { Copy, Check, Calculator } from "lucide-react";

const inputClass =
    "w-full px-3.5 py-2 rounded-md bg-orbit-surface border border-orbit-border text-sm font-mono text-orbit-ink placeholder:text-orbit-muted/70 focus:bg-orbit-card focus:outline-none focus:border-orbit-teal transition-colors";

export const SnapCalculator: React.FC = () => {
    const [desiredSnap, setDesiredSnap] = useState("");
    const [baseSnap, setBaseSnap] = useState("1");
    const [bpm, setBpm] = useState("");
    const [result, setResult] = useState("");
    const [copied, setCopied] = useState(false);
    const [error, setError] = useState("");

    const calculate = () => {
        if (desiredSnap && baseSnap && bpm) {
            const calculated =
                (parseFloat(bpm) * parseFloat(desiredSnap)) /
                parseFloat(baseSnap);
            setResult(calculated.toFixed(3));
            setError("");
        } else {
            setError("Please fill in all fields before calculating.");
            setResult("");
        }
    };

    const handleCopy = async () => {
        if (!result) return;
        try {
            await navigator.clipboard.writeText(result);
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
        } catch {
            setError("Failed to copy to clipboard.");
        }
    };

    return (
        <div className="p-3.5 sm:p-7 rounded-lg border border-orbit-border-soft bg-orbit-surface text-left">
            <div className="flex items-center gap-2 text-sm font-mono uppercase tracking-widest text-orbit-teal-deep mb-6 pb-4 border-b border-orbit-border-soft">
                <Calculator className="w-3.5 h-3.5 text-orbit-teal" />
                <span>SNAP-TO-BPM TIMING CONVERTER</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                <div>
                    <label
                        htmlFor="desired-snap"
                        className="block text-[12px] font-mono text-orbit-muted uppercase mb-1">
                        Desired Snap (1/x)
                    </label>
                    <input
                        type="number"
                        id="desired-snap"
                        placeholder="e.g. 4"
                        value={desiredSnap}
                        onChange={(e) => setDesiredSnap(e.target.value)}
                        className={inputClass}
                    />
                </div>

                <div>
                    <label
                        htmlFor="base-snap"
                        className="block text-[12px] font-mono text-orbit-muted uppercase mb-1">
                        Base Snap
                    </label>
                    <select
                        id="base-snap"
                        value={baseSnap}
                        onChange={(e) => setBaseSnap(e.target.value)}
                        className={inputClass}>
                        {[
                            "1",
                            "2",
                            "3",
                            "4",
                            "5",
                            "6",
                            "7",
                            "8",
                            "9",
                            "12",
                            "16",
                        ].map((v) => (
                            <option key={v} value={v}>
                                1/{v}
                            </option>
                        ))}
                    </select>
                </div>

                <div>
                    <label
                        htmlFor="bpm"
                        className="block text-[12px] font-mono text-orbit-muted uppercase mb-1">
                        BPM
                    </label>
                    <input
                        type="number"
                        id="bpm"
                        placeholder="e.g. 180"
                        value={bpm}
                        onChange={(e) => setBpm(e.target.value)}
                        className={inputClass}
                    />
                </div>
            </div>

            {error && (
                <p className="font-mono text-xs text-red-600 dark:text-red-400 mb-4">
                    {error}
                </p>
            )}

            <div className="flex justify-center mb-6">
                <button
                    onClick={calculate}
                    className="px-6 py-2.5 rounded-md bg-orbit-teal hover:bg-orbit-teal-deep text-white dark:text-[#0b131e] text-sm font-mono font-semibold uppercase tracking-wider transition-colors cursor-pointer">
                    Calculate
                </button>
            </div>

            <div className="p-6 rounded-lg bg-orbit-card border border-orbit-border-soft text-center">
                <div className="text-[12px] font-mono text-orbit-muted uppercase mb-1">
                    Result
                </div>
                <div className="flex items-center justify-center gap-2">
                    <span className="text-4xl sm:text-5xl font-display font-light text-orbit-ink">
                        {result || "—"}
                    </span>
                    <span className="text-sm font-mono text-orbit-teal-deep mb-1">
                        BPM
                    </span>
                </div>

                <button
                    type="button"
                    onClick={handleCopy}
                    disabled={!result}
                    aria-label={
                        result
                            ? `Copy result ${result} BPM`
                            : "No result to copy"
                    }
                    className="mt-3 inline-flex items-center gap-1.5 text-xs font-mono text-orbit-muted hover:text-orbit-ink disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer">
                    {copied ? (
                        <Check className="w-3.5 h-3.5 text-emerald-500 dark:text-emerald-400" />
                    ) : (
                        <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>{copied ? "COPIED!" : "COPY RESULT"}</span>
                </button>
            </div>
        </div>
    );
};
