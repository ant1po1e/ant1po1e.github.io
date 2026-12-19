import React, { useState, useEffect, useRef } from "react";
import { PROFILE_DATA } from "../data/profileData";
import { OrbitPageShell } from "../components/orbit/OrbitPageShell";
import {
    Send,
    CheckCircle2,
    Github,
    Twitter,
    Radio,
    Gamepad2,
    Youtube,
    Lock,
    AlertTriangle,
} from "lucide-react";

const ANON_EMAIL = "anonymous@antipole.my.id";

export const ContactPage: React.FC = () => {
    const previousEmailRef = useRef("");
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        message: "",
    });
    const [isAnonymous, setIsAnonymous] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [submitError, setSubmitError] = useState<string | null>(null);

    useEffect(() => {
        document.title = "Contact & Community — Antipole";
    }, []);

    const toggleAnonymous = (checked: boolean) => {
        setIsAnonymous(checked);
        if (checked) {
            previousEmailRef.current = formData.email;
            setFormData((prev) => ({ ...prev, email: ANON_EMAIL }));
        } else {
            setFormData((prev) => ({
                ...prev,
                email: previousEmailRef.current,
            }));
        }
    };

    const resetForm = () => {
        setFormData({ name: "", email: "", message: "" });
        setIsAnonymous(false);
        previousEmailRef.current = "";
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.name || !formData.email || !formData.message) return;

        setIsSubmitting(true);
        setSubmitError(null);

        try {
            const response = await fetch("/api/messages", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    name: formData.name,
                    email: formData.email,
                    message: formData.message,
                    anonymous: isAnonymous,
                }),
            });

            const data = await response.json().catch(() => ({}));
            if (!response.ok) {
                throw new Error(data.error || "Request failed");
            }

            setIsSubmitted(true);
            resetForm();
            setTimeout(() => setIsSubmitted(false), 3500);
        } catch (err) {
            console.error("Contact form error:", err);
            setSubmitError("Something went wrong! Please try again later.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const toolbar = (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-orbit-teal/45 bg-orbit-teal-tint text-xs font-mono font-semibold text-orbit-teal-deep tracking-widest uppercase">
            <Radio className="w-3.5 h-3.5 text-orbit-teal" />
            ONLINE
        </span>
    );

    const socialChannels = [
        {
            href: PROFILE_DATA.socials.itchio,
            label: "itch.io",
            icon: <Gamepad2 className="w-3.5 h-3.5 text-orbit-teal" />,
        },
        {
            href: PROFILE_DATA.socials.youtube,
            label: "YouTube",
            icon: <Youtube className="w-3.5 h-3.5 text-red-500" />,
        },
        {
            href: PROFILE_DATA.socials.osu,
            label: "osu! Profile",
            icon: (
                <span className="w-3.5 h-3.5 rounded-full bg-pink-500 text-white flex items-center justify-center text-[8px] font-bold">
                    o
                </span>
            ),
        },
        {
            href: PROFILE_DATA.socials.github,
            label: "GitHub",
            icon: <Github className="w-3.5 h-3.5 text-orbit-ink" />,
        },
        {
            href: PROFILE_DATA.socials.x,
            label: "@apolantipole",
            icon: <Twitter className="w-3.5 h-3.5 text-orbit-blue" />,
        },
    ];

    return (
        <OrbitPageShell
            sectorCode="06"
            title="CONTACT & TRANSMISSION"
            backSlug="contact"
            toolbar={toolbar}
            footerLeft="DIRECT CONTACT // RESPONSE ~24 HOURS"
            nextLink={{ label: "ABOUT", to: "/about" }}>
            <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-5">
                {/* Left Column: Status & Socials */}
                <div className="md:col-span-1 space-y-4">
                    <section className="p-4 rounded-lg border border-orbit-border/80 bg-orbit-card space-y-2.5">
                        <div className="flex items-center gap-2 text-xs font-mono font-bold tracking-[0.14em] text-orbit-teal-deep uppercase">
                            <Radio className="w-4 h-4 text-orbit-teal" />
                            <span>AVAILABILITY</span>
                        </div>
                        <p className="text-sm text-orbit-ink-soft leading-relaxed">
                            Open for website and osu!mania mapping commissions.
                        </p>
                        <div className="text-xs font-mono text-orbit-muted pt-2 border-t border-orbit-border-soft uppercase">
                            RESPONSE TIME: ~24 HOURS
                        </div>
                    </section>

                    <section className="p-4 rounded-lg border border-orbit-border/80 bg-orbit-card space-y-2.5">
                        <span className="text-xs font-mono font-bold tracking-[0.16em] text-orbit-muted uppercase block pb-1.5 border-b border-orbit-border-soft">
                            SOCIAL CHANNELS
                        </span>
                        <div className="grid grid-cols-2 md:grid-cols-1 gap-1.5">
                            {socialChannels.map((ch) => (
                                <a
                                    key={ch.label}
                                    href={ch.href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center justify-between text-xs sm:text-sm font-mono text-orbit-ink hover:text-orbit-teal group p-2.5 rounded-md bg-orbit-surface border border-orbit-border-soft hover:border-orbit-teal transition-colors min-w-0">
                                    <span className="flex items-center gap-2 min-w-0">
                                        <span className="shrink-0">
                                            {ch.icon}
                                        </span>
                                        <span className="truncate">
                                            {ch.label}
                                        </span>
                                    </span>
                                    <span className="text-orbit-muted group-hover:translate-x-0.5 transition-transform shrink-0 ml-1">
                                        →
                                    </span>
                                </a>
                            ))}
                        </div>
                    </section>
                </div>

                {/* Right Column: Transmission Form */}
                <div className="md:col-span-2">
                    <form
                        onSubmit={handleSubmit}
                        className="p-4 sm:p-6 rounded-lg border border-orbit-border/80 bg-orbit-card space-y-4">
                        <div className="flex items-center justify-between pb-3 border-b border-orbit-border-soft">
                            <span className="text-xs font-mono font-bold tracking-[0.16em] uppercase text-orbit-ink">
                                MESSAGE PACKET // DIRECT FORM
                            </span>
                            <span className="text-xs font-mono text-orbit-muted uppercase">
                                HTTPS POST
                            </span>
                        </div>

                        {isSubmitted ? (
                            <div className="py-12 flex flex-col items-center justify-center text-center">
                                <div className="w-12 h-12 rounded-lg border border-orbit-teal bg-orbit-teal-tint flex items-center justify-center text-orbit-teal mb-3">
                                    <CheckCircle2 className="w-6 h-6" />
                                </div>
                                <h2 className="text-lg font-display font-bold text-orbit-ink uppercase tracking-wider mb-1">
                                    Message Sent
                                </h2>
                                <p className="text-sm font-mono text-orbit-muted max-w-sm">
                                    Thank you. Your message has been logged into
                                    Antipole's queue.
                                </p>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-xs font-mono font-semibold tracking-[0.14em] text-orbit-muted uppercase mb-1.5">
                                        NAME
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={formData.name}
                                        onChange={(e) =>
                                            setFormData({
                                                ...formData,
                                                name: e.target.value,
                                            })
                                        }
                                        placeholder="Your callsign or name..."
                                        className="w-full px-3.5 py-2.5 rounded-md bg-orbit-surface border border-orbit-border focus:border-orbit-teal focus:bg-orbit-card focus:outline-none text-sm font-mono text-orbit-ink placeholder:text-orbit-muted/70 transition-colors"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-mono font-semibold tracking-[0.14em] text-orbit-muted uppercase mb-1.5">
                                        EMAIL
                                    </label>
                                    <div className="relative">
                                        <input
                                            type="email"
                                            required
                                            readOnly={isAnonymous}
                                            value={formData.email}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    email: e.target.value,
                                                })
                                            }
                                            placeholder="contact@yourdomain.com"
                                            aria-readonly={isAnonymous}
                                            className={`w-full px-3.5 py-2.5 rounded-md bg-orbit-surface border border-orbit-border focus:border-orbit-teal focus:bg-orbit-card focus:outline-none text-sm font-mono text-orbit-ink placeholder:text-orbit-muted/70 transition-colors ${
                                                isAnonymous
                                                    ? "text-orbit-muted cursor-not-allowed pr-9"
                                                    : ""
                                            }`}
                                        />
                                        {isAnonymous && (
                                            <Lock className="w-4 h-4 text-orbit-muted absolute right-3 top-1/2 -translate-y-1/2" />
                                        )}
                                    </div>

                                    <label
                                        htmlFor="anonymous-toggle"
                                        className="mt-2 flex items-center gap-2 font-mono text-xs uppercase tracking-wide text-orbit-muted hover:text-orbit-ink cursor-pointer w-fit transition-colors">
                                        <input
                                            id="anonymous-toggle"
                                            type="checkbox"
                                            checked={isAnonymous}
                                            onChange={(e) =>
                                                toggleAnonymous(
                                                    e.target.checked,
                                                )
                                            }
                                            className="w-4 h-4 accent-orbit-teal"
                                        />
                                        Send anonymously
                                    </label>
                                </div>

                                <div>
                                    <label className="block text-xs font-mono font-semibold tracking-[0.14em] text-orbit-muted uppercase mb-1.5">
                                        MESSAGE
                                    </label>
                                    <textarea
                                        required
                                        rows={4}
                                        value={formData.message}
                                        onChange={(e) =>
                                            setFormData({
                                                ...formData,
                                                message: e.target.value,
                                            })
                                        }
                                        placeholder="Detail your inquiry, project scope, tournament schedule, or message..."
                                        className="w-full px-3.5 py-2.5 rounded-md bg-orbit-surface border border-orbit-border focus:border-orbit-teal focus:bg-orbit-card focus:outline-none text-sm font-mono text-orbit-ink placeholder:text-orbit-muted/70 resize-none transition-colors"
                                    />
                                </div>

                                {submitError && (
                                    <div className="flex items-start gap-2 p-3 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-500/40 text-red-700 dark:text-red-300 text-xs font-mono leading-relaxed">
                                        <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                                        <span>{submitError}</span>
                                    </div>
                                )}

                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="w-full py-3 rounded-md bg-orbit-active-bg hover:bg-orbit-teal text-orbit-active-fg hover:text-white dark:hover:bg-orbit-teal-deep dark:hover:text-[#0b131e] text-xs sm:text-sm font-mono tracking-[0.18em] font-semibold uppercase flex items-center justify-center gap-2 transition-colors disabled:opacity-50 cursor-pointer">
                                    {isSubmitting ? (
                                        <span>TRANSMITTING PACKETS...</span>
                                    ) : (
                                        <>
                                            <span>TRANSMIT MESSAGE</span>
                                            <Send className="w-3.5 h-3.5" />
                                        </>
                                    )}
                                </button>
                            </div>
                        )}
                    </form>
                </div>
            </div>
        </OrbitPageShell>
    );
};
