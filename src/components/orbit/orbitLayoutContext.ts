import { createContext } from "react";
import type { BgmSnapshot } from "../../lib/bgmPlayer";

export const OrbitEmbedContext = createContext(false);

export interface OrbitLayoutOutletContext {
    activeIndex: number;
    selectIndex: (idx: number) => void; // home: preview only
    openPage: (path: string) => void; // navigate
    audioState: BgmSnapshot;
    progressPct: number;
}
