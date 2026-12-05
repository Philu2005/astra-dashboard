import React from 'react';

/**
 * AstraLandingLoader
 *
 * Hochwertige, moderne Vollbild-Loading-Animation für die Landing Page.
 * - Dezenter Glas-/Blur-Hintergrund mit subtilen Verläufen
 * - Pulsierender Kern + orbitierende Punkte (sanft, hochwertig)
 * - Fade-In/Fade-Out Übergänge über parent gesteuert (per visible prop)
 */
export const AstraLandingLoader: React.FC<{ visible?: boolean }> = ({ visible = true }) => {
  return (
    <div
      aria-hidden={!visible}
      className={
        `fixed inset-0 z-[60] flex items-center justify-center ` +
        `transition-opacity duration-500 ${visible ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`
      }
    >
      {/* Hintergrund mit dezentem Glas-/Glow-Effekt */}
      <div className="absolute inset-0 bg-[#070912]/80 backdrop-blur-sm" />
      <div className="absolute -top-20 -left-20 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(75,70,200,0.20),transparent_70%)]" />
      <div className="absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-[radial-gradient(circle,rgba(125,227,255,0.12),transparent_70%)]" />

      {/* Loader */}
      <div className="relative">
        {/* sanfter Schimmer-Ring */}
        <div className="absolute inset-0 rounded-full bg-[conic-gradient(from_0deg,rgba(125,227,255,0.25),rgba(75,70,200,0.25),rgba(125,227,255,0.25))] blur-[18px] opacity-40" />

        {/* Orbit-Container */}
        <div className="relative h-28 w-28">
          {/* Zentralkern */}
          <div className="absolute left-1/2 top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#bfc6ff] shadow-[0_0_24px_rgba(191,198,255,0.8)] animate-als-pulse" />

          {/* Orbit 1 */}
          <div className="absolute left-1/2 top-1/2 h-[72px] w-[72px] -translate-x-1/2 -translate-y-1/2 animate-als-orbit-slow">
            <div className="absolute -top-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-[#9aa3ff] shadow-[0_0_14px_rgba(154,163,255,0.9)]" />
          </div>

          {/* Orbit 2 */}
          <div className="absolute left-1/2 top-1/2 h-[96px] w-[96px] -translate-x-1/2 -translate-y-1/2 animate-als-orbit">
            <div className="absolute -top-1 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-[#7de3ff] shadow-[0_0_16px_rgba(125,227,255,0.9)]" />
          </div>

          {/* Orbit 3 */}
          <div className="absolute left-1/2 top-1/2 h-[120px] w-[120px] -translate-x-1/2 -translate-y-1/2 animate-als-orbit-rev">
            <div className="absolute -top-1 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-[#a78bfa] shadow-[0_0_12px_rgba(167,139,250,0.9)]" />
          </div>
        </div>

        {/* Brand-Text */}
        <div className="mt-6 select-none text-center">
          <div className="text-[0.8rem] uppercase tracking-[0.45em] text-[#9da7ff]/80">A S T R A</div>
          <div className="mt-1 text-[0.9rem] font-medium text-[#c8cff7]/80">lädt Dashboard…</div>
        </div>
      </div>

      {/* lokale Keyframes (scoped) */}
      <style>{`
        @keyframes als-pulse { 0%,100%{ transform: translate(-50%,-50%) scale(1); opacity: 0.9 } 50%{ transform: translate(-50%,-50%) scale(0.92); opacity: 0.7 } }
        .animate-als-pulse { animation: als-pulse 1.4s ease-in-out infinite; }

        @keyframes als-orbit { from { transform: translate(-50%,-50%) rotate(0deg); } to { transform: translate(-50%,-50%) rotate(360deg); } }
        .animate-als-orbit { animation: als-orbit 2.2s linear infinite; }

        @keyframes als-orbit-slow { from { transform: translate(-50%,-50%) rotate(0deg); } to { transform: translate(-50%,-50%) rotate(360deg); } }
        .animate-als-orbit-slow { animation: als-orbit-slow 3.2s linear infinite; }

        @keyframes als-orbit-rev { from { transform: translate(-50%,-50%) rotate(360deg); } to { transform: translate(-50%,-50%) rotate(0deg); } }
        .animate-als-orbit-rev { animation: als-orbit-rev 4.4s linear infinite; }
      `}</style>
    </div>
  );
};

export default AstraLandingLoader;
