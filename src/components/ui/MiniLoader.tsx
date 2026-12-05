import React from 'react';

export interface MiniLoaderProps {
  label?: string;
  className?: string;
}

/**
 * MiniLoader – dezenter, hochwertiger Fullscreen-Loader für Astra.
 *
 * - Größeres, scharfes Loader-Motiv für den gesamten Bildschirm
 * - Sanfte, gut sichtbare Bewegung mit zurückhaltenden Purple-/Cyan-Akzenten
 * - Optionales Label und Unterstützung für reduzierte Bewegung
 */
export const MiniLoader: React.FC<MiniLoaderProps> = ({
                                                        label = 'Wird geladen …',
                                                        className,
                                                      }) => {
  return (
      <div
          role="status"
          aria-live="polite"
          aria-label={label}
          className={`fixed inset-0 z-[9999] flex min-h-screen w-full flex-col items-center justify-center overflow-hidden bg-[#090b14] ${className ?? ''}`}
      >
        {/* Dezente, aber etwas großzügigere Hintergrundbeleuchtung */}
        <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                  'radial-gradient(ellipse at 50% 46%, rgba(75,70,200,0.16) 0%, rgba(75,70,200,0.055) 30%, transparent 64%)',
            }}
        />

        <div className="relative flex flex-col items-center">
          {/* Größeres Loader-Motiv */}
          <div className="relative flex h-[104px] w-[104px] items-center justify-center sm:h-[116px] sm:w-[116px]">
            <div
                aria-hidden="true"
                className="absolute inset-[7px] rounded-full border border-white/[0.065]"
            />
            <div
                aria-hidden="true"
                className="absolute inset-[17px] rounded-full border border-[#7de3ff]/[0.13]"
            />
            <div
                aria-hidden="true"
                className="absolute inset-[7px] rounded-full border border-transparent border-t-[#7de3ff]/75 mini-loader-spin animate-[mini-loader-spin_3.2s_linear_infinite]"
            />

            {/* Astra-inspirierter Kern */}
            <div className="relative flex h-12 w-12 items-center justify-center sm:h-[54px] sm:w-[54px]">
              <div
                  aria-hidden="true"
                  className="absolute h-8 w-8 rotate-45 rounded-[8px] border border-[#a9a5ff]/75 bg-[#4b46c8]/[0.22] shadow-[0_0_22px_rgba(75,70,200,0.24)]"
              />
              <div
                  aria-hidden="true"
                  className="absolute h-3 w-3 rounded-full bg-[#d9d8ff] shadow-[0_0_12px_rgba(217,216,255,0.42)] mini-loader-breathe animate-[mini-loader-breathe_2.2s_ease-in-out_infinite]"
              />
            </div>

            {/* Dezenter Lichtpunkt auf dem Außenring */}
            <div
                aria-hidden="true"
                className="absolute right-[12px] top-[20px] h-2 w-2 rounded-full bg-[#7de3ff]/85 shadow-[0_0_11px_rgba(125,227,255,0.5)]"
            />
          </div>

          <p className="mt-7 text-[15px] font-medium tracking-[0.015em] text-[#b3bad2] sm:mt-8 sm:text-[16px]">
            {label}
          </p>

          <div
              aria-hidden="true"
              className="mt-4 h-[2px] w-28 overflow-hidden rounded-full bg-white/[0.08] sm:w-32"
          >
            <div className="h-full w-1/2 rounded-full bg-gradient-to-r from-transparent via-[#7de3ff]/75 to-transparent mini-loader-progress animate-[mini-loader-progress_1.9s_ease-in-out_infinite]" />
          </div>
        </div>

        <style>{`
        @keyframes mini-loader-spin {
          to { transform: rotate(360deg); }
        }
        @keyframes mini-loader-breathe {
          0%, 100% { opacity: .72; transform: scale(.88); }
          50% { opacity: 1; transform: scale(1.12); }
        }
        @keyframes mini-loader-progress {
          0% { transform: translateX(-110%); opacity: .3; }
          50% { opacity: .95; }
          100% { transform: translateX(210%); opacity: .3; }
        }
        @media (prefers-reduced-motion: reduce) {
          .mini-loader-spin,
          .mini-loader-breathe,
          .mini-loader-progress {
            animation: none !important;
          }
        }
      `}</style>
      </div>
  );
};

export default MiniLoader;
