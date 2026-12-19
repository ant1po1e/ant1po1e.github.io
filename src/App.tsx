import React, { useRef, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { TopLeftSocials } from './components/layout/TopLeftSocials';
import { TopRightNav } from './components/layout/TopRightNav';
import { LoadingScreen } from './components/ui/LoadingScreen';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { ProjectsPage } from './pages/ProjectsPage';
import { BeatmapsPage } from './pages/BeatmapsPage';
import { StaffingPage } from './pages/StaffingPage';
import { HowToMapPage } from './pages/HowToMapPage';
import { ToolsPage } from './pages/ToolsPage';
import { ContactPage } from './pages/ContactPage';
import { VaultPage } from './pages/VaultPage';
import { OrbitExperimentPage } from './pages/OrbitExperimentPage';
import { OrbitHomeDashboard } from './components/orbit/OrbitHomeDashboard';
import { useIsMobile } from './hooks/useIsMobile';
import { useSwap } from './hooks/useSwap';
import { EASE, withMotion } from './lib/motionUtils';

const ORBIT_PATHS = [
  '/',
  '/about',
  '/projects',
  '/beatmaps',
  '/staffing',
  '/tools',
  '/contact',
];

const AnimatedRoutes: React.FC<{ isMobile: boolean }> = ({ isMobile }) => {
  const location = useLocation();
  const containerRef = useRef<HTMLDivElement>(null);

  const normalizedPath = location.pathname.replace(/\/$/, '') || '/';
  const swapKey = ORBIT_PATHS.includes(normalizedPath)
    ? 'orbit-layout'
    : location.pathname;

  // Fade the current page out, swap routes, fade the new page in (the GSAP
  // version of <AnimatePresence mode="wait"> keyed on the pathname). The old
  // page stays rendered through its exit because Routes receives the
  // *displayed* location, not the live one.
  const shownLocation = useSwap(location, swapKey, containerRef, {
    exit: withMotion(isMobile, { opacity: 0, duration: 0.35, ease: EASE.soft }),
    enterFrom: { opacity: 0 },
    enterTo: withMotion(isMobile, { opacity: 1, duration: 0.35, ease: EASE.soft }),
  });

  return (
    <div ref={containerRef} className="w-full min-h-dvh">
      <Routes location={shownLocation}>
        <Route element={<OrbitExperimentPage />}>
          <Route index element={<OrbitHomeDashboard />} />
          <Route path="about" element={<AboutPage />} />
          <Route path="projects" element={<ProjectsPage />} />
          <Route path="beatmaps" element={<BeatmapsPage />} />
          <Route path="staffing" element={<StaffingPage />} />
          <Route path="tools" element={<ToolsPage />} />
          <Route path="contact" element={<ContactPage />} />
        </Route>
        <Route path="/navigate" element={<Navigate to="/" replace />} />
        <Route path="/classic" element={<HomePage />} />
        {/* <Route path="/how-to-map" element={<HowToMapPage />} /> */}
        <Route path="/str" element={<VaultPage />} />
        <Route path="/orbit" element={<Navigate to="/" replace />} />
        <Route path="/experiment" element={<Navigate to="/" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
};

const AppShell: React.FC<{
  isLoading: boolean;
  onLoadingComplete: () => void;
  isMobile: boolean;
}> = ({ isLoading, onLoadingComplete, isMobile }) => {
  const location = useLocation();
  const usesLegacyChrome = location.pathname === '/classic';

  if (!usesLegacyChrome) {
    return (
      <div className="relative min-h-dvh w-full">
        {isLoading ? (
          <LoadingScreen onComplete={onLoadingComplete} />
        ) : (
          <AnimatedRoutes isMobile={isMobile} />
        )}
      </div>
    );
  }

  return (
    <div className="relative min-h-dvh w-full text-ink selection:bg-ink selection:text-paper">
      {/* Fixed dusk tint over the seaside background — darker at the top (bright
    sky, behind the nav) and bottom, lighter through the middle so the sea
    stays visible. Constant through loading and page transitions. */}
      <div className="fixed inset-0 z-0 pointer-events-none bg-linear-to-b from-paper/85 via-paper/50 to-paper/80" />
      <div className="fixed inset-0 z-0 pointer-events-none bg-radial from-transparent via-transparent to-paper/60" />

      {/* Cinematic Intro Loader */}
      {isLoading ? (
        <LoadingScreen onComplete={onLoadingComplete} />
      ) : (
        <>
          {/* Top-Left Brand Logo + Social Channels (GitHub @ant1po1e, etc.) */}
          <TopLeftSocials />

          {/* Top-Right Page Navigation */}
          <TopRightNav />

          {/* Main View Router with Fluid Transitions */}
          <AnimatedRoutes isMobile={isMobile} />
        </>
      )}
      <div className="absolute top-2 left-2 w-4 h-4 border-t border-l border-ink/40 z-50 pointer-events-none" />
      <div className="absolute top-2 right-2 w-4 h-4 border-t border-r border-ink/40 z-50 pointer-events-none" />
      <div className="absolute bottom-2 left-2 w-4 h-4 border-b border-l border-ink/40 z-50 pointer-events-none" />
      <div className="absolute bottom-2 right-2 w-4 h-4 border-b border-r border-ink/40 z-50 pointer-events-none" />
    </div>
  );
};

export default function App() {
  const [isLoading, setIsLoading] = useState(true);
  const isMobile = useIsMobile();

  return (
    <BrowserRouter>
      <AppShell
        isLoading={isLoading}
        onLoadingComplete={() => setIsLoading(false)}
        isMobile={isMobile}
      />
    </BrowserRouter>
  );
}
