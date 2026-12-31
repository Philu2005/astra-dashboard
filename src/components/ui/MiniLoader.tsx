
import React from 'react';
import astraLogo from '@/assets/Idee_2_blau.jpg';

export interface MiniLoaderProps {
  label?: string;
  className?: string;
}

/**
 * MiniLoader – hochwertiger Fullscreen-Loader für Astra.
 *
 * - Originales Astra-Logo
 * - Sanfte Purple-/Cyan-Animationen
 * - Optionales Label
 * - Unterstützung für reduzierte Bewegung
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
        {/* Background glow */}
        <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                  'radial-gradient(ellipse at 50% 46%, rgba(75,70,200,0.16) 0%, rgba(75,70,200,0.055) 30%, transparent 64%)',
            }}
        />

        <div className="relative flex flex-col items-center">

          {/* ASTRA LOGO LOADER */}
          <div className="relative flex h-[104px] w-[104px] items-center justify-center sm:h-[116px] sm:w-[116px]">

            {/* Outer ring */}
            <div
                aria-hidden="true"
                className="absolute inset-[7px] rounded-full border border-white/[0.065]"
            />

            {/* Inner ring */}
            <div
                aria-hidden="true"
                className="absolute inset-[17px] rounded-full border border-[#7de3ff]/[0.13]"
            />

            {/* Rotating cyan ring */}
            <div
                aria-hidden="true"
                className="absolute inset-[7px] rounded-full border border-transparent border-t-[#7de3ff]/75 mini-loader-spin animate-[mini-loader-spin_3.2s_linear_infinite]"
            />

            {/* Original Astra logo */}
            <div className="relative h-[58px] w-[58px] overflow-hidden rounded-[15px] border border-[#7de3ff]/30 bg-[#080F25] shadow-[0_0_22px_rgba(75,70,200,0.32),0_0_12px_rgba(125,227,255,0.12)] sm:h-[64px] sm:w-[64px]">

              <img
                  src={astraLogo}
                  alt=""
                  draggable={false}
                  className="h-full w-full object-cover"
              />

              {/* Subtle overlay */}
              <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-[15px] ring-1 ring-inset ring-white/10"
              />
            </div>

            {/* Orbit light */}
            <div
                aria-hidden="true"
                className="absolute right-[12px] top-[20px] h-2 w-2 rounded-full bg-[#7de3ff]/85 shadow-[0_0_11px_rgba(125,227,255,0.5)]"
            />
          </div>

          {/* Loading label */}
          <p className="mt-7 text-[15px] font-medium tracking-[0.015em] text-[#b3bad2] sm:mt-8 sm:text-[16px]">
            {label}
          </p>

          {/* Progress bar */}
          <div
              aria-hidden="true"
              className="mt-4 h-[2px] w-28 overflow-hidden rounded-full bg-white/[0.08] sm:w-32"
          >
            <div className="h-full w-1/2 rounded-full bg-gradient-to-r from-transparent via-[#7de3ff]/75 to-transparent mini-loader-progress animate-[mini-loader-progress_1.9s_ease-in-out_infinite]" />
          </div>
        </div>

        {/* Animations */}
        <style>{`
                @keyframes mini-loader-spin {
                    to {
                        transform: rotate(360deg);
                    }
                }

                @keyframes mini-loader-breathe {
                    0%, 100% {
                        opacity: .72;
                        transform: scale(.88);
                    }
                    50% {
                        opacity: 1;
                        transform: scale(1.12);
                    }
                }

                @keyframes mini-loader-progress {
                    0% {
                        transform: translateX(-110%);
                        opacity: .3;
                    }
                    50% {
                        opacity: .95;
                    }
                    100% {
                        transform: translateX(210%);
                        opacity: .3;
                    }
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
