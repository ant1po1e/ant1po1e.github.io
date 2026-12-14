import React, { useCallback, useRef, useState } from "react";
import { uploadFile, type VaultUploadResult } from "../../lib/vaultApi";
import { UploadCloud } from "lucide-react";

interface QueueItem {
    name: string;
    progress: number;
    error: string | null;
}

export const UploadZone: React.FC<{
    onUploaded: (blob: VaultUploadResult) => void;
}> = ({ onUploaded }) => {
    const inputRef = useRef<HTMLInputElement>(null);
    const [dragging, setDragging] = useState(false);
    const [queue, setQueue] = useState<QueueItem[]>([]);

    const handleFiles = useCallback(
        async (fileList: FileList | null) => {
            const files = Array.from(fileList || []);
            if (files.length === 0) return;

            setQueue((q) => [
                ...q,
                ...files.map((f) => ({
                    name: f.name,
                    progress: 0,
                    error: null,
                })),
            ]);

            for (const file of files) {
                try {
                    const blob = await uploadFile(file, (pct) => {
                        setQueue((q) =>
                            q.map((item) =>
                                item.name === file.name
                                    ? { ...item, progress: pct }
                                    : item,
                            ),
                        );
                    });
                    onUploaded(blob);
                    setQueue((q) =>
                        q.filter((item) => item.name !== file.name),
                    );
                } catch (err) {
                    setQueue((q) =>
                        q.map((item) =>
                            item.name === file.name
                                ? {
                                      ...item,
                                      error:
                                          err instanceof Error
                                              ? err.message
                                              : String(err),
                                  }
                                : item,
                        ),
                    );
                }
            }
        },
        [onUploaded],
    );

    return (
        <div>
            <div
                onDragOver={(e) => {
                    e.preventDefault();
                    setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => {
                    e.preventDefault();
                    setDragging(false);
                    handleFiles(e.dataTransfer.files);
                }}
                onClick={() => inputRef.current?.click()}
                className={`cursor-pointer border-2 border-dashed px-6 py-10 text-center transition-colors ${
                    dragging
                        ? "border-orbit-teal bg-orbit-teal-tint"
                        : "border-orbit-border bg-orbit-surface hover:border-orbit-teal"
                }`}>
                <UploadCloud className="w-7 h-7 text-orbit-teal mx-auto" />
                <p className="font-semibold text-orbit-ink text-sm sm:text-base mt-2.5">
                    Drop files here
                </p>
                <p className="font-mono text-xs text-orbit-muted mt-1">
                    or click to choose files · images are auto-converted to WebP
                </p>
                <input
                    ref={inputRef}
                    type="file"
                    multiple
                    className="hidden"
                    onChange={(e) => {
                        handleFiles(e.target.files);
                        e.target.value = "";
                    }}
                />
            </div>

            {queue.length > 0 && (
                <div className="mt-3 space-y-2">
                    {queue.map((item) => (
                        <div
                            key={item.name}
                            className="flex items-center gap-3 bg-orbit-surface-alt border border-orbit-border px-3 py-2 text-xs font-mono">
                            <span className="truncate flex-1 text-orbit-ink">
                                {item.name}
                            </span>
                            {item.error ? (
                                <span className="text-red-600 dark:text-red-400">
                                    {item.error}
                                </span>
                            ) : (
                                <div className="w-28 h-2 bg-orbit-border overflow-hidden">
                                    <div
                                        className="h-full bg-orbit-teal transition-all"
                                        style={{ width: `${item.progress}%` }}
                                    />
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};
