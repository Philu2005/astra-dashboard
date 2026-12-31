import {
    ArrowRight, ArrowUpRight, Check, ChevronDown, ChevronRight,
    Shield, Ticket, Zap, Trophy, UserPlus, Bell, Coins, Gamepad2,
    HardDrive, Monitor, Settings, MessageSquare, Bot, Layout, Users,
    Activity, Sparkles, Globe2, Lock, ChartNoAxesCombined, Cpu,
    Clock3, Terminal, Star, CircleCheck, Command, Layers3,
    Gauge, Radio, Heart, WandSparkles
} from 'lucide-react';
import { useState, useEffect, useRef, type ReactNode, type CSSProperties } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { SharedNavbar } from '@/components/SharedNavbar';
import { cn } from '@/lib/utils';
import { ctaLinks } from '@/lib/landing-content';
import { LandingFooter } from '@/components/landing/LandingFooter';
import { AstraLandingLoader } from '@/components/landing/AstraLandingLoader';
import AstraLogo from '@/assets/Idee_2_blau.jpg';

const A = {
    purple: '#4b46c8',
    cyan: '#7de3ff',
    bg: '#070912',
};

const buttonPrimary =
    'group inline-flex items-center justify-center gap-2 rounded-xl border border-[#7068e2] bg-[#4b46c8] px-6 py-3.5 text-sm font-semibold text-white shadow-[0_8px_35px_rgba(75,70,200,0.25)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#928cff] hover:bg-[#5a54d4] hover:shadow-[0_12px_40px_rgba(75,70,200,0.4)]';

const buttonSecondary =
    'inline-flex items-center justify-center gap-2 rounded-xl border border-white/[0.10] bg-white/[0.035] px-6 py-3.5 text-sm font-semibold text-[#d0d6ec] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#7de3ff]/30 hover:bg-white/[0.07]';

const Section = ({
                     children,
                     id,
                     className,
                 }: {
    children: ReactNode;
    id?: string;
    className?: string;
}) => (
    <section id={id} className={cn('relative py-20 sm:py-28', className)}>
        {children}
    </section>
);

const Container = ({ children, className }: {
    children: ReactNode;
    className?: string;
}) => (
    <div className={cn('mx-auto w-full max-w-[1200px] px-5 sm:px-7 lg:px-8', className)}>
        {children}
    </div>
);

const Eyebrow = ({ children }: { children: ReactNode }) => (
    <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#7de3ff]/15 bg-[#7de3ff]/[0.055] px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#7de3ff]">
    <span className="relative flex h-2 w-2">
      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#7de3ff] opacity-40" />
      <span className="relative inline-flex h-2 w-2 rounded-full bg-[#7de3ff]" />
    </span>
        {children}
    </div>
);

const GradientText = ({ children }: { children: ReactNode }) => (
    <span className="bg-gradient-to-r from-[#8580ff] via-[#716cf0] to-[#7de3ff] bg-clip-text text-transparent">
    {children}
  </span>
);

const SectionHeading = ({
                            eyebrow,
                            title,
                            description,
                        }: {
    eyebrow: string;
    title: ReactNode;
    description: string;
}) => (
    <div className="mx-auto max-w-2xl text-center">
        <Eyebrow>{eyebrow}</Eyebrow>
        <h2 className="text-[clamp(2rem,4vw,3.15rem)] font-bold leading-[1.12] tracking-[-0.045em] text-white">
            {title}
        </h2>
        <p className="mx-auto mt-5 max-w-xl text-[15px] leading-7 text-[#929bb8] sm:text-base">
            {description}
        </p>
    </div>
);

/* ─────────────────────────────────────────────
   SVG ILLUSTRATIONS
───────────────────────────────────────────── */

const AstraOrb = () => (
    <svg
        viewBox="0 0 500 450"
        fill="none"
        className="astra-orb h-full w-full"
        aria-hidden="true"
        preserveAspectRatio="xMidYMid meet"
        shapeRendering="geometricPrecision"
        xmlns="http://www.w3.org/2000/svg"
    >
        <defs>
            <radialGradient id="orbGlow">
                <stop stopColor="#746DFF" stopOpacity=".34" />
                <stop offset="1" stopColor="#4B46C8" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="orbStroke" x1="90" y1="50" x2="410" y2="400">
                <stop stopColor="#A39EFF" />
                <stop offset=".5" stopColor="#4B46C8" />
                <stop offset="1" stopColor="#7DE3FF" />
            </linearGradient>
            <linearGradient id="orbFill" x1="160" y1="100" x2="350" y2="360">
                <stop stopColor="#292765" />
                <stop offset="1" stopColor="#10152D" />
            </linearGradient>
            <filter id="orbBlur" x="-35%" y="-35%" width="170%" height="170%">
                <feGaussianBlur stdDeviation="22" />
            </filter>
            <filter id="orbCoreGlow" x="-200%" y="-200%" width="500%" height="500%">
                <feGaussianBlur stdDeviation="8" />
            </filter>
        </defs>

        {/* Soft ambient glow */}
        <circle cx="250" cy="220" r="180" fill="url(#orbGlow)" filter="url(#orbBlur)" />

        {/* Rotating orbital rings */}
        <g className="astra-orb-ring astra-orb-ring-one">
            <ellipse
                cx="250"
                cy="225"
                rx="202"
                ry="76"
                stroke="#7DE3FF"
                strokeOpacity=".28"
                strokeWidth="1.25"
                vectorEffect="non-scaling-stroke"
                transform="rotate(-27 250 225)"
            />
        </g>
        <g className="astra-orb-ring astra-orb-ring-two">
            <ellipse
                cx="250"
                cy="225"
                rx="202"
                ry="76"
                stroke="#817BFF"
                strokeOpacity=".38"
                strokeWidth="1.25"
                vectorEffect="non-scaling-stroke"
                transform="rotate(42 250 225)"
            />
        </g>
        <circle
            className="astra-orb-dashed-ring"
            cx="250"
            cy="225"
            r="130"
            stroke="url(#orbStroke)"
            strokeOpacity=".65"
            strokeWidth="1.2"
            strokeDasharray="3 9"
            vectorEffect="non-scaling-stroke"
        />

        {/* Main orb */}
        <path
            className="astra-orb-shell"
            d="M250 92C323 92 383 152 383 225S323 358 250 358 117 298 117 225 177 92 250 92Z"
            fill="url(#orbFill)"
            stroke="url(#orbStroke)"
            strokeWidth="1.7"
            vectorEffect="non-scaling-stroke"
        />

        {/* Branded center: the real Astra logo, framed by a soft energy halo */}
        <circle className="astra-orb-logo-halo" cx="250" cy="225" r="78" fill="#4B46C8" fillOpacity=".24" filter="url(#orbCoreGlow)" />
        <circle className="astra-orb-logo-aura" cx="250" cy="225" r="70" stroke="#7DE3FF" strokeOpacity=".34" strokeWidth="1.2" strokeDasharray="2 8" />
        <circle cx="250" cy="225" r="63" fill="#0B1028" fillOpacity=".88" stroke="#8B85FF" strokeOpacity=".42" strokeWidth="1.2" />
        <defs>
            <clipPath id="astra-orb-logo-clip">
                <circle cx="250" cy="225" r="62" />
            </clipPath>
        </defs>
        <image
            className="astra-orb-logo"
            href={AstraLogo}
            x="188"
            y="163"
            width="124"
            height="124"
            preserveAspectRatio="xMidYMid meet"
            clipPath="url(#astra-orb-logo-clip)"
        />

        {/* Orbiting particles */}
        <g className="astra-orbit-particle astra-orbit-particle-one">
            <circle cx="75" cy="145" r="5" fill="#7DE3FF" />
            <path d="M75 145L95 132" stroke="#7DE3FF" strokeOpacity=".58" strokeWidth="1.2" />
        </g>
        <g className="astra-orbit-particle astra-orbit-particle-two">
            <circle cx="416" cy="160" r="4" fill="#8A83FF" />
        </g>
        <g className="astra-orbit-particle astra-orbit-particle-three">
            <circle cx="390" cy="340" r="5" fill="#7DE3FF" />
            <path d="M390 340L365 325" stroke="#7DE3FF" strokeOpacity=".58" strokeWidth="1.2" />
        </g>
        <g className="astra-orbit-particle astra-orbit-particle-four">
            <circle cx="110" cy="335" r="3" fill="#8A83FF" />
        </g>

        {/* Floating stars */}
        <path
            className="astra-orb-star astra-orb-star-one"
            d="M350 85L354 97L366 101L354 105L350 117L346 105L334 101L346 97L350 85Z"
            fill="#7DE3FF"
        />
        <path
            className="astra-orb-star astra-orb-star-two"
            d="M120 260L123 269L132 272L123 275L120 284L117 275L108 272L117 269L120 260Z"
            fill="#8C85FF"
        />

        {/* Floating status card */}
        <g className="astra-orb-status-card">
            <rect
                x="317"
                y="286"
                width="100"
                height="42"
                rx="11"
                fill="#10152D"
                stroke="#7DE3FF"
                strokeOpacity=".48"
                strokeWidth="1.2"
                vectorEffect="non-scaling-stroke"
            />
            <circle cx="333" cy="307" r="4" fill="#7DE3FF" />
            <path
                d="M345 302H398M345 310H381"
                stroke="#B6C2E8"
                strokeOpacity=".78"
                strokeWidth="3"
                strokeLinecap="round"
            />
        </g>
    </svg>
);

const MiniSpark = () => (
    <svg viewBox="0 0 80 80" fill="none" className="h-full w-full" preserveAspectRatio="xMidYMid meet" shapeRendering="geometricPrecision">
        <path d="M40 5L47 31L73 40L47 49L40 75L33 49L7 40L33 31L40 5Z" fill="#7DE3FF" fillOpacity=".18" stroke="#7DE3FF" strokeWidth="1.5" />
        <circle cx="40" cy="40" r="7" fill="#7DE3FF" />
        <path d="M65 8L67 15L74 17L67 19L65 26L63 19L56 17L63 15L65 8Z" fill="#A39EFF" />
    </svg>
);

/* ─────────────────────────────────────────────
   SERVER CAROUSEL
───────────────────────────────────────────── */

interface CarouselServer {
    name: string;
    members: string;
    icon: string | null;
    color: string;
    id?: string;
}

const FALLBACK_SERVERS: CarouselServer[] = [
    { name: 'Nexus Gaming', members: '12,8 Tsd.', color: '#5865F2', icon: null },
    { name: 'Pixel Paradise', members: '8,2 Tsd.', color: '#D46CFF', icon: null },
    { name: 'Code Collective', members: '4.640', color: '#45BFCF', icon: null },
    { name: 'Night Owls', members: '6,1 Tsd.', color: '#DCA65F', icon: null },
    { name: 'Creator Space', members: '9,4 Tsd.', color: '#E47C9E', icon: null },
    { name: 'Beyond Reality', members: '15,2 Tsd.', color: '#56A8E8', icon: null },
    { name: 'Chill Room', members: '10,4 Tsd.', color: '#8B7CF6', icon: null },
    { name: 'Street Café', members: '2.958', color: '#B58BFF', icon: null },
];

const CARD_COLORS = ['#5865F2', '#D46CFF', '#45BFCF', '#DCA65F', '#E47C9E', '#56A8E8', '#8B7CF6', '#B58BFF'];

function formatMemberCount(count: number | undefined | null): string {
    if (!count) return '–';
    if (count >= 1000) return `${(count / 1000).toFixed(1).replace('.', ',')} Tsd.`;
    return count.toLocaleString('de-DE');
}

function discordIconUrl(serverId: string, iconHash: string | null): string {
    if (!iconHash) return '';

    const value = iconHash.trim();
    if (!value) return '';

    // Falls bereits eine URL übergeben wurde, die einen Hash enthält
    const cdnMatch = value.match(
        /\/icons\/([^/]+)\/([^/?#]+)(?:\.(?:gif|webp|png|jpe?g))?(?:[?#].*)?$/i
    );

    const resolvedServerId = cdnMatch?.[1] ?? serverId;
    let rawHash = cdnMatch?.[2] ?? value.split(/[?#]/, 1)[0].replace(/\.(?:gif|webp|png|jpe?g)$/i, '');
    
    // Falls im rawHash noch Verzeichnispfade stecken (wenn kein cdnMatch aber Pfad-ähnlicher String)
    if (rawHash.includes('/')) {
        const parts = rawHash.split('/');
        rawHash = parts[parts.length - 1];
    }

    // Discord animierte Icons fangen mit a_ an
    const isAnimated = rawHash.startsWith('a_');
    const extension = isAnimated ? 'gif' : 'webp';

    // Wir entfernen eventuelle Query-Parameter, um sauber neu zu generieren
    return `https://cdn.discordapp.com/icons/${resolvedServerId}/${rawHash}.${extension}?size=128&quality=lossless${isAnimated ? '&format=gif' : ''}`;
}

const ServerCard = ({ server }: { server: CarouselServer }) => (
    <article
        className="server-card group relative flex h-[112px] w-[292px] shrink-0 items-center gap-4 overflow-hidden rounded-[20px] border border-white/[0.085] bg-[#101426]/90 px-4 shadow-[0_12px_34px_rgba(0,0,0,0.22)] backdrop-blur-xl transition-all duration-500 sm:h-[122px] sm:w-[326px] sm:gap-4 sm:px-5"
        style={{ '--server-accent': server.color } as CSSProperties}
    >
        <div className="server-card-glow pointer-events-none absolute -right-10 -top-14 h-36 w-36 rounded-full opacity-[0.12] blur-[42px] transition-all duration-700 group-hover:opacity-35" />
        <div className="server-card-sheen pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

        <div className="relative z-10 flex h-[58px] w-[58px] shrink-0 items-center justify-center overflow-hidden rounded-[18px] border border-white/[0.14] bg-[#171b30] shadow-[0_8px_24px_rgba(0,0,0,0.3)] transition-colors duration-300 sm:h-[64px] sm:w-[64px]">
            <div className="absolute inset-0 opacity-80" style={{ background: `radial-gradient(circle at 30% 20%, ${server.color} 0%, #171b30 78%)` }} />
            {server.id && server.icon ? (
                    <img
                        src={discordIconUrl(server.id, server.icon)}
                        alt={`${server.name} Server-Icon`}
                        className="relative h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                        loading="lazy"
                        key={server.icon} // Key hilft React beim Re-Rendering bei Icon-Wechsel
                    />
            ) : (
                <span className="relative text-2xl font-black tracking-tight text-white/90">{server.name.charAt(0).toUpperCase()}</span>
            )}
            <span className="pointer-events-none absolute inset-0 rounded-[18px] ring-1 ring-inset ring-white/10" />
        </div>

        <div className="relative z-10 min-w-0 flex-1">
            <div className="mb-2 flex items-center gap-2">
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#7de3ff] shadow-[0_0_9px_rgba(125,227,255,0.8)]" />
                <span className="text-[9px] font-bold uppercase tracking-[0.17em] text-[#7f8aa9]">Discord Community</span>
            </div>
            <p className="truncate text-[14px] font-bold tracking-[-0.025em] text-[#f4f6ff] transition-colors duration-300 group-hover:text-white sm:text-[15px]">{server.name}</p>
            <div className="mt-2.5 flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.075] bg-white/[0.045] px-2 py-1 text-[11px] font-semibold tabular-nums text-[#b8c2df]">
            <Users className="h-3 w-3 text-[#7de3ff]" />
              {server.members}
              <span className="font-medium text-[#7884a4]">Mitglieder</span>
          </span>
            </div>
        </div>

        <div className="pointer-events-none absolute bottom-0 left-5 right-5 h-px bg-gradient-to-r from-transparent via-white/[0.12] to-transparent" />
    </article>
);
const ServerCarousel = () => {
    const [servers, setServers] = useState<CarouselServer[]>(FALLBACK_SERVERS);

    useEffect(() => {
        let cancelled = false;
        fetch('/api/servers/public')
            .then((res) => (res.ok ? res.json() : Promise.reject(res)))
            .then((data) => {
                if (cancelled) return;
                const list: CarouselServer[] = (data.servers ?? data ?? [])
                    .filter((s: any) => s?.name)
                    .map((s: any, i: number) => ({
                        id: String(s.id ?? ''),
                        name: s.name,
                        members: formatMemberCount(s.member_count ?? s.memberCount ?? s.approximate_member_count),
                        icon: s.icon ?? null,
                        color: CARD_COLORS[i % CARD_COLORS.length],
                    }));
                if (list.length >= 4) setServers(list);
            })
            .catch(() => { /* Fallback bleibt aktiv */ });
        return () => { cancelled = true; };
    }, []);

    return (
        <div className="relative mt-12 space-y-3 overflow-hidden py-3 sm:mt-16 sm:space-y-4 sm:py-4">
            <div className="pointer-events-none absolute left-1/2 top-1/2 z-0 h-48 w-[72%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#4b46c8]/[0.10] blur-[90px]" />
            <div className="pointer-events-none absolute inset-y-0 left-0 z-20 w-8 bg-gradient-to-r from-[#070912] to-transparent sm:w-20" />
            <div className="pointer-events-none absolute inset-y-0 right-0 z-20 w-8 bg-gradient-to-l from-[#070912] to-transparent sm:w-20" />
            <div className="server-marquee">
                <div className="server-track server-track-right">
                    {[...servers, ...servers].map((server, i) => <ServerCard key={`top-${server.name}-${i}`} server={server} />)}
                </div>
            </div>
            <div className="server-marquee">
                <div className="server-track server-track-left">
                    {[...servers.slice().reverse(), ...servers.slice().reverse()].map((server, i) => <ServerCard key={`bottom-${server.name}-${i}`} server={server} />)}
                </div>
            </div>
        </div>
    );
};

/* ─────────────────────────────────────────────
   HERO
───────────────────────────────────────────── */

const HeroSection = ({ authenticated }: { authenticated: boolean }) => (
    <section className="relative isolate overflow-hidden pb-12 pt-16 sm:pb-20 sm:pt-24 lg:pb-24 lg:pt-28">
        <div className="pointer-events-none absolute -left-48 top-0 h-[500px] w-[500px] rounded-full bg-[#4b46c8]/[0.13] blur-[120px]" />
        <div className="pointer-events-none absolute -right-32 top-20 h-[450px] w-[450px] rounded-full bg-[#7de3ff]/[0.07] blur-[120px]" />

        <Container className="relative">
            <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_.95fr] lg:gap-6">
                <div className="relative z-10">
                    <Eyebrow>Dein Discord. Deine Kontrolle.</Eyebrow>

                    <h1 className="max-w-[720px] text-[clamp(2.9rem,6.2vw,5.25rem)] font-bold leading-[1.04] tracking-[-0.065em] text-white">
                        Dein Server.
                        <br />
                        <GradientText>Deine Regeln.</GradientText>
                        <br />
                        <span className="text-white">Dein Astra.</span>
                    </h1>

                    <p className="mt-7 max-w-[570px] text-base leading-8 text-[#a1aac6] sm:text-lg">
                        Mehr als nur ein Discord-Bot. Astra vereint Moderation,
                        Support, Community und Automatisierung in einem zentralen
                        System – damit du dich auf das konzentrieren kannst, was
                        wirklich zählt: deine Community.
                    </p>

                    <div className="mt-9 flex flex-wrap gap-3">
                        <a href={ctaLinks.invite} className={buttonPrimary}>
                            Astra hinzufügen
                            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                        </a>
                        <a href={ctaLinks.dashboard} className={buttonSecondary}>
                            <Layout className="h-4 w-4" />
                            Dashboard entdecken
                        </a>
                    </div>

                    <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-xs text-[#8d96b2]">
                        {['Kostenlos nutzbar', 'Zentrale Verwaltung', 'Aktive Entwicklung'].map(item => (
                            <span key={item} className="flex items-center gap-2">
                <Check className="h-3.5 w-3.5 text-[#7de3ff]" />
                                {item}
              </span>
                        ))}
                    </div>
                </div>

                <div className="relative mx-auto flex aspect-square w-full max-w-[510px] items-center justify-center">
                    <div className="absolute inset-[8%] rounded-full border border-[#4b46c8]/20" />
                    <div className="absolute inset-[17%] rounded-full border border-dashed border-[#7de3ff]/20" />
                    <div className="absolute inset-[26%] rounded-full bg-[#4b46c8]/10 blur-[65px]" />

                    <div className="relative z-10 h-full w-full">
                        <AstraOrb />
                    </div>

                    <div className="absolute left-0 top-[23%] z-20 rounded-xl border border-white/10 bg-[#11152a]/90 p-3 shadow-xl backdrop-blur-xl">
                        <div className="flex items-center gap-2.5">
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#4b46c8]/25 text-[#a49fff]">
                                <Shield className="h-4 w-4" />
                            </div>
                            <div>
                                <p className="text-[11px] font-semibold text-white">Moderation aktiv</p>
                                <p className="text-[9px] text-[#8993af]">Automatische Überwachung</p>
                            </div>
                            <span className="ml-1 h-2 w-2 rounded-full bg-emerald-400" />
                        </div>
                    </div>

                    <div className="absolute bottom-[18%] right-0 z-20 rounded-xl border border-white/10 bg-[#11152a]/90 p-3 shadow-xl backdrop-blur-xl">
                        <div className="flex items-center gap-2.5">
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#7de3ff]/10 text-[#7de3ff]">
                                <Activity className="h-4 w-4" />
                            </div>
                            <div>
                                <p className="text-[11px] font-semibold text-white">Alles im Überblick</p>
                                <p className="text-[9px] text-[#8993af]">Ein Dashboard. Viele Möglichkeiten.</p>
                            </div>
                        </div>
                    </div>

                    <div className="absolute right-[13%] top-[12%] h-10 w-10 opacity-70">
                        <MiniSpark />
                    </div>
                </div>
            </div>

            <div className="mt-20 border-t border-white/[0.07] pt-7">
                <div className="flex flex-col items-center justify-between gap-5 sm:flex-row">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-[.17em] text-[#7983a1]">
                            Ein System. Viele Möglichkeiten.
                        </p>
                        <p className="mt-1 text-sm text-[#b3bdd8]">
                            Alles Wichtige für deinen Discord-Server.
                        </p>
                    </div>
                    <div className="flex flex-wrap justify-center gap-x-7 gap-y-3">
                        {[
                            [Shield, 'Moderation'],
                            [Ticket, 'Support'],
                            [Trophy, 'Levelsystem'],
                            [Zap, 'Automatisierung'],
                        ].map(([Icon, name]: any) => (
                            <span key={name} className="flex items-center gap-2 text-xs font-medium text-[#a3acc7]">
                <Icon className="h-4 w-4 text-[#7de3ff]" />
                                {name}
              </span>
                        ))}
                    </div>
                </div>
            </div>
        </Container>
    </section>
);

/* ─────────────────────────────────────────────
   SERVER SHOWCASE
───────────────────────────────────────────── */

const ServerShowcase = () => (
    <Section className="overflow-hidden py-16 sm:py-24">
        <Container>
            <div className="flex flex-col items-center text-center">
                <h2 className="max-w-4xl text-[clamp(1.9rem,4vw,3rem)] font-extrabold leading-[1.13] tracking-[-0.055em] text-[#f4f4f5]">
                    Für jede Community. <span className="text-[#a7a9b0]">Für deinen Discord.</span>
                    <br className="hidden sm:block" />
                    <GradientText>Ein Zuhause für deinen Server.</GradientText>
                </h2>
                <p className="mt-5 max-w-2xl text-sm leading-7 text-[#929bb8] sm:text-base">
                    Ob Gaming, Creator oder Community: Astra bringt die Funktionen mit,
                    die deinen Discord-Server einfacher zu verwalten machen.
                </p>
            </div>
        </Container>

        <ServerCarousel />

        <Container>
            <div className="mt-9 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-xs text-[#7f89a6]">
                <span className="flex items-center gap-2"><CircleCheck className="h-4 w-4 text-[#7de3ff]" /> Zentrale Verwaltung</span>
                <span className="flex items-center gap-2"><Activity className="h-4 w-4 text-[#7de3ff]" /> Community-Übersicht</span>
                <span className="flex items-center gap-2"><Layers3 className="h-4 w-4 text-[#7de3ff]" /> Modulare Funktionen</span>
            </div>
        </Container>
    </Section>
);

/* ─────────────────────────────────────────────
   DASHBOARD PREVIEW
───────────────────────────────────────────── */

const DashboardPreview = () => {
    const bars = [35, 54, 43, 69, 51, 82, 61, 93, 72, 58, 84, 100, 74, 91];

    return (
        <div className="relative mx-auto mt-14 max-w-[1050px]">
            <div className="pointer-events-none absolute -inset-12 rounded-[50%] bg-[#4b46c8]/[0.10] blur-[100px]" />

            <div className="relative overflow-hidden rounded-2xl border border-white/[0.12] bg-[#0c1020] shadow-[0_35px_100px_rgba(0,0,0,0.45)]">
                <div className="flex h-12 items-center justify-between border-b border-white/[0.07] bg-[#11162a] px-4 sm:px-6">
                    <div className="flex items-center gap-2">
                        <div className="flex gap-1.5">
                            <span className="h-2.5 w-2.5 rounded-full bg-[#f07178]" />
                            <span className="h-2.5 w-2.5 rounded-full bg-[#e6bb65]" />
                            <span className="h-2.5 w-2.5 rounded-full bg-[#65c68b]" />
                        </div>
                        <span className="ml-3 text-[10px] font-semibold tracking-wide text-[#8992ae]">
              ASTRA / DASHBOARD
            </span>
                    </div>
                    <div className="flex items-center gap-2 rounded-lg border border-white/[0.07] bg-white/[0.03] px-3 py-1.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                        <span className="text-[9px] text-[#a5aec9]">System online</span>
                    </div>
                </div>

                <div className="grid min-h-[420px] grid-cols-[52px_1fr] sm:grid-cols-[190px_1fr]">
                    <aside className="border-r border-white/[0.06] bg-[#0a0e1c] p-2 sm:p-4">
                        <div className="mb-7 hidden items-center gap-2 sm:flex">
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#4b46c8]">
                                <Bot className="h-4 w-4 text-white" />
                            </div>
                            <span className="text-sm font-bold text-white">Astra</span>
                        </div>

                        <div className="mb-4 hidden text-[9px] font-bold uppercase tracking-[.15em] text-[#68728f] sm:block">
                            Workspace
                        </div>

                        {[
                            [Layout, 'Übersicht'],
                            [Shield, 'Moderation'],
                            [Ticket, 'Tickets'],
                            [Users, 'Community'],
                            [Settings, 'Einstellungen'],
                        ].map(([Icon, name]: any, i) => (
                            <div key={name} className={cn(
                                'mb-1 flex items-center justify-center gap-2 rounded-lg px-2 py-2.5 sm:justify-start',
                                i === 0 ? 'bg-[#4b46c8]/20 text-[#9b96ff]' : 'text-[#75809e]'
                            )}>
                                <Icon className="h-4 w-4 shrink-0" />
                                <span className="hidden text-[11px] font-medium sm:block">{name}</span>
                            </div>
                        ))}

                        <div className="mt-9 hidden text-[9px] font-bold uppercase tracking-[.15em] text-[#68728f] sm:block">
                            Dein Server
                        </div>
                        <div className="mt-3 hidden items-center gap-2 rounded-lg bg-white/[0.035] p-2 sm:flex">
                            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-[#4b46c8] to-[#7de3ff] text-xs font-bold text-white">N</div>
                            <div>
                                <p className="text-[10px] font-semibold text-[#dce3f9]">Nexus Gaming</p>
                                <p className="text-[9px] text-[#75809e]">Server ausgewählt</p>
                            </div>
                        </div>
                    </aside>

                    <main className="min-w-0 p-4 sm:p-7">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <p className="text-[9px] font-semibold uppercase tracking-[.15em] text-[#75809e]">Serverübersicht</p>
                                <h3 className="mt-1 text-lg font-bold tracking-tight text-white sm:text-2xl">Willkommen zurück.</h3>
                                <p className="mt-1 text-[10px] text-[#8490ad]">Hier findest du alles Wichtige zu deinem Server.</p>
                            </div>
                            <div className="hidden rounded-lg border border-white/[0.08] bg-white/[0.035] px-3 py-2 text-[10px] text-[#a7b0cb] sm:block">
                                Nexus Gaming <ChevronDown className="ml-2 inline h-3 w-3" />
                            </div>
                        </div>

                        <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
                            {[
                                [Users, 'Mitglieder', '12.840', '+12.5%', '#7de3ff'],
                                [Activity, 'Online', '2.416', 'Aktuell', '#34d399'],
                                [Shield, 'Moderation', 'Aktiv', 'Geschützt', '#a49aff'],
                                [Ticket, 'Tickets', '08', 'Offen', '#e7a5d0'],
                            ].map(([Icon, label, value, note, color]: any) => (
                                <div key={label} className="rounded-xl border border-white/[0.07] bg-[#12182b] p-3 sm:p-4">
                                    <div className="flex items-center justify-between">
                                        <span className="text-[9px] text-[#8993b0] sm:text-[10px]">{label}</span>
                                        <Icon className="h-4 w-4" style={{ color }} />
                                    </div>
                                    <p className="mt-3 text-lg font-bold text-white sm:text-2xl">{value}</p>
                                    <p className="mt-1 text-[9px] text-[#7de3ff]">{note}</p>
                                </div>
                            ))}
                        </div>

                        <div className="mt-4 grid grid-cols-1 gap-3 lg:grid-cols-[1.5fr_1fr]">
                            <div className="rounded-xl border border-white/[0.07] bg-[#12182b] p-4">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-xs font-semibold text-white">Server-Aktivität</p>
                                        <p className="mt-1 text-[9px] text-[#7e89a6]">Nachrichten im Zeitverlauf</p>
                                    </div>
                                    <span className="rounded-md bg-[#4b46c8]/15 px-2 py-1 text-[9px] text-[#aaa5ff]">7 Tage</span>
                                </div>

                                <div className="mt-5 flex h-[115px] items-end gap-1.5 sm:gap-2">
                                    {bars.map((height, i) => (
                                        <div key={i} className="relative flex h-full flex-1 items-end overflow-hidden rounded-t-sm bg-white/[0.025]">
                                            <div className="w-full rounded-t-sm bg-gradient-to-t from-[#4b46c8] to-[#7de3ff]"
                                                 style={{ height: `${height}%`, opacity: .55 + (i % 3) * .15 }} />
                                        </div>
                                    ))}
                                </div>
                                <div className="mt-2 flex justify-between text-[8px] text-[#65708d]">
                                    <span>Mo</span><span>Di</span><span>Mi</span><span>Do</span><span>Fr</span><span>Sa</span><span>So</span>
                                </div>
                            </div>

                            <div className="rounded-xl border border-white/[0.07] bg-[#12182b] p-4">
                                <p className="text-xs font-semibold text-white">Letzte Aktivitäten</p>
                                <div className="mt-4 space-y-4">
                                    {[
                                        [Shield, 'Automod', 'Regel angewendet', '#a49aff'],
                                        [UserPlus, 'Mitglied', 'Neuer Beitritt', '#7de3ff'],
                                        [Ticket, 'Support', 'Ticket erstellt', '#e7a5d0'],
                                    ].map(([Icon, title, desc, color]: any) => (
                                        <div key={title} className="flex items-center gap-2.5">
                                            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/[0.045]">
                                                <Icon className="h-3.5 w-3.5" style={{ color }} />
                                            </div>
                                            <div className="min-w-0">
                                                <p className="text-[10px] font-semibold text-[#dce3f9]">{title}</p>
                                                <p className="text-[9px] text-[#7985a3]">{desc}</p>
                                            </div>
                                            <span className="ml-auto text-[8px] text-[#65708d]">Jetzt</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#4b46c8]/20 bg-[#4b46c8]/[0.08] p-3">
                            <div className="flex items-center gap-2">
                                <Sparkles className="h-4 w-4 text-[#7de3ff]" />
                                <span className="text-[10px] font-medium text-[#c8d0eb]">Dein Astra Dashboard – alles an einem Ort.</span>
                            </div>
                            <span className="text-[9px] text-[#7de3ff]">Vorschau</span>
                        </div>
                    </main>
                </div>
            </div>
        </div>
    );
};

const DashboardSection = () => (
    <Section id="dashboard">
        <Container>
            <SectionHeading
                eyebrow="Das Herzstück von Astra"
                title={<>Ein Dashboard. <GradientText>Dein gesamter Server.</GradientText></>}
                description="Keine endlosen Befehle und keine unübersichtlichen Einstellungen. Verwalte deine Serverfunktionen über eine moderne, zentrale Oberfläche."
            />
            <DashboardPreview />

            <div className="mt-12 grid gap-5 sm:grid-cols-3">
                {[
                    [Command, 'Alles zentral', 'Eine Oberfläche für deine wichtigsten Serverfunktionen.'],
                    [Gauge, 'Übersichtlich', 'Wichtige Informationen und Einstellungen schnell finden.'],
                    [Lock, 'Volle Kontrolle', 'Passe die Module an deine Community an.'],
                ].map(([Icon, title, desc]: any) => (
                    <div key={title} className="flex items-start gap-3 rounded-xl border border-white/[0.07] bg-white/[0.025] p-4">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#4b46c8]/20 text-[#8e89ff]">
                            <Icon className="h-4 w-4" />
                        </div>
                        <div>
                            <p className="text-sm font-semibold text-white">{title}</p>
                            <p className="mt-1 text-xs leading-5 text-[#8993af]">{desc}</p>
                        </div>
                    </div>
                ))}
            </div>
        </Container>
    </Section>
);

/* ─────────────────────────────────────────────
   FEATURE GRID
───────────────────────────────────────────── */

const featureGroups = [
    {
        icon: Shield,
        color: '#a49aff',
        tag: 'SICHERHEIT',
        title: 'Moderation & Sicherheit',
        description: 'Schütze deine Community mit intelligenten Regeln und automatisierten Moderationsabläufen.',
        items: ['Automod mit Eskalationsstufen', 'Wort-Blacklist & Caps-Filter', 'Warn-, Kick- und Ban-System', 'Modlog'],
    },
    {
        icon: Trophy,
        color: '#f5c46b',
        tag: 'ENGAGEMENT',
        title: 'Community & Level',
        description: 'Belohne Aktivität, motiviere Mitglieder und bringe mehr Leben in deinen Server.',
        items: ['XP- und Levelsystem', 'Ranglisten', 'Rollenbelohnungen', 'Reaction Roles & Join Roles'],
    },
    {
        icon: Ticket,
        color: '#7de3ff',
        tag: 'SUPPORT',
        title: 'Tickets & Organisation',
        description: 'Organisiere Supportanfragen und schaffe klare Strukturen für dein Team.',
        items: ['Konfigurierbare Ticket-Panels', 'Ticket-Übersicht', 'Ticket-Logs', 'Supportorganisation'],
    },
    {
        icon: Bell,
        color: '#f18fb8',
        tag: 'UPDATES',
        title: 'Benachrichtigungen',
        description: 'Halte deine Community über wichtige Ereignisse und neue Inhalte auf dem Laufenden.',
        items: ['YouTube-Benachrichtigungen', 'Twitch-Benachrichtigungen', 'Konfigurierbare Ereignisse'],
    },
    {
        icon: Coins,
        color: '#54dca5',
        tag: 'UNTERHALTUNG',
        title: 'Economy & Minispiele',
        description: 'Ergänze deinen Server um spielerische Systeme und interaktive Funktionen.',
        items: ['Economy-System', 'Jobs', 'Minispiele', 'Emojiquiz'],
    },
    {
        icon: HardDrive,
        color: '#70b7ff',
        tag: 'AUTOMATISIERUNG',
        title: 'Weitere Werkzeuge',
        description: 'Nutze zusätzliche Funktionen, die dir die tägliche Serververwaltung erleichtern.',
        items: ['Backup-System', 'Automatische Rollenvergabe', 'Serverautomatisierung', 'Weitere Module'],
    },
];

const FeaturesSection = () => (
    <Section id="features" className="overflow-hidden">
        <div className="pointer-events-none absolute -right-48 top-40 h-[500px] w-[500px] rounded-full bg-[#4b46c8]/[0.07] blur-[120px]" />

        <Container>
            <SectionHeading
                eyebrow="Ein Bot. Unzählige Möglichkeiten."
                title={<>Alles, was deine <GradientText>Community</GradientText> braucht.</>}
                description="Astra bringt eine Vielzahl von Werkzeugen zusammen. Aktiviere die Funktionen, die zu deinem Server passen, und gestalte deine Community nach deinen Vorstellungen."
            />

            <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {featureGroups.map((group, i) => (
                    <div
                        key={group.title}
                        className="group relative overflow-hidden rounded-2xl border border-white/[0.075] bg-[#0f1325]/85 p-6 transition-all duration-300 hover:-translate-y-1 hover:border-white/[0.16] hover:bg-[#13182d]"
                    >
                        <div className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full opacity-0 blur-[55px] transition-opacity duration-500 group-hover:opacity-20"
                             style={{ backgroundColor: group.color }} />

                        <div className="relative flex items-start justify-between">
                            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.035]"
                                 style={{ color: group.color }}>
                                <group.icon className="h-5 w-5" />
                            </div>
                            <span className="rounded-md border border-white/[0.06] bg-white/[0.025] px-2 py-1 text-[9px] font-semibold tracking-[.13em] text-[#77829f]">
                {group.tag}
              </span>
                        </div>

                        <h3 className="relative mt-6 text-lg font-bold tracking-tight text-white">
                            {group.title}
                        </h3>
                        <p className="relative mt-2 min-h-[60px] text-sm leading-6 text-[#929bb8]">
                            {group.description}
                        </p>

                        <div className="relative mt-5 space-y-3 border-t border-white/[0.07] pt-5">
                            {group.items.map(item => (
                                <div key={item} className="flex items-center gap-2.5 text-xs text-[#bac3df]">
                                    <Check className="h-3.5 w-3.5 shrink-0" style={{ color: group.color }} />
                                    {item}
                                </div>
                            ))}
                        </div>

                        <div className="pointer-events-none absolute bottom-0 right-0 h-20 w-20 opacity-[0.035]">
                            <group.icon className="h-full w-full" />
                        </div>
                    </div>
                ))}
            </div>
        </Container>
    </Section>
);

/* ─────────────────────────────────────────────
   HOW IT WORKS
───────────────────────────────────────────── */

const steps = [
    {
        number: '01',
        icon: UserPlus,
        title: 'Astra hinzufügen',
        description: 'Lade Astra auf deinen Discord-Server ein und erteile die benötigten Berechtigungen.',
        accent: '#a49aff',
    },
    {
        number: '02',
        icon: Layout,
        title: 'Dashboard öffnen',
        description: 'Melde dich über Discord an und wähle den Server aus, den du verwalten möchtest.',
        accent: '#7de3ff',
    },
    {
        number: '03',
        icon: WandSparkles,
        title: 'Loslegen',
        description: 'Konfiguriere deine Module und gestalte Astra passend zu deiner Community.',
        accent: '#54dca5',
    },
];

const StepsSection = () => (
    <Section className="overflow-hidden">
        <Container>
            <SectionHeading
                eyebrow="In wenigen Schritten startklar"
                title={<>Weniger Aufwand. <GradientText>Mehr Überblick.</GradientText></>}
                description="Der Einstieg ist unkompliziert. Richte Astra einmal ein und verwalte deine Funktionen anschließend zentral."
            />

            <div className="relative mt-16 grid gap-5 md:grid-cols-3">
                {steps.map(step => (
                    <div key={step.number} className="relative rounded-2xl border border-white/[0.07] bg-[#0f1325]/70 p-7 text-center">
                        <div className="relative mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-2xl border border-white/[0.1] bg-[#171c35] shadow-[0_0_35px_rgba(75,70,200,0.12)]">
                            <step.icon className="h-7 w-7" style={{ color: step.accent }} />
                            <span className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full border border-[#34345f] bg-[#1a1b3d] text-[10px] font-bold text-white">
                {step.number}
              </span>
                        </div>
                        <h3 className="text-lg font-bold text-white">{step.title}</h3>
                        <p className="mx-auto mt-3 max-w-xs text-sm leading-6 text-[#919bb8]">{step.description}</p>
                    </div>
                ))}
            </div>
        </Container>
    </Section>
);

/* ─────────────────────────────────────────────
   DEVELOPMENT
───────────────────────────────────────────── */

const DevelopmentSection = () => (
    <Section className="py-12 sm:py-20">
        <Container>
            <div className="relative overflow-hidden rounded-[28px] border border-[#4b46c8]/30 bg-[#101329] px-6 py-12 sm:px-12 sm:py-16">
                <div className="pointer-events-none absolute -right-24 -top-32 h-96 w-96 rounded-full bg-[#4b46c8]/20 blur-[100px]" />
                <div className="pointer-events-none absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-[#7de3ff]/[0.07] blur-[100px]" />

                <div className="relative grid items-center gap-10 lg:grid-cols-[1fr_auto]">
                    <div className="max-w-2xl">
                        <Eyebrow>In ständiger Weiterentwicklung</Eyebrow>
                        <h2 className="text-[clamp(2rem,4vw,3.2rem)] font-bold leading-tight tracking-[-0.045em] text-white">
                            Astra ist noch lange nicht fertig.
                        </h2>
                        <p className="mt-5 text-sm leading-7 text-[#a0aac7] sm:text-base">
                            Neue Module, Verbesserungen und Erweiterungen: Astra wird
                            kontinuierlich weiterentwickelt. Das Dashboard bildet dabei
                            die Grundlage für eine immer umfangreichere und angenehmere
                            Serververwaltung.
                        </p>
                        <a href={ctaLinks.updates} className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-[#7de3ff] transition-colors hover:text-white">
                            Alle Updates entdecken
                            <ArrowUpRight className="h-4 w-4" />
                        </a>
                    </div>

                    <div className="relative mx-auto flex h-48 w-48 items-center justify-center sm:h-56 sm:w-56">
                        <div className="absolute inset-0 rounded-full border border-[#7de3ff]/15" />
                        <div className="absolute inset-5 rounded-full border border-dashed border-[#8d85ff]/25" />
                        <div className="absolute inset-10 rounded-full bg-[#4b46c8]/20 blur-2xl" />
                        <div className="relative flex h-24 w-24 items-center justify-center rounded-[28px] border border-[#8a84ff]/40 bg-gradient-to-br from-[#4b46c8] to-[#171b3b] shadow-[0_0_55px_rgba(75,70,200,0.4)]">
                            <Bot className="h-12 w-12 text-white" />
                        </div>
                        <div className="absolute right-2 top-7 rounded-lg border border-white/10 bg-[#181d37] p-2.5 text-[#7de3ff]">
                            <Zap className="h-4 w-4" />
                        </div>
                        <div className="absolute bottom-7 left-2 rounded-lg border border-white/10 bg-[#181d37] p-2.5 text-[#a49aff]">
                            <Layers3 className="h-4 w-4" />
                        </div>
                    </div>
                </div>
            </div>
        </Container>
    </Section>
);

/* ─────────────────────────────────────────────
   FAQ
───────────────────────────────────────────── */

const faqItems = [
    {
        q: 'Wie füge ich Astra zu meinem Server hinzu?',
        a: 'Klicke auf „Astra zu Discord hinzufügen“, wähle deinen Server aus und erteile die benötigten Berechtigungen. Danach kannst du direkt mit der Einrichtung beginnen.',
    },
    {
        q: 'Wie funktioniert das Dashboard?',
        a: 'Melde dich über Discord an und wähle deinen Server aus. Im Dashboard findest du die verfügbaren Module und kannst die jeweiligen Einstellungen bequem über die Weboberfläche verwalten.',
    },
    {
        q: 'Welche Funktionen kann ich konfigurieren?',
        a: 'Unter anderem kannst du Moderationsregeln, Automod-Einstellungen und Ticket-Panels konfigurieren. Weitere Funktionen wie Levels, Economy und Reaction Roles werden über die entsprechenden Discord-Funktionen eingerichtet.',
    },
    {
        q: 'Ist Astra kostenlos?',
        a: 'Ja, Astra kann kostenlos genutzt werden. Die grundlegenden Funktionen stehen ohne kostenpflichtiges Abonnement zur Verfügung.',
    },
    {
        q: 'Welche Berechtigungen benötigt Astra?',
        a: 'Die benötigten Berechtigungen hängen von den verwendeten Modulen ab. Beispielsweise benötigt die Moderation entsprechende Nachrichtenberechtigungen und das Ticketsystem Berechtigungen zur Kanalverwaltung.',
    },
    {
        q: 'Wie kann ich Hilfe bekommen?',
        a: 'Über den Support-Server auf Discord kannst du Hilfe erhalten. Zusätzlich findest du in der Dokumentation Anleitungen zu den wichtigsten Funktionen.',
    },
    {
        q: 'Wie erfahre ich von neuen Funktionen?',
        a: 'Alle Neuigkeiten und Verbesserungen werden auf der Updates-Seite veröffentlicht. Dort findest du Informationen zu neuen Funktionen und Änderungen.',
    },
];

const FAQSection = () => {
    const [active, setActive] = useState<number | null>(0);

    return (
        <Section id="faq" className="overflow-hidden">
            <div className="pointer-events-none absolute -left-48 top-24 h-[420px] w-[420px] rounded-full bg-[#4b46c8]/[0.09] blur-[120px]" />
            <Container>
                <div className="grid items-start gap-10 lg:grid-cols-[0.78fr_1.22fr] lg:gap-16">
                    <div className="lg:sticky lg:top-28">
                        <Eyebrow>FAQ · HILFE & ANTWORTEN</Eyebrow>
                        <h2 className="max-w-lg text-[clamp(2rem,4vw,3.15rem)] font-bold leading-[1.12] tracking-[-0.045em] text-white">
                            Gut zu wissen.
                            <br />
                            <GradientText>Einfach erklärt.</GradientText>
                        </h2>
                        <p className="mt-5 max-w-md text-[15px] leading-7 text-[#929bb8]">
                            Du möchtest mehr über Astra erfahren? Hier findest du Antworten
                            zu Einrichtung, Dashboard und den wichtigsten Funktionen.
                        </p>

                        <div className="mt-8 flex items-center gap-3 rounded-2xl border border-[#7de3ff]/10 bg-[#101629]/75 p-4">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#7de3ff]/15 bg-[#7de3ff]/[0.07] text-[#7de3ff]">
                                <MessageSquare className="h-[18px] w-[18px]" />
                            </div>
                            <div>
                                <p className="text-sm font-semibold text-[#e8edff]">Noch etwas unklar?</p>
                                <p className="mt-1 text-xs leading-5 text-[#8490ad]">
                                    Weitere Informationen findest du auf unserem Discord-Supportserver.
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-3">
                        {faqItems.map((item, index) => {
                            const open = active === index;
                            const answerId = `astra-faq-answer-${index}`;

                            return (
                                <article
                                    key={item.q}
                                    className={cn(
                                        'group relative overflow-hidden rounded-2xl border transition-all duration-300',
                                        open
                                            ? 'border-[#716be0]/35 bg-[#14182d]/95 shadow-[0_14px_45px_rgba(0,0,0,0.18)]'
                                            : 'border-white/[0.075] bg-[#0f1325]/75 hover:border-white/[0.14] hover:bg-[#12172a]/90'
                                    )}
                                >
                                    {open && (
                                        <div className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-[#7de3ff]/45 to-transparent" />
                                    )}

                                    <button
                                        type="button"
                                        onClick={() => setActive(open ? null : index)}
                                        aria-expanded={open}
                                        aria-controls={answerId}
                                        className="flex w-full items-center gap-4 px-4 py-5 text-left sm:px-6"
                                    >
                                        <span className={cn(
                                            'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border text-[11px] font-bold tabular-nums transition-colors duration-300',
                                            open
                                                ? 'border-[#7de3ff]/20 bg-[#7de3ff]/[0.09] text-[#7de3ff]'
                                                : 'border-white/[0.07] bg-white/[0.025] text-[#74809e] group-hover:text-[#b8c2df]'
                                        )}>
                                            {String(index + 1).padStart(2, '0')}
                                        </span>

                                        <span className={cn(
                                            'min-w-0 flex-1 text-sm font-semibold leading-6 transition-colors sm:text-[15px]',
                                            open ? 'text-white' : 'text-[#c2cbe3] group-hover:text-white'
                                        )}>
                                            {item.q}
                                        </span>

                                        <span className={cn(
                                            'flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-all duration-300',
                                            open
                                                ? 'rotate-180 border-[#7de3ff]/20 bg-[#7de3ff]/[0.08] text-[#7de3ff]'
                                                : 'border-white/[0.08] bg-white/[0.025] text-[#7f8aa7] group-hover:border-white/[0.16] group-hover:text-white'
                                        )}>
                                            <ChevronDown className="h-4 w-4" />
                                        </span>
                                    </button>

                                    <div
                                        id={answerId}
                                        aria-hidden={!open}
                                        className={cn(
                                            'grid transition-[grid-template-rows,opacity] duration-300 ease-out',
                                            open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                                        )}
                                    >
                                        <div className="overflow-hidden">
                                            <div className="ml-[4.25rem] mr-5 border-t border-white/[0.065] pb-5 pt-4 sm:ml-[5.25rem] sm:mr-6 sm:pb-6">
                                                <p className="mb-2 text-[9px] font-bold uppercase tracking-[0.18em] text-[#7de3ff]/75">
                                                    Antwort
                                                </p>
                                                <p className="max-w-[620px] text-[13px] leading-7 text-[#9ba6c4] sm:text-sm">
                                                    {item.a}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                </div>
            </Container>
        </Section>
    );
};

/* ─────────────────────────────────────────────
   FINAL CTA
───────────────────────────────────────────── */

const FinalCTA = () => (
    <Section className="pb-20 pt-10 sm:pb-28">
        <Container>
            <div className="relative overflow-hidden rounded-[28px] border border-[#635bd0]/40 bg-gradient-to-br from-[#17183d] via-[#11152c] to-[#101a2b] px-6 py-14 text-center sm:px-12 sm:py-20">
                <div className="pointer-events-none absolute -left-32 -top-40 h-96 w-96 rounded-full bg-[#4b46c8]/25 blur-[100px]" />
                <div className="pointer-events-none absolute -bottom-40 -right-24 h-96 w-96 rounded-full bg-[#7de3ff]/[0.12] blur-[100px]" />

                <div className="relative mx-auto max-w-2xl">
                    <div className="mx-auto mb-7 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#8c85ff]/30 bg-[#4b46c8]/20 shadow-[0_0_35px_rgba(75,70,200,0.25)]">
                        <Bot className="h-7 w-7 text-[#a49aff]" />
                    </div>

                    <Eyebrow>Bereit für den nächsten Schritt?</Eyebrow>

                    <h2 className="text-[clamp(2.1rem,5vw,3.7rem)] font-bold leading-[1.1] tracking-[-0.05em] text-white">
                        Mach mehr aus
                        <br />
                        deinem <GradientText>Discord-Server.</GradientText>
                    </h2>

                    <p className="mx-auto mt-5 max-w-lg text-sm leading-7 text-[#a1aac7] sm:text-base">
                        Starte mit Astra und bringe Moderation, Support und
                        Community-Verwaltung auf ein neues Level.
                    </p>

                    <div className="mt-9 flex flex-wrap justify-center gap-3">
                        <a href={ctaLinks.invite} className={buttonPrimary}>
                            Astra jetzt hinzufügen
                            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                        </a>
                        <a href={ctaLinks.dashboard} className={buttonSecondary}>
                            Dashboard öffnen
                        </a>
                    </div>

                    <p className="mt-7 flex items-center justify-center gap-2 text-[11px] text-[#818ba8]">
                        <Heart className="h-3.5 w-3.5 text-[#d77ba9]" />
                        Entwickelt mit Leidenschaft für Discord-Communitys.
                    </p>
                </div>
            </div>
        </Container>
    </Section>
);


/* ─────────────────────────────────────────────
   SUBTLE ASTRA AMBIENT BACKGROUND
───────────────────────────────────────────── */

const AnimatedBackground = () => {
    const networkRef = useRef<SVGSVGElement | null>(null);
    const glowRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        const network = networkRef.current;
        const glow = glowRef.current;
        if (!network || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

        let frame = 0;
        let targetScroll = Math.min(window.scrollY, 4200);
        let currentScroll = targetScroll;
        let running = false;

        // Ease toward the scroll position instead of snapping on every event.
        const animateParallax = () => {
            const delta = targetScroll - currentScroll;
            currentScroll += delta * 0.085;

            // Snap only when the remaining distance is visually negligible.
            if (Math.abs(delta) < 0.12) {
                currentScroll = targetScroll;
            }

            const progress = currentScroll;
            const networkY = progress * -0.065;
            const glowY = progress * -0.032;
            const networkScale = 1.12 + Math.min(progress / 4200, 1) * 0.045;

            network.style.transform =
                `translate3d(0, ${networkY}px, 0) scale(${networkScale})`;
            if (glow) {
                glow.style.transform = `translate3d(0, ${glowY}px, 0)`;
            }

            if (Math.abs(targetScroll - currentScroll) >= 0.12) {
                frame = requestAnimationFrame(animateParallax);
            } else {
                running = false;
                frame = 0;
            }
        };

        const updateParallax = () => {
            targetScroll = Math.min(window.scrollY, 4200);
            if (!running) {
                running = true;
                frame = requestAnimationFrame(animateParallax);
            }
        };

        updateParallax();
        window.addEventListener('scroll', updateParallax, { passive: true });
        return () => {
            window.removeEventListener('scroll', updateParallax);
            if (frame) cancelAnimationFrame(frame);
        };
    }, []);

    return (
        <div aria-hidden="true" className="astra-ambient pointer-events-none fixed inset-0 z-0 overflow-hidden">
            <div className="astra-ambient-base absolute inset-0" />
            <svg
                ref={networkRef}
                className="astra-network absolute inset-0 h-full w-full"
                viewBox="0 0 1440 900"
                preserveAspectRatio="xMidYMid slice"
                shapeRendering="geometricPrecision"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
            >
                <g className="astra-network-lines">
                    <path d="M-100 230 C 150 110, 260 360, 500 245 S 820 95, 1030 220 S 1320 370, 1540 190" />
                    <path d="M-120 650 C 150 500, 330 760, 570 610 S 900 440, 1120 590 S 1370 700, 1550 560" />
                    <path d="M180 -80 C 300 130, 170 280, 360 430 S 650 650, 540 980" />
                </g>
                <g className="astra-network-nodes">
                    <circle cx="260" cy="210" r="3" />
                    <circle cx="690" cy="300" r="2.5" />
                    <circle cx="1030" cy="220" r="3" />
                    <circle cx="330" cy="690" r="2.5" />
                    <circle cx="900" cy="520" r="3" />
                    <circle cx="1190" cy="610" r="2.5" />
                </g>
            </svg>
            <div ref={glowRef} className="astra-ambient-glows absolute inset-0">
                <div className="astra-ambient-glow astra-ambient-glow-one" />
                <div className="astra-ambient-glow astra-ambient-glow-two" />
            </div>
            <div className="astra-ambient-vignette absolute inset-0" />
        </div>
    );
};

/* ─────────────────────────────────────────────
   MAIN PAGE
───────────────────────────────────────────── */

export const LandingPage = () => {
    const { authenticated } = useAuth();
    const [booting, setBooting] = useState(true);

    useEffect(() => {
        const onLoad = () => setBooting(false);
        const t = setTimeout(() => setBooting(false), 900);
        window.addEventListener('load', onLoad);
        return () => {
            window.removeEventListener('load', onLoad);
            clearTimeout(t);
        };
    }, []);

    return (
        <div className="relative min-h-screen bg-[#080713] text-white selection:bg-[#4b46c8]/50" style={{ overflowX: 'clip' }}>
            <style>{`

        /* Astra Orb: crisp vector strokes with slow, layered motion */
        .astra-orb {
          display: block;
          overflow: visible;
          shape-rendering: geometricPrecision;
          backface-visibility: hidden;
        }

        .astra-orb-ring {
          transform-box: view-box;
          transform-origin: 250px 225px;
          will-change: transform;
        }

        .astra-orb-ring-one {
          animation: astraOrbitalRotate 42s linear infinite;
        }

        .astra-orb-ring-two {
          animation: astraOrbitalRotateReverse 56s linear infinite;
        }

        .astra-orb-dashed-ring {
          transform-box: view-box;
          transform-origin: 250px 225px;
          animation: astraOrbitalRotate 34s linear infinite;
          will-change: transform;
        }

        .astra-orb-shell {
          transform-box: fill-box;
          transform-origin: center;
          animation: astraOrbShellPulse 7s ease-in-out infinite;
        }

        .astra-orb-logo {
          filter: drop-shadow(0 0 12px rgba(125,227,255,.28)) drop-shadow(0 0 26px rgba(75,70,200,.42));
        }

        .astra-orb-logo-halo {
          opacity: .24;
        }

        .astra-orb-logo-aura {
          transform-box: view-box;
          transform-origin: 250px 225px;
          animation: astraOrbitalRotate 24s linear infinite;
        }

        .astra-orb-hex {
          transform-box: fill-box;
          transform-origin: center;
        }

        .astra-orb-hex-back {
          animation: astraOrbHexPulse 8s ease-in-out infinite;
        }

        .astra-orb-hex-middle {
          animation: astraOrbHexPulse 8s ease-in-out -2.2s infinite;
        }

        .astra-orb-hex-front,
        .astra-orb-core,
        .astra-orb-core-dot {
          transform-box: fill-box;
          transform-origin: center;
          animation: astraOrbCorePulse 3.8s ease-in-out infinite;
        }

        .astra-orb-core-dot {
          animation-delay: -1.1s;
        }

        .astra-orbit-particle {
          transform-box: view-box;
          transform-origin: 250px 225px;
          will-change: transform;
        }

        .astra-orbit-particle-one {
          animation: astraOrbitalRotate 30s linear infinite;
        }

        .astra-orbit-particle-two {
          animation: astraOrbitalRotateReverse 37s linear infinite;
        }

        .astra-orbit-particle-three {
          animation: astraOrbitalRotate 44s linear infinite;
        }

        .astra-orbit-particle-four {
          animation: astraOrbitalRotateReverse 33s linear infinite;
        }

        .astra-orb-star {
          transform-box: fill-box;
          transform-origin: center;
          animation: astraOrbStarFloat 5.5s ease-in-out infinite;
        }

        .astra-orb-star-two {
          animation-delay: -2.7s;
        }

        .astra-orb-status-card {
          transform-box: view-box;
          transform-origin: 367px 307px;
          animation: astraOrbCardFloat 6s ease-in-out infinite;
        }

        @keyframes astraOrbitalRotate {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        @keyframes astraOrbitalRotateReverse {
          from { transform: rotate(360deg); }
          to { transform: rotate(0deg); }
        }

        @keyframes astraOrbShellPulse {
          0%, 100% { opacity: .92; }
          50% { opacity: 1; }
        }

        @keyframes astraLogoFloat {
          0%, 100% { transform: translateY(0) scale(1); }
          50% { transform: translateY(-3px) scale(1.025); }
        }

        @keyframes astraLogoGlow {
          0%, 100% { opacity: .94; filter: drop-shadow(0 0 10px rgba(125,227,255,.22)) drop-shadow(0 0 22px rgba(75,70,200,.34)); }
          50% { opacity: 1; filter: drop-shadow(0 0 17px rgba(125,227,255,.48)) drop-shadow(0 0 34px rgba(75,70,200,.56)); }
        }

        @keyframes astraLogoHalo {
          0%, 100% { opacity: .58; transform: scale(.94); }
          50% { opacity: .95; transform: scale(1.08); }
        }

        @keyframes astraOrbHexPulse {
          0%, 100% { opacity: .88; }
          50% { opacity: 1; }
        }

        @keyframes astraOrbCorePulse {
          0%, 100% { transform: scale(.96); opacity: .88; }
          50% { transform: scale(1.055); opacity: 1; }
        }

        @keyframes astraOrbStarFloat {
          0%, 100% { transform: translateY(0) scale(1); opacity: .82; }
          50% { transform: translateY(-5px) scale(1.08); opacity: 1; }
        }

        @keyframes astraOrbCardFloat {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-5px); }
        }

        @keyframes serverMoveRight {
          from { transform: translate3d(0, 0, 0); }
          to { transform: translate3d(-50%, 0, 0); }
        }

        @keyframes serverMoveLeft {
          from { transform: translate3d(-50%, 0, 0); }
          to { transform: translate3d(0, 0, 0); }
        }

        .server-marquee {
          width: 100%;
          overflow: hidden;
          -webkit-mask-image: linear-gradient(90deg, transparent 0%, #000 8%, #000 92%, transparent 100%);
          mask-image: linear-gradient(90deg, transparent 0%, #000 8%, #000 92%, transparent 100%);
          perspective: 1000px;
        }

        .server-track {
          display: flex;
          width: max-content;
          gap: 18px;
          padding: 5px 0;
          will-change: transform;
          transform: translateZ(0);
        }

        .server-track-right {
          animation: serverMoveRight 68s linear infinite;
        }

        .server-track-left {
          animation: serverMoveLeft 76s linear infinite;
        }

        .server-card {
          isolation: isolate;
          border: 1px solid transparent;
          background:
            linear-gradient(rgba(16, 20, 38, .96), rgba(16, 20, 38, .96)) padding-box,
            linear-gradient(
              135deg,
              rgba(255, 255, 255, .20) 0%,
              rgba(255, 255, 255, .045) 42%,
              color-mix(in srgb, var(--server-accent) 48%, transparent) 100%
            ) border-box;
          transition:
            background .5s ease,
            box-shadow .5s ease,
            border-color .5s ease;
        }

        .server-card:hover {
          border-color: transparent;
          background:
            linear-gradient(rgba(16, 20, 38, .98), rgba(16, 20, 38, .98)) padding-box,
            linear-gradient(
              125deg,
              rgba(125, 227, 255, .88) 0%,
              rgba(139, 132, 255, .72) 34%,
              color-mix(in srgb, var(--server-accent) 76%, rgba(255, 255, 255, .28)) 68%,
              rgba(125, 227, 255, .68) 100%
            ) border-box;
          box-shadow:
            0 16px 42px rgba(0, 0, 0, .28),
            0 0 0 1px rgba(125, 227, 255, .045),
            0 0 28px color-mix(in srgb, var(--server-accent) 16%, transparent);
        }

        .server-card-sheen {
          z-index: 1;
          background: linear-gradient(115deg, transparent 15%, rgba(255,255,255,.055) 42%, transparent 68%);
          transform: translateX(-110%);
          transition: transform .9s cubic-bezier(.2,.7,.2,1), opacity .35s ease;
        }

        .server-card:hover .server-card-sheen { transform: translateX(110%); }

        .server-marquee:hover .server-track,
        .server-marquee:focus-within .server-track {
          animation-play-state: paused;
        }

        @media (max-width: 640px) {
          .server-track { gap: 12px; }
          .server-marquee {
            -webkit-mask-image: linear-gradient(90deg, transparent 0%, #000 4%, #000 96%, transparent 100%);
            mask-image: linear-gradient(90deg, transparent 0%, #000 4%, #000 96%, transparent 100%);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .server-track { animation: none !important; }
          .server-card, .server-card * { transition-duration: .01ms !important; }
          .astra-orb-ring,
          .astra-orb-dashed-ring,
          .astra-orb-shell,
          .astra-orb-logo,
          .astra-orb-logo-halo,
          .astra-orb-logo-aura,
          .astra-orb-hex,
          .astra-orb-core,
          .astra-orb-core-dot,
          .astra-orbit-particle,
          .astra-orb-star,
          .astra-orb-status-card {
            animation: none !important;
          }
        }

        /* Weniger Linien, dafür ein ruhiges Netzwerk mit Scroll-Parallax */
        .astra-ambient {
          isolation: isolate;
          background: #070912;
        }

        .astra-ambient-base {
          background:
            radial-gradient(ellipse at 50% 5%, rgba(75,70,200,.15), transparent 60%),
            linear-gradient(180deg, #0b0d1b 0%, #080b17 52%, #070912 100%);
        }

        .astra-network {
          opacity: .68;
          overflow: visible;
          transform: translate3d(0, 0, 0) scale(1.12);
          transform-origin: center;
          transition: none;
          will-change: transform;
        }

        .astra-network-lines path {
          stroke: rgba(125, 137, 255, .25);
          stroke-width: 1.15;
          stroke-linecap: round;
          stroke-dasharray: 4 18;
          animation: astraLineFlow 38s linear infinite;
        }

        .astra-network-lines path:nth-child(2) {
          stroke: rgba(125, 227, 255, .19);
          stroke-dasharray: 2 20;
          animation-duration: 46s;
          animation-direction: reverse;
        }

        .astra-network-lines path:nth-child(3) {
          stroke: rgba(125, 137, 255, .13);
          stroke-width: .9;
          stroke-dasharray: 2 22;
          animation-duration: 52s;
        }

        .astra-network-nodes circle {
          fill: #8d89ff;
          opacity: .32;
          filter: drop-shadow(0 0 5px rgba(125, 115, 255, .55));
          animation: astraNodePulse 6s ease-in-out infinite;
        }

        .astra-network-nodes circle:nth-child(3n) {
          fill: #7de3ff;
          animation-delay: -2.4s;
        }

        .astra-network-nodes circle:nth-child(2n) {
          animation-delay: -1.2s;
        }

        .astra-ambient-glows {
          will-change: transform;
          transition: none;
        }

        .astra-ambient-glow {
          position: absolute;
          width: 48vw;
          height: 48vw;
          max-width: 680px;
          max-height: 680px;
          border-radius: 50%;
          filter: blur(105px);
          pointer-events: none;
          will-change: transform;
        }

        .astra-ambient-glow-one {
          top: -34%;
          left: -20%;
          background: radial-gradient(circle, rgba(75,70,200,.20), rgba(75,70,200,.05) 48%, transparent 72%);
          animation: astraGlowDriftOne 38s ease-in-out infinite alternate;
        }

        .astra-ambient-glow-two {
          right: -24%;
          bottom: -38%;
          background: radial-gradient(circle, rgba(65,145,190,.13), rgba(75,70,200,.04) 48%, transparent 72%);
          animation: astraGlowDriftTwo 46s ease-in-out infinite alternate;
        }

        .astra-ambient-vignette {
          background:
            linear-gradient(90deg, rgba(7,9,18,.18), transparent 20%, transparent 80%, rgba(7,9,18,.18)),
            linear-gradient(180deg, rgba(7,9,18,.08), transparent 35%, transparent 75%, rgba(7,9,18,.25));
        }

        @keyframes astraLineFlow {
          from { stroke-dashoffset: 0; }
          to { stroke-dashoffset: -180; }
        }

        @keyframes astraNodePulse {
          0%, 100% { opacity: .22; transform: scale(.85); transform-box: fill-box; transform-origin: center; }
          50% { opacity: .62; transform: scale(1.2); transform-box: fill-box; transform-origin: center; }
        }

        @keyframes astraGlowDriftOne {
          from { transform: translate3d(0, 0, 0) scale(.96); }
          to { transform: translate3d(7vw, 5vh, 0) scale(1.06); }
        }

        @keyframes astraGlowDriftTwo {
          from { transform: translate3d(0, 0, 0) scale(1.04); }
          to { transform: translate3d(-6vw, -5vh, 0) scale(.96); }
        }

        @media (max-width: 640px) {
          .astra-network { opacity: .52; }
          .astra-ambient-glow { filter: blur(85px); }
        }

        @media (prefers-reduced-motion: reduce) {
          .astra-network-lines path,
          .astra-network-nodes circle,
          .astra-ambient-glow {
            animation: none !important;
          }
          .astra-network, .astra-ambient-glows {
            transition: none !important;
            transform: none !important;
          }
        }
      `}</style>

            {/* Vollbild-Loader als Overlay (fadet automatisch aus) */}
            <AstraLandingLoader visible={booting} />

            {/* Animated full-page Astra atmosphere */}
            <AnimatedBackground />

            <div className="relative z-10">
                <SharedNavbar activeRoute="/" />

                <main>
                    <HeroSection authenticated={authenticated} />
                    <ServerShowcase />
                    <DashboardSection />
                    <FeaturesSection />
                    <StepsSection />
                    <DevelopmentSection />
                    <FAQSection />
                    <FinalCTA />
                </main>

                <div className="bg-[#0f1220]">
                    <Container>
                        <LandingFooter />
                    </Container>
                </div>
            </div>
        </div>
    );
};