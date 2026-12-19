import React from "react";
import { useOutletContext } from "react-router-dom";
import { NAV_PAGES } from "../../data/pagesData";
import { OrbitWaveformPanel } from "./OrbitWaveformPanel";
import { OrbitPianoRoll } from "./OrbitPianoRoll";
import { OrbitDeepFieldArray } from "./OrbitDeepFieldArray";
import { OrbitRadarDial } from "./OrbitRadarDial";
import type { OrbitLayoutOutletContext } from "./orbitLayoutContext";

export const OrbitHomeDashboard: React.FC = () => {
    const { activeIndex, selectIndex, openPage, audioState, progressPct } =
        useOutletContext<OrbitLayoutOutletContext>();

    return (
        <div className="flex flex-col lg:grid lg:grid-rows-[minmax(0,0.85fr)_minmax(0,1.02fr)_minmax(0,1.33fr)] gap-2.5 sm:gap-3 min-w-0 lg:min-h-0 lg:h-full">
            {/* Row 1: Audio Spectrum + Profile Card */}
            <OrbitWaveformPanel isPlaying={audioState.isPlaying} />

            {/* Row 2: 04 Full-width Horizontal Staffing Timeline */}
            <OrbitPianoRoll
                isPlaying={audioState.isPlaying}
                progressPct={progressPct}
                onOpenStaffing={() => openPage("/staffing")}
            />

            {/* Row 3: 05 Deep-Field Array + 06 Circular Orbital Dial */}
            <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1.85fr)_minmax(210px,0.9fr)] gap-2.5 sm:gap-3 min-w-0 lg:min-h-0">
                <OrbitDeepFieldArray
                    pages={NAV_PAGES}
                    activeIndex={activeIndex}
                    onSelectIndex={selectIndex}
                    onOpenPage={openPage}
                    isPlaying={audioState.isPlaying}
                />
                <OrbitRadarDial
                    pages={NAV_PAGES}
                    activeIndex={activeIndex}
                    onSelectIndex={selectIndex}
                    onOpenPage={openPage}
                />
            </div>
        </div>
    );
};
