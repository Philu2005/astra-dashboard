import React from 'react';

export interface MiniLoaderProps {
  label?: string;
  className?: string;
}

/**
 * MiniLoader – dezenter, hochwertiger Fullscreen-Loader für Astra.
 *
 * - Für vollständige Ladezustände über den gesamten Bildschirm
 * - Ruhige, langsame Bewegung statt auffälliger Orbit-Effekte
 * - Dezentes Astra-Symbol mit Purple-/Cyan-Akzenten
 * - Optionales Label und reduzierte Bewegung bei entsprechender Systemeinstellung
 */
export const MiniLoader: React.FC<MiniLoaderProps> = ({ label = 'Wird geladen …', className }) => {
  return (
      <div
          role="status"
          aria-live="polite"
          aria-label={label}
          className={`fixed inset-0 z-[9999] flex min-h-screen w-full flex-col items-center justify-center overflow-hidden bg-[#090b14] ${className ?? ''}`}
      >
        {/* Sehr dezente Hintergrundbeleuchtung */}
        <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                  'radial-gradient(ellipse at 50% 46%, rgba(75,70,200,0.12) 0%, rgba(75,70,200,0.045) 28%, transparent 62%)',
            }}
        />

        <div className="relative flex flex-col items-center">
          {/* Kompaktes, ruhiges Loader-Motiv */}
          <div className="relative flex h-[68px] w-[68px] items-center justify-center">
            <div
                aria-hidden="true"
                className="absolute inset-[5px] rounded-full border border-white/[0.055]"
            />
            <div
                aria-hidden="true"
                className="absolute inset-[11px] rounded-full border border-[#7de3ff]/[0.10]"
            />

            {/* Kleiner rotierender Akzentring */}
            <div
                aria-hidden="true"
                className="absolute inset-[5px] rounded-full border border-transparent border-t-[#7de3ff]/65 animate-[mini-loader-spin_2.8s_linear_infinite]"
            />

            {/* Astra-inspirierter Kern */}
            <div className="relative flex h-8 w-8 items-center justify-center">
              <div
                  aria-hidden="true"
                  className="absolute h-5 w-5 rotate-45 rounded-[5px] border border-[#a9a5ff]/70 bg-[#4b46c8]/20 shadow-[0_0_16px_rgba(75,70,200,0.20)]"
              />
              <div
                  aria-hidden="true"
                  className="absolute h-2 w-2 rounded-full bg-[#d9d8ff] shadow-[0_0_9px_rgba(217,216,255,0.35)] animate-[mini-loader-breathe_2s_ease-in-out_infinite]"
              />
            </div>

            {/* Dezenter Lichtpunkt auf dem Außenring */}
            <div
                aria-hidden="true"
                className="absolute right-[7px] top-[12px] h-1.5 w-1.5 rounded-full bg-[#7de3ff]/80 shadow-[0_0_8px_rgba(125,227,255,0.45)]"
            />
          </div>

          <p className="mt-5 text-[13px] font-medium tracking-[0.015em] text-[#a6abc2]">
            {label}
          </p>
          <div
              aria-hidden="true"
              className="mt-3 h-px w-20 overflow-hidden rounded-full bg-white/[0.07]"
          >
            <div className="h-full w-1/2 rounded-full bg-gradient-to-r from-transparent via-[#7de3ff]/65 to-transparent animate-[mini-loader-progress_1.8s_ease-in-out_infinite]" />
          </div>
        </div>

        <style>{`
        @keyframes mini-loader-spin {
          to { transform: rotate(360deg); }
        }
        @keyframes mini-loader-breathe {
          0%, 100% { opacity: .72; transform: scale(.88); }
          50% { opacity: 1; transform: scale(1.08); }
        }
        @keyframes mini-loader-progress {
          0% { transform: translateX(-110%); opacity: .35; }
          50% { opacity: .9; }
          100% { transform: translateX(210%); opacity: .35; }
        }
        @media (prefers-reduced-motion: reduce) {
          .animate-\\[mini-loader-spin_2\\.8s_linear_infinite\\],
          .animate-\\[mini-loader-breathe_2s_ease-in-out_infinite\\],
          .animate-\\[mini-loader-progress_1\\.8s_ease-in-out_infinite\\] {
            animation: none !important;
          }
        }
      `}</style>
      </div>
  );
};

export default MiniLoader;
