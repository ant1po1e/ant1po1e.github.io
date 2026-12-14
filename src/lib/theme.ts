import { useEffect, useState } from "react";

export type Theme = "light" | "dark";

const STORAGE_KEY = "orbit-theme";
const LIGHT_THEME_COLOR = "#e8edf3";
const DARK_THEME_COLOR = "#0c121e";

const listeners = new Set<(theme: Theme) => void>();

function readStoredTheme(): Theme | null {
    try {
        const stored = window.localStorage.getItem(STORAGE_KEY);
        if (stored === "dark" || stored === "light") {
            return stored;
        }
    } catch {
        // Ignore storage errors (e.g. private browsing)
    }
    return null;
}

function getSystemTheme(): Theme {
    if (
        typeof window !== "undefined" &&
        window.matchMedia &&
        window.matchMedia("(prefers-color-scheme: dark)").matches
    ) {
        return "dark";
    }
    return "light";
}

function applyThemeToDom(theme: Theme): void {
    if (typeof document === "undefined") return;
    const root = document.documentElement;
    if (theme === "dark") {
        root.setAttribute("data-theme", "dark");
    } else {
        root.removeAttribute("data-theme");
    }

    const meta = document.querySelector<HTMLMetaElement>(
        'meta[name="theme-color"]',
    );
    if (meta) {
        meta.setAttribute(
            "content",
            theme === "dark" ? DARK_THEME_COLOR : LIGHT_THEME_COLOR,
        );
    }
}

let currentTheme: Theme = (() => {
    if (typeof document !== "undefined") {
        if (document.documentElement.getAttribute("data-theme") === "dark") {
            return "dark";
        }
        const stored = readStoredTheme();
        const initial = stored ?? getSystemTheme();
        applyThemeToDom(initial);
        return initial;
    }
    return "light";
})();

function notify(theme: Theme): void {
    listeners.forEach((listener) => listener(theme));
}

if (typeof window !== "undefined") {
    const mq = window.matchMedia?.("(prefers-color-scheme: dark)");
    const handleMediaChange = (e: MediaQueryListEvent) => {
        if (readStoredTheme() !== null) return;
        currentTheme = e.matches ? "dark" : "light";
        applyThemeToDom(currentTheme);
        notify(currentTheme);
    };
    mq?.addEventListener?.("change", handleMediaChange);

    window.addEventListener("storage", (e) => {
        if (e.key !== STORAGE_KEY) return;
        const next: Theme =
            e.newValue === "dark"
                ? "dark"
                : e.newValue === "light"
                  ? "light"
                  : getSystemTheme();
        if (next !== currentTheme) {
            currentTheme = next;
            applyThemeToDom(currentTheme);
            notify(currentTheme);
        }
    });
}

export function getTheme(): Theme {
    return currentTheme;
}

export function setTheme(theme: Theme): void {
    currentTheme = theme;
    try {
        window.localStorage.setItem(STORAGE_KEY, theme);
    } catch {
        // Ignore storage errors
    }
    applyThemeToDom(theme);
    notify(theme);
}

export function toggleTheme(): Theme {
    const next: Theme = currentTheme === "dark" ? "light" : "dark";
    setTheme(next);
    return next;
}

export function subscribeTheme(listener: (theme: Theme) => void): () => void {
    listeners.add(listener);
    return () => {
        listeners.delete(listener);
    };
}

export function useTheme() {
    const [theme, setThemeState] = useState<Theme>(() => getTheme());

    useEffect(() => {
        setThemeState(getTheme());
        return subscribeTheme(setThemeState);
    }, []);

    return {
        theme,
        isDark: theme === "dark",
        setTheme,
        toggleTheme,
    };
}
