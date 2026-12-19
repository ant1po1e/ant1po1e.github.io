import React, { useCallback, useEffect, useRef, useState } from "react";
import {
    checkSession,
    deleteImage,
    fetchImages,
    logout,
    type VaultImage,
    type VaultUploadResult,
} from "../lib/vaultApi";
import { OrbitPageShell } from "../components/orbit/OrbitPageShell";
import { LoginForm } from "../components/vault/LoginForm";
import { UploadZone } from "../components/vault/UploadZone";
import { FileListModal } from "../components/vault/FileListModal";
import { FileLightbox } from "../components/vault/FileLightbox";
import { MessagesSection } from "../components/vault/MessagesSection";
import { LinkShortener } from "../components/vault/LinkShortener";
import { BeatmapsManager } from "../components/vault/BeatmapsManager";
import { RefreshCw, LogOut, Images, Shield } from "lucide-react";

type AuthState = "checking" | "out" | "in";
type VaultTab = "files" | "messages" | "links" | "beatmaps";

const VAULT_TABS: { key: VaultTab; label: string }[] = [
    { key: "files", label: "FILES" },
    { key: "messages", label: "MESSAGES" },
    { key: "links", label: "LINKS" },
    { key: "beatmaps", label: "BEATMAPS" },
];

export const VaultPage: React.FC = () => {
    const [authState, setAuthState] = useState<AuthState>("checking");
    const [activeTab, setActiveTab] = useState<VaultTab>("files");
    const [images, setImages] = useState<VaultImage[]>([]);
    const [listOpen, setListOpen] = useState(false);
    const [selected, setSelected] = useState<VaultImage | null>(null);
    const [error, setError] = useState("");
    const bodyRef = useRef<HTMLDivElement>(null);
    const [bodyHeight, setBodyHeight] = useState<number | null>(null);

    useEffect(() => {
        document.title = "Vault — Antipole";
    }, []);

    useEffect(() => {
        const el = bodyRef.current;
        if (!el) return;
        const update = () => setBodyHeight(el.clientHeight);
        update();
        const observer = new ResizeObserver(update);
        observer.observe(el);
        return () => observer.disconnect();
    }, [authState]);

    const loadImages = useCallback(async () => {
        try {
            const { images } = await fetchImages();
            setImages(images);
        } catch (err) {
            setError(err instanceof Error ? err.message : String(err));
        }
    }, []);

    useEffect(() => {
        checkSession()
            .then(({ authenticated }) => {
                setAuthState(authenticated ? "in" : "out");
                if (authenticated) loadImages();
            })
            .catch(() => setAuthState("out"));
    }, [loadImages]);

    const handleLogout = async () => {
        await logout();
        setAuthState("out");
        setImages([]);
        setListOpen(false);
    };

    const handleUploaded = (blob: VaultUploadResult) => {
        setImages((prev) => [
            {
                url: blob.url,
                name: blob.pathname.split("/").pop() || blob.pathname,
                pathname: blob.pathname,
                uploadedAt: new Date().toISOString(),
                size: 0,
            },
            ...prev,
        ]);
    };

    const handleDelete = async (image: VaultImage) => {
        try {
            await deleteImage(image.pathname);
            setImages((prev) => prev.filter((i) => i.url !== image.url));
            setSelected(null);
        } catch (err) {
            setError(err instanceof Error ? err.message : String(err));
        }
    };

    const toolbar =
        authState === "in" ? (
            <div className="flex items-center gap-1.5">
                {VAULT_TABS.map((tab) => (
                    <button
                        key={tab.key}
                        type="button"
                        onClick={() => setActiveTab(tab.key)}
                        className={`px-3 py-1 rounded-md text-xs font-mono uppercase tracking-wider border whitespace-nowrap transition-colors cursor-pointer ${
                            activeTab === tab.key
                                ? "bg-orbit-active-bg text-orbit-active-fg border-orbit-active-bg font-semibold"
                                : "bg-orbit-card hover:border-orbit-teal text-orbit-muted hover:text-orbit-ink border-orbit-border"
                        }`}>
                        {tab.label}
                    </button>
                ))}
                <button
                    type="button"
                    onClick={handleLogout}
                    className="ml-1 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-orbit-border bg-orbit-card hover:border-red-400 hover:text-red-500 text-xs font-mono uppercase tracking-wider text-orbit-muted transition-colors cursor-pointer shrink-0">
                    <LogOut className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">LOG OUT</span>
                </button>
            </div>
        ) : (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-orbit-teal/45 bg-orbit-teal-tint text-xs font-mono font-semibold text-orbit-teal-deep tracking-widest uppercase">
                <Shield className="w-3.5 h-3.5 text-orbit-teal" />
                PRIVATE
            </span>
        );

    const footerLeft =
        authState === "in"
            ? activeTab === "files"
                ? `VAULT UNLOCKED // ${images.length} ${images.length === 1 ? "FILE" : "FILES"} STORED`
                : `VAULT UNLOCKED // MODULE: ${activeTab.toUpperCase()}`
            : "PRIVATE VAULT // AUTHENTICATION REQUIRED";

    return (
        <OrbitPageShell
            sectorCode="07"
            title="VAULT"
            toolbar={toolbar}
            footerLeft={footerLeft}
            nextLink={{ label: "HOME", to: "/" }}>
            <div ref={bodyRef} className="max-w-3xl mx-auto">
                <div className="rounded-lg border border-orbit-border/80 bg-orbit-card p-4 sm:p-7">
                    {authState === "checking" && (
                        <div className="flex flex-col items-center justify-center py-16 gap-3">
                            <RefreshCw className="w-6 h-6 text-orbit-teal animate-spin" />
                            <span className="font-mono text-xs uppercase tracking-[0.2em] text-orbit-muted">
                                VERIFYING SESSION...
                            </span>
                        </div>
                    )}

                    {authState === "out" && (
                        <LoginForm
                            onSuccess={() => {
                                setAuthState("in");
                                loadImages();
                            }}
                        />
                    )}

                    {authState === "in" && (
                        <>
                            {activeTab === "files" ? (
                                <div className="space-y-4">
                                    <UploadZone onUploaded={handleUploaded} />

                                    {error && (
                                        <p className="font-mono text-xs text-red-600 dark:text-red-300 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-500/40 px-3 py-2">
                                            {error}
                                        </p>
                                    )}

                                    <button
                                        type="button"
                                        onClick={() => setListOpen(true)}
                                        className="w-full flex items-center justify-center gap-2 rounded-md bg-orbit-surface hover:bg-orbit-active-bg hover:text-orbit-active-fg hover:border-orbit-active-bg border border-orbit-border py-3 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-orbit-ink transition-colors cursor-pointer">
                                        <Images className="w-4 h-4" />
                                        <span>
                                            View files ({images.length})
                                        </span>
                                    </button>
                                </div>
                            ) : activeTab === "messages" ? (
                                <MessagesSection />
                            ) : activeTab === "links" ? (
                                <LinkShortener />
                            ) : (
                                <BeatmapsManager />
                            )}
                        </>
                    )}
                </div>
            </div>

            {listOpen && (
                <FileListModal
                    images={images}
                    onClose={() => setListOpen(false)}
                    onSelect={setSelected}
                    onDelete={handleDelete}
                    maxHeight={bodyHeight ? Math.max(bodyHeight, 480) : null}
                />
            )}

            <FileLightbox
                image={selected}
                onClose={() => setSelected(null)}
                onDelete={handleDelete}
                maxHeight={bodyHeight ? Math.max(bodyHeight, 480) : null}
            />
        </OrbitPageShell>
    );
};
