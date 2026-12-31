
import React from 'react';
import astraLogo from '@/assets/Idee_2_blau.jpg';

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
            {/* Background */}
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

                {/* ASTRA LOGO + ORBIT */}
                <div className="relative grid h-[176px] w-[176px] place-items-center sm:h-[196px] sm:w-[196px]">

                    {/* Outer rings */}
                    <div className="absolute inset-[7px] rounded-full border border-white/[0.065]" />

                    <div className="absolute inset-[21px] rounded-full border border-[#7771F0]/25" />

                    <div className="absolute inset-[37px] rounded-full border border-dashed border-[#7DE3FF]/25 als-loader-drift" />

                    {/* Rotating orbit */}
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
                            <linearGradient
                                id="astraOrbit"
                                x1="10"
                                y1="10"
                                x2="186"
                                y2="186"
                            >
                                <stop stopColor="#7DE3FF" />
                                <stop offset=".48" stopColor="#7771F0" />
                                <stop offset="1" stopColor="#7771F0" stopOpacity="0" />
                            </linearGradient>
                        </defs>
                    </svg>

                    {/* Orbit particles */}
                    <span className="absolute left-[22px] top-[43px] h-[7px] w-[7px] rounded-full bg-[#7DE3FF] shadow-[0_0_16px_rgba(125,227,255,0.85)] als-loader-node-one" />

                    <span className="absolute bottom-[29px] right-[34px] h-2 w-2 rounded-full bg-[#8B85FF] shadow-[0_0_14px_rgba(119,113,240,0.85)] als-loader-node-two" />

                    {/* REAL ASTRA LOGO */}
                    <div className="relative grid h-[88px] w-[88px] place-items-center overflow-hidden rounded-[24px] border border-[#9B96FF]/40 bg-[#080F25] shadow-[0_0_48px_rgba(75,70,200,0.32),0_0_18px_rgba(125,227,255,0.12),inset_0_1px_0_rgba(255,255,255,0.14)] sm:h-[96px] sm:w-[96px]">

                        <div className="pointer-events-none absolute inset-0 rounded-[24px] ring-1 ring-inset ring-white/10" />

                        <img
                            src={astraLogo}
                            alt=""
                            draggable={false}
                            className="h-full w-full object-cover"
                        />

                        {/* Subtle logo glow */}
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 rounded-[24px]"
                            style={{
                                background:
                                    'linear-gradient(145deg, rgba(125,227,255,0.10), transparent 45%, rgba(75,70,200,0.12))',
                            }}
                        />
                    </div>
                </div>

                {/* LOADING TEXT */}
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

                    {/* Loading bar */}
                    <div className="mt-8 h-[3px] w-[156px] overflow-hidden rounded-full bg-white/[0.08] sm:mt-9 sm:w-[176px]">
                        <div className="h-full w-[38%] rounded-full bg-gradient-to-r from-[#4B46C8] via-[#8D87FF] to-[#7DE3FF] shadow-[0_0_11px_rgba(125,227,255,0.48)] als-loader-progress" />
                    </div>
                </div>
            </div>

            {/* ANIMATIONS */}
            <style>{`
                @keyframes astra-loader-rotate {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }

                @keyframes astra-loader-drift {
                    0%, 100% {
                        transform: rotate(0deg) scale(1);
                        opacity: .68;
                    }
                    50% {
                        transform: rotate(180deg) scale(1.045);
                        opacity: 1;
                    }
                }

                @keyframes astra-loader-node-one {
                    0%, 100% {
                        transform: scale(.78);
                        opacity: .62;
                    }
                    50% {
                        transform: scale(1.3);
                        opacity: 1;
                    }
                }

                @keyframes astra-loader-node-two {
                    0%, 100% {
                        transform: scale(1);
                        opacity: .48;
                    }
                    50% {
                        transform: scale(.62);
                        opacity: 1;
                    }
                }

                @keyframes astra-loader-progress {
                    0% { transform: translateX(-115%); }
                    100% { transform: translateX(300%); }
                }

                .als-loader-rotate {
                    animation: astra-loader-rotate 10s linear infinite;
                }

                .als-loader-drift {
                    animation: astra-loader-drift 7.5s ease-in-out infinite;
                }

                .als-loader-node-one {
                    animation: astra-loader-node-one 2.1s ease-in-out infinite;
                }

                .als-loader-node-two {
                    animation: astra-loader-node-two 2.5s ease-in-out infinite;
                }

                .als-loader-progress {
                    animation: astra-loader-progress 1.65s cubic-bezier(.4,0,.2,1) infinite;
                }

                @media (prefers-reduced-motion: reduce) {
                    .als-loader-rotate,
                    .als-loader-drift,
                    .als-loader-node-one,
                    .als-loader-node-two,
                    .als-loader-progress {
                        animation: none !important;
                    }
                }
            `}</style>
        </div>
    );
};

export default AstraLandingLoader;
