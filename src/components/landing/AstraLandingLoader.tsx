import React from 'react';

interface AstraLandingLoaderProps {
  visible?: boolean;
}

export const AstraLandingLoader: React.FC<AstraLandingLoaderProps> = ({
                                                                        visible = true,
                                                                      }) => {
  return (
      <div
          aria-hidden={!visible}
          aria-live="polite"
          role="status"
          className={[
            'fixed inset-0 z-[60] isolate flex items-center justify-center overflow-hidden',
            'transition-[opacity,visibility] duration-500 ease-out',
            visible
                ? 'visible opacity-100'
                : 'invisible pointer-events-none opacity-0',
          ].join(' ')}
      >
        {/* Deep, quiet backdrop with restrained Astra color atmosphere. */}
        <div className="absolute inset-0 -z-20 bg-[#080B16]/[0.94] backdrop-blur-xl" />
        <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 opacity-80"
            style={{
              background:
                  'radial-gradient(ellipse at 50% 43%, rgba(75,70,200,0.16) 0%, transparent 36%), radial-gradient(ellipse at 78% 68%, rgba(125,227,255,0.07) 0%, transparent 34%), radial-gradient(ellipse at 18% 22%, rgba(75,70,200,0.08) 0%, transparent 30%)',
            }}
        />
        <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 opacity-[0.12]"
            style={{
              backgroundImage:
                  'linear-gradient(rgba(155,170,220,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(155,170,220,0.08) 1px, transparent 1px)',
              backgroundSize: '56px 56px',
              maskImage:
                  'radial-gradient(ellipse at center, black 0%, transparent 72%)',
            }}
        />

        <div className="relative flex flex-col items-center px-6">
          {/* Abstract Astra signal mark: precise rings, not a logo or generic spinner. */}
          <div className="relative grid h-[124px] w-[124px] place-items-center">
            <div className="absolute inset-[5px] rounded-full border border-white/[0.055]" />
            <div className="absolute inset-[15px] rounded-full border border-[#7771F0]/20" />
            <div className="absolute inset-[25px] rounded-full border border-dashed border-[#7DE3FF]/20 als-loader-drift" />

            {/* Broken orbit arcs */}
            <svg
                viewBox="0 0 124 124"
                className="absolute inset-0 h-full w-full als-loader-rotate"
                fill="none"
                aria-hidden="true"
            >
              <circle
                  cx="62"
                  cy="62"
                  r="55"
                  stroke="url(#astraOrbit)"
                  strokeWidth="1.25"
                  strokeLinecap="round"
                  strokeDasharray="92 28 34 192"
              />
              <circle
                  cx="62"
                  cy="62"
                  r="43"
                  stroke="#7DE3FF"
                  strokeOpacity=".24"
                  strokeWidth="1"
                  strokeDasharray="2 7"
              />
              <defs>
                <linearGradient id="astraOrbit" x1="7" y1="8" x2="116" y2="116">
                  <stop stopColor="#7DE3FF" />
                  <stop offset=".48" stopColor="#7771F0" />
                  <stop offset="1" stopColor="#7771F0" stopOpacity="0" />
                </linearGradient>
              </defs>
            </svg>

            {/* Small moving signal nodes */}
            <span className="absolute left-[13px] top-[29px] h-[5px] w-[5px] rounded-full bg-[#7DE3FF] shadow-[0_0_12px_rgba(125,227,255,0.8)] als-loader-node-one" />
            <span className="absolute bottom-[18px] right-[22px] h-1.5 w-1.5 rounded-full bg-[#8B85FF] shadow-[0_0_10px_rgba(119,113,240,0.8)] als-loader-node-two" />

            {/* Core */}
            <div className="relative grid h-[48px] w-[48px] place-items-center rounded-[17px] border border-[#9B96FF]/25 bg-[linear-gradient(145deg,rgba(102,96,220,0.24),rgba(22,27,51,0.88))] shadow-[0_0_34px_rgba(75,70,200,0.2),inset_0_1px_0_rgba(255,255,255,0.12)]">
              <div className="absolute inset-[5px] rounded-[12px] border border-white/[0.06]" />
              <svg
                  viewBox="0 0 32 32"
                  className="relative h-[25px] w-[25px]"
                  fill="none"
                  aria-hidden="true"
              >
                <path
                    d="M16 3.8 19.1 12.9 28.2 16 19.1 19.1 16 28.2 12.9 19.1 3.8 16 12.9 12.9 16 3.8Z"
                    stroke="url(#astraCore)"
                    strokeWidth="1.65"
                    strokeLinejoin="round"
                />
                <path
                    d="M16 10.1 18 14 21.9 16 18 18 16 21.9 14 18 10.1 16 14 14 16 10.1Z"
                    fill="#DDFBFF"
                    fillOpacity=".9"
                />
                <defs>
                  <linearGradient id="astraCore" x1="5" y1="5" x2="27" y2="27">
                    <stop stopColor="#DDFBFF" />
                    <stop offset=".52" stopColor="#8D87FF" />
                    <stop offset="1" stopColor="#7DE3FF" />
                  </linearGradient>
                </defs>
              </svg>
            </div>
          </div>

          <div className="mt-8 flex flex-col items-center text-center">
            <div className="flex items-center gap-2">
                        <span className="text-[11px] font-semibold uppercase tracking-[0.42em] text-[#E4E7FF]">
                            ASTRA
                        </span>
              <span className="h-1 w-1 rounded-full bg-[#7DE3FF] shadow-[0_0_8px_rgba(125,227,255,0.8)]" />
            </div>
            <p className="mt-2 text-[13px] font-medium tracking-[0.01em] text-[#AEB8D4]">
              Dashboard wird vorbereitet
            </p>
            <p className="mt-1 text-[11px] text-[#687493]">
              Einen Moment bitte
            </p>

            {/* Thin progress accent; intentionally indeterminate. */}
            <div className="mt-6 h-[2px] w-[116px] overflow-hidden rounded-full bg-white/[0.07]">
              <div className="h-full w-[38%] rounded-full bg-gradient-to-r from-[#4B46C8] via-[#8D87FF] to-[#7DE3FF] shadow-[0_0_9px_rgba(125,227,255,0.42)] als-loader-progress" />
            </div>
          </div>
        </div>

        <style>{`
                @keyframes astra-loader-rotate {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }
                @keyframes astra-loader-drift {
                    0%, 100% { transform: rotate(0deg) scale(1); opacity: .7; }
                    50% { transform: rotate(180deg) scale(1.035); opacity: 1; }
                }
                @keyframes astra-loader-node-one {
                    0%, 100% { transform: scale(.8); opacity: .65; }
                    50% { transform: scale(1.25); opacity: 1; }
                }
                @keyframes astra-loader-node-two {
                    0%, 100% { transform: scale(1); opacity: .5; }
                    50% { transform: scale(.65); opacity: 1; }
                }
                @keyframes astra-loader-progress {
                    0% { transform: translateX(-115%); }
                    100% { transform: translateX(300%); }
                }
                .als-loader-rotate { animation: astra-loader-rotate 12s linear infinite; }
                .als-loader-drift { animation: astra-loader-drift 9s ease-in-out infinite; }
                .als-loader-node-one { animation: astra-loader-node-one 2.4s ease-in-out infinite; }
                .als-loader-node-two { animation: astra-loader-node-two 2.8s ease-in-out infinite; }
                .als-loader-progress { animation: astra-loader-progress 1.8s cubic-bezier(.4,0,.2,1) infinite; }
                @media (prefers-reduced-motion: reduce) {
                    .als-loader-rotate, .als-loader-drift, .als-loader-node-one,
                    .als-loader-node-two, .als-loader-progress { animation: none !important; }
                }
            `}</style>
      </div>
  );
};

export default AstraLandingLoader;
