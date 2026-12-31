
import React from 'react';
import astraLogo from '@/assets/Idee_2_blau.jpg';

export interface MiniLoaderProps {
  label?: string;
  className?: string;
  inline?: boolean;
}

/**
 * MiniLoader – hochwertiger, sichtbarer Fullscreen-Loader für Astra.
 *
 * - Originales Astra-Logo
 * - Intensivere Purple-/Cyan-Beleuchtung
 * - Sanfte Logo- und Ringanimationen
 * - Optionales Label
 * - Unterstützung für reduzierte Bewegung
 */
export const MiniLoader: React.FC<MiniLoaderProps> = ({
                                                        label = 'Wird geladen …',
                                                        className,
                                                        inline = false,
                                                      }) => {
  const containerClasses = inline
      ? 'relative z-10 flex w-full flex-col items-center justify-center overflow-hidden bg-transparent'
      : 'fixed inset-0 z-[9999] flex min-h-screen w-full flex-col items-center justify-center overflow-hidden bg-[#090b14]';

  return (
      <div
          role="status"
          aria-live="polite"
          aria-label={label}
          className={`${containerClasses} ${className ?? ''}`}
      >
        {!inline && (
            <>
              {/* Background atmosphere */}
              <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background: `
                        radial-gradient(ellipse at 50% 46%,
                            rgba(75,70,200,0.25) 0%,
                            rgba(75,70,200,0.10) 27%,
                            transparent 65%
                        ),
                        radial-gradient(ellipse at 50% 55%,
                            rgba(125,227,255,0.075) 0%,
                            transparent 48%
                        )
                    `,
                  }}
              />

              {/* Subtle background light */}
              <div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-1/2 top-1/2 h-[280px] w-[280px] -translate-x-1/2 -translate-y-[65%] rounded-full bg-[#4b46c8]/[0.07] blur-[80px]"
              />
            </>
        )}

        <div className={`relative flex flex-col items-center ${inline ? 'scale-[0.82] sm:scale-90' : ''}`}>

          {/* ASTRA LOGO LOADER */}
          <div className="relative flex h-[136px] w-[136px] items-center justify-center sm:h-[152px] sm:w-[152px]">

            {/* Outer glow */}
            <div
                aria-hidden="true"
                className="absolute inset-[12px] rounded-full bg-[#4b46c8]/[0.13] blur-[22px] mini-loader-glow"
            />

            {/* Outer ring */}
            <div
                aria-hidden="true"
                className="absolute inset-[7px] rounded-full border border-white/[0.12]"
            />

            {/* Inner ring */}
            <div
                aria-hidden="true"
                className="absolute inset-[19px] rounded-full border border-[#7771f0]/[0.35]"
            />

            {/* Rotating cyan ring */}
            <div
                aria-hidden="true"
                className="absolute inset-[7px] rounded-full border-[1.5px] border-transparent border-t-[#7de3ff] border-r-[#7de3ff]/30 mini-loader-spin"
            />

            {/* Second rotating accent */}
            <div
                aria-hidden="true"
                className="absolute inset-[19px] rounded-full border border-transparent border-b-[#8b85ff]/75 mini-loader-spin-reverse"
            />

            {/* Original Astra logo */}
            <div className="relative h-[76px] w-[76px] overflow-hidden rounded-[19px] border border-[#7de3ff]/45 bg-[#080F25] shadow-[0_0_30px_rgba(75,70,200,0.42),0_0_18px_rgba(125,227,255,0.22),inset_0_1px_0_rgba(255,255,255,0.18)] mini-loader-logo sm:h-[84px] sm:w-[84px]">

              <img
                  src={astraLogo}
                  alt=""
                  draggable={false}
                  className="h-full w-full object-cover"
              />

              {/* Glass highlight */}
              <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-[19px] ring-1 ring-inset ring-white/15"
              />
            </div>

            {/* Orbit particles */}
            <div
                aria-hidden="true"
                className="absolute right-[15px] top-[25px] h-[9px] w-[9px] rounded-full bg-[#7de3ff] shadow-[0_0_15px_rgba(125,227,255,0.85)] mini-loader-node"
            />

            <div
                aria-hidden="true"
                className="absolute bottom-[20px] left-[19px] h-[6px] w-[6px] rounded-full bg-[#8b85ff] shadow-[0_0_12px_rgba(119,113,240,0.85)] mini-loader-node-delay"
            />
          </div>

          {/* Loading label */}
          <p className="mt-8 text-[15px] font-semibold tracking-[0.025em] text-[#d5ddf5] sm:mt-9 sm:text-[17px]">
            {label}
          </p>

          <p className="mt-2 text-[12px] font-medium tracking-wide text-[#8491b2]">
            ASTRA DASHBOARD
          </p>

          {/* Progress bar */}
          <div
              aria-hidden="true"
              className="mt-6 h-[3px] w-[140px] overflow-hidden rounded-full bg-white/[0.10] sm:w-[160px]"
          >
            <div className="h-full w-1/2 rounded-full bg-gradient-to-r from-[#4b46c8] via-[#8d87ff] to-[#7de3ff] shadow-[0_0_14px_rgba(125,227,255,0.7)] mini-loader-progress" />
          </div>
        </div>

        {/* Animations */}
        <style>{`
                @keyframes mini-loader-spin {
                    to {
                        transform: rotate(360deg);
                    }
                }

                @keyframes mini-loader-spin-reverse {
                    to {
                        transform: rotate(-360deg);
                    }
                }

                @keyframes mini-loader-logo {
                    0%, 100% {
                        transform: scale(1);
                        box-shadow:
                            0 0 24px rgba(75,70,200,.35),
                            0 0 12px rgba(125,227,255,.15);
                    }
                    50% {
                        transform: scale(1.045);
                        box-shadow:
                            0 0 36px rgba(75,70,200,.5),
                            0 0 22px rgba(125,227,255,.28);
                    }
                }

                @keyframes mini-loader-glow {
                    0%, 100% {
                        opacity: .55;
                        transform: scale(.9);
                    }
                    50% {
                        opacity: 1;
                        transform: scale(1.12);
                    }
                }

                @keyframes mini-loader-node {
                    0%, 100% {
                        opacity: .55;
                        transform: scale(.8);
                    }
                    50% {
                        opacity: 1;
                        transform: scale(1.35);
                    }
                }

                @keyframes mini-loader-progress {
                    0% {
                        transform: translateX(-115%);
                        opacity: .3;
                    }
                    50% {
                        opacity: 1;
                    }
                    100% {
                        transform: translateX(215%);
                        opacity: .3;
                    }
                }

                .mini-loader-spin {
                    animation: mini-loader-spin 3.2s linear infinite;
                }

                .mini-loader-spin-reverse {
                    animation: mini-loader-spin-reverse 5.5s linear infinite;
                }

                .mini-loader-logo {
                    animation: mini-loader-logo 3s ease-in-out infinite;
                }

                .mini-loader-glow {
                    animation: mini-loader-glow 3s ease-in-out infinite;
                }

                .mini-loader-node {
                    animation: mini-loader-node 2s ease-in-out infinite;
                }

                .mini-loader-node-delay {
                    animation: mini-loader-node 2.5s ease-in-out infinite .5s;
                }

                .mini-loader-progress {
                    animation: mini-loader-progress 1.8s cubic-bezier(.4,0,.2,1) infinite;
                }

                @media (prefers-reduced-motion: reduce) {
                    .mini-loader-spin,
                    .mini-loader-spin-reverse,
                    .mini-loader-logo,
                    .mini-loader-glow,
                    .mini-loader-node,
                    .mini-loader-node-delay,
                    .mini-loader-progress {
                        animation: none !important;
                    }
                }
            `}</style>
      </div>
  );
};

export default MiniLoader;
