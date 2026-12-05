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
                        'radial-gradient(ellipse at 50% 43%, rgba(75,70,200,0.19) 0%, transparent 39%), radial-gradient(ellipse at 78% 68%, rgba(125,227,255,0.085) 0%, transparent 36%), radial-gradient(ellipse at 18% 22%, rgba(75,70,200,0.10) 0%, transparent 32%)',
                }}
            />
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -z-10 opacity-[0.14]"
                style={{
                    backgroundImage:
                        'linear-gradient(rgba(155,170,220,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(155,170,220,0.08) 1px, transparent 1px)',
                    backgroundSize: '64px 64px',
                    maskImage:
                        'radial-gradient(ellipse at center, black 0%, transparent 74%)',
                }}
            />

            <div className="relative flex flex-col items-center px-6">
                {/* Enlarged Astra signal mark with crisp vector geometry. */}
                <div className="relative grid h-[176px] w-[176px] place-items-center sm:h-[196px] sm:w-[196px]">
                    <div className="absolute inset-[7px] rounded-full border border-white/[0.065]" />
                    <div className="absolute inset-[21px] rounded-full border border-[#7771F0]/25" />
                    <div className="absolute inset-[37px] rounded-full border border-dashed border-[#7DE3FF]/25 als-loader-drift" />

                    <svg
                        viewBox="0 0 196 196"
                        className="absolute inset-0 h-full w-full als-loader-rotate"
                        fill="none"
                        aria-hidden="true"
                    >
                        <circle
                            cx="98"
                            cy="98"
                            r="88"
                            stroke="url(#astraOrbit)"
                            strokeWidth="1.7"
                            strokeLinecap="round"
                            strokeDasharray="148 42 54 310"
                        />
                        <circle
                            cx="98"
                            cy="98"
                            r="69"
                            stroke="#7DE3FF"
                            strokeOpacity=".27"
                            strokeWidth="1.35"
                            strokeDasharray="2.5 9"
                        />
                        <defs>
                            <linearGradient id="astraOrbit" x1="10" y1="10" x2="186" y2="186">
                                <stop stopColor="#7DE3FF" />
                                <stop offset=".48" stopColor="#7771F0" />
                                <stop offset="1" stopColor="#7771F0" stopOpacity="0" />
                            </linearGradient>
                        </defs>
                    </svg>

                    <span className="absolute left-[22px] top-[43px] h-[7px] w-[7px] rounded-full bg-[#7DE3FF] shadow-[0_0_16px_rgba(125,227,255,0.85)] als-loader-node-one" />
                    <span className="absolute bottom-[29px] right-[34px] h-2 w-2 rounded-full bg-[#8B85FF] shadow-[0_0_14px_rgba(119,113,240,0.85)] als-loader-node-two" />

                    <div className="relative grid h-[70px] w-[70px] place-items-center rounded-[23px] border border-[#9B96FF]/30 bg-[linear-gradient(145deg,rgba(102,96,220,0.27),rgba(22,27,51,0.9))] shadow-[0_0_48px_rgba(75,70,200,0.24),inset_0_1px_0_rgba(255,255,255,0.14)] sm:h-[78px] sm:w-[78px]">
                        <div className="absolute inset-[7px] rounded-[17px] border border-white/[0.07]" />
                        <svg
                            viewBox="0 0 32 32"
                            className="relative h-[38px] w-[38px] sm:h-[42px] sm:w-[42px]"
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
                                fillOpacity=".94"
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

                <div className="mt-10 flex flex-col items-center text-center sm:mt-12">
                    <div className="flex items-center gap-3">
            <span className="text-[14px] font-semibold uppercase tracking-[0.48em] text-[#E4E7FF] sm:text-[16px]">
              ASTRA
            </span>
                        <span className="h-[5px] w-[5px] rounded-full bg-[#7DE3FF] shadow-[0_0_10px_rgba(125,227,255,0.8)]" />
                    </div>
                    <p className="mt-3 text-[16px] font-medium tracking-[0.015em] text-[#C0C9E2] sm:text-[18px]">
                        Dashboard wird vorbereitet
                    </p>
                    <p className="mt-2 text-[13px] text-[#7D89A8] sm:text-[14px]">
                        Einen Moment bitte
                    </p>

                    <div className="mt-8 h-[3px] w-[156px] overflow-hidden rounded-full bg-white/[0.08] sm:mt-9 sm:w-[176px]">
                        <div className="h-full w-[38%] rounded-full bg-gradient-to-r from-[#4B46C8] via-[#8D87FF] to-[#7DE3FF] shadow-[0_0_11px_rgba(125,227,255,0.48)] als-loader-progress" />
                    </div>
                </div>
            </div>

            <style>{`
        @keyframes astra-loader-rotate {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes astra-loader-drift {
          0%, 100% { transform: rotate(0deg) scale(1); opacity: .68; }
          50% { transform: rotate(180deg) scale(1.045); opacity: 1; }
        }
        @keyframes astra-loader-node-one {
          0%, 100% { transform: scale(.78); opacity: .62; }
          50% { transform: scale(1.3); opacity: 1; }
        }
        @keyframes astra-loader-node-two {
          0%, 100% { transform: scale(1); opacity: .48; }
          50% { transform: scale(.62); opacity: 1; }
        }
        @keyframes astra-loader-progress {
          0% { transform: translateX(-115%); }
          100% { transform: translateX(300%); }
        }
        .als-loader-rotate { animation: astra-loader-rotate 10s linear infinite; }
        .als-loader-drift { animation: astra-loader-drift 7.5s ease-in-out infinite; }
        .als-loader-node-one { animation: astra-loader-node-one 2.1s ease-in-out infinite; }
        .als-loader-node-two { animation: astra-loader-node-two 2.5s ease-in-out infinite; }
        .als-loader-progress { animation: astra-loader-progress 1.65s cubic-bezier(.4,0,.2,1) infinite; }
        @media (prefers-reduced-motion: reduce) {
          .als-loader-rotate, .als-loader-drift, .als-loader-node-one,
          .als-loader-node-two, .als-loader-progress { animation: none !important; }
        }
      `}</style>
        </div>
    );
};

export default AstraLandingLoader;
