import { ArrowRight, Check, ChevronDown, ChevronRight, Shield, Ticket, Zap, Trophy, UserPlus, Star, ClipboardList, Bell, Coins, Gamepad2, HardDrive, Monitor, Settings, MessageSquare, Bot, Layout, Users } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import dashboardPreviewImage from '../../docs/design/astra-dashboard-preview-rounded.png';
import { AstraLogo } from '@/components/AstraLogo';
import { SharedNavbar } from '@/components/SharedNavbar';
import { CookieSettingsTrigger } from '@/components/consent/CookieSettingsTrigger';
import { cn } from '@/lib/utils';
import {
  ctaLinks,
  footerSocialLinks,
  footerGroups,
} from '@/lib/landing-content';

/* ─── shared button styles ─── */
const btnPrimary =
  'inline-flex items-center justify-center gap-2 rounded-xl border border-[#6d62d6] bg-[#4b46c8] px-6 py-3 text-sm font-semibold text-white tracking-wide transition-colors duration-200 hover:bg-[#5a54d4] hover:border-[#7f78e0]';
const btnSecondary =
  'inline-flex items-center justify-center gap-2 rounded-xl border border-[#2c3248] bg-[#13162a]/80 px-6 py-3 text-sm font-semibold text-[#d0d6ec] tracking-wide transition-colors duration-200 hover:border-[#4a5180] hover:bg-[#1a1e36]';

/* ─── section wrapper ─── */
const Section = ({ id, children, className }: { id?: string; children: ReactNode; className?: string }) => (
  <section id={id} className={cn('py-16 sm:py-20', className)}>
    {children}
  </section>
);

/* ─── hero ─── */
const HeroSection = ({ authenticated }: { authenticated: boolean }) => (
  <section className="pb-16 pt-10 sm:pb-20 sm:pt-14 lg:pt-16">
    <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-14">
      {/* left */}
      <div className="space-y-6">
        <h1 className="text-[clamp(2rem,4.8vw,3.75rem)] font-bold leading-[1.08] tracking-[-0.025em] text-white">
          Mehr{' '}
          <span className="bg-gradient-to-r from-[#6b63e8] via-[#4b46c8] to-[#7de3ff] bg-clip-text text-transparent">
            Kontrolle
          </span>{' '}
          über deinen Discord‑Server.
        </h1>
        <p className="max-w-xl text-[1.05rem] leading-relaxed text-[#b0b8d4] sm:text-[1.15rem]">
          Moderation, Tickets, Automatisierung, Levelsystem und vieles mehr – mit Astra verwaltest du die wichtigsten Bereiche deines Discord‑Servers an einem Ort. Über das Dashboard richtest du deine Funktionen bequem ein und behältst den Überblick.
        </p>
        <div className="flex flex-wrap gap-3">
          <a href={ctaLinks.invite} className={btnPrimary}>
            Astra zu Discord hinzufügen <ArrowRight className="h-4 w-4" />
          </a>
          <a href={ctaLinks.dashboard} className={btnSecondary}>
            Dashboard entdecken
          </a>
        </div>
        <div className="flex flex-wrap gap-x-5 gap-y-2 pt-1 text-sm text-[#9ca4c0]">
          {['Moderation', 'Ticketsystem', 'Automatisierung', 'Level & Community'].map((t) => (
            <span key={t} className="inline-flex items-center gap-1.5">
              <Check className="h-3.5 w-3.5 text-[#7de3ff]" />
              {t}
            </span>
          ))}
        </div>
      </div>

      {/* right – product visualisation */}
      <div className="relative mx-auto w-full max-w-[540px] lg:mx-0">
        <div className="absolute -inset-8 rounded-3xl bg-[radial-gradient(ellipse_at_center,rgba(75,70,200,0.15),transparent_70%)]" />
        <div className="relative space-y-3">
          {/* main panel */}
          <div className="rounded-2xl border border-[#252a42] bg-[#111528]/90 p-4 shadow-lg">
            <div className="mb-3 flex items-center gap-2">
              <div className="h-2.5 w-2.5 rounded-full bg-[#4b46c8]" />
              <span className="text-xs font-medium text-[#8b93b3]">Astra Dashboard – Serverübersicht</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {[
                { label: 'Mitglieder', val: '1.247' },
                { label: 'Aktive Tickets', val: '3' },
                { label: 'Warns heute', val: '12' },
              ].map((s) => (
                <div key={s.label} className="rounded-lg border border-[#252a42] bg-[#0d1020] p-2.5 text-center">
                  <p className="text-lg font-semibold text-white">{s.val}</p>
                  <p className="text-[10px] text-[#7b83a3]">{s.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* floating panels */}
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-[#252a42] bg-[#111528]/90 p-3 shadow-lg">
              <div className="mb-2 flex items-center gap-1.5">
                <Shield className="h-3.5 w-3.5 text-[#7de3ff]" />
                <span className="text-[11px] font-medium text-[#8b93b3]">Automod</span>
              </div>
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[10px]">
                  <span className="text-[#9ca4c0]">Blacklist‑Filter</span>
                  <span className="rounded-full bg-[#162a1e] px-1.5 py-0.5 text-[#34d399]">Aktiv</span>
                </div>
                <div className="flex items-center justify-between text-[10px]">
                  <span className="text-[#9ca4c0]">Caps‑Filter</span>
                  <span className="rounded-full bg-[#162a1e] px-1.5 py-0.5 text-[#34d399]">Aktiv</span>
                </div>
              </div>
            </div>
            <div className="rounded-xl border border-[#252a42] bg-[#111528]/90 p-3 shadow-lg">
              <div className="mb-2 flex items-center gap-1.5">
                <Ticket className="h-3.5 w-3.5 text-[#a78bfa]" />
                <span className="text-[11px] font-medium text-[#8b93b3]">Tickets</span>
              </div>
              <div className="space-y-1.5 text-[10px]">
                <div className="flex items-center justify-between">
                  <span className="text-[#9ca4c0]">Offene Tickets</span>
                  <span className="text-white font-medium">3</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#9ca4c0]">Panels konfiguriert</span>
                  <span className="text-white font-medium">2</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
);

/* ─── trust / what astra offers ─── */
const TrustSection = () => (
  <Section>
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {[
        { icon: Bot, title: 'Vielseitiger Bot', desc: 'Moderation, Tickets, Levels, Economy und mehr in einem einzigen Bot.' },
        { icon: Layout, title: 'Zentrales Dashboard', desc: 'Alle Module übersichtlich über eine moderne Weboberfläche verwalten.' },
        { icon: Settings, title: 'Konfigurierbar', desc: 'Funktionen individuell an die Anforderungen deines Servers anpassen.' },
        { icon: Zap, title: 'Aktive Entwicklung', desc: 'Regelmäßige Updates, neue Module und kontinuierliche Verbesserungen.' },
      ].map((item) => (
        <div key={item.title} className="rounded-2xl border border-[#222842] bg-[#0f1225]/80 p-5">
          <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#2c3350] bg-[#171c34] text-[#7de3ff]">
            <item.icon className="h-5 w-5" />
          </div>
          <h3 className="text-[1.05rem] font-semibold text-white">{item.title}</h3>
          <p className="mt-1 text-sm leading-relaxed text-[#9ca4c0]">{item.desc}</p>
        </div>
      ))}
    </div>
  </Section>
);

/* ─── dashboard section ─── */
const DashboardSection = () => (
  <Section id="dashboard">
    <div className="text-center">
      <h2 className="text-[clamp(1.6rem,3vw,2.5rem)] font-bold tracking-tight text-white">
        Ein Dashboard.{' '}
        <span className="bg-gradient-to-r from-[#4b46c8] to-[#7de3ff] bg-clip-text text-transparent">Dein gesamter Server.</span>
      </h2>
      <p className="mx-auto mt-3 max-w-2xl text-[1.02rem] leading-relaxed text-[#a8b0cc]">
        Ich wollte die Verwaltung von Astra nicht dauerhaft auf einzelne Discord‑Befehle beschränken. Deshalb entwickle ich ein eigenes Dashboard, über das du deine Serverkonfiguration übersichtlich verwalten kannst. Die verschiedenen Module bekommen eine einheitliche Oberfläche und sollen dir die tägliche Arbeit deutlich erleichtern.
      </p>
    </div>

    {/* dashboard preview image */}
    <div className="relative mt-10">
      <div className="absolute -inset-4 rounded-3xl bg-[radial-gradient(ellipse_at_center,rgba(75,70,200,0.1),transparent_70%)]" />
      <img
        src={dashboardPreviewImage}
        alt="Astra Dashboard Vorschau"
        className="relative block h-auto w-full rounded-2xl border border-[#222842] shadow-lg"
        loading="lazy"
        decoding="async"
      />
    </div>

    {/* dashboard modules */}
    <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
      {/* Moderation & Automod */}
      <div className="rounded-2xl border border-[#222842] bg-[#0f1225]/80 p-6">
        <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#2c3350] bg-[#171c34] text-[#a78bfa]">
          <Shield className="h-5 w-5" />
        </div>
        <h3 className="text-lg font-semibold text-white">Moderation & Automod</h3>
        <p className="mt-2 text-sm leading-relaxed text-[#9ca4c0]">
          Konfiguriere Moderationsregeln, verwalte die Wort‑Blacklist und richte automatische Eskalationsstufen ein. Der Automod reagiert auf Verstöße und protokolliert alles im Modlog.
        </p>
        <ul className="mt-3 space-y-1.5 text-sm text-[#b0b8d4]">
          <li className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-[#7de3ff]" />Automod‑Konfiguration</li>
          <li className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-[#7de3ff]" />Wort‑Blacklist</li>
          <li className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-[#7de3ff]" />Caps‑Filter</li>
          <li className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-[#7de3ff]" />Warn‑ und Eskalationssystem</li>
          <li className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-[#7de3ff]" />Modlog</li>
        </ul>
      </div>

      {/* Ticketsystem */}
      <div className="rounded-2xl border border-[#222842] bg-[#0f1225]/80 p-6">
        <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#2c3350] bg-[#171c34] text-[#7de3ff]">
          <Ticket className="h-5 w-5" />
        </div>
        <h3 className="text-lg font-semibold text-white">Ticketsystem</h3>
        <p className="mt-2 text-sm leading-relaxed text-[#9ca4c0]">
          Erstelle konfigurierbare Ticket‑Panels, verwalte offene Supportanfragen und behalte den Überblick über alle Tickets deines Servers.
        </p>
        <ul className="mt-3 space-y-1.5 text-sm text-[#b0b8d4]">
          <li className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-[#7de3ff]" />Ticket‑Konfiguration</li>
          <li className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-[#7de3ff]" />Ticket‑Panels</li>
          <li className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-[#7de3ff]" />Ticket‑Übersicht</li>
          <li className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-[#7de3ff]" />Ticket‑Logs</li>
        </ul>
      </div>

      {/* Weitere Module */}
      <div className="rounded-2xl border border-[#222842] bg-[#0f1225]/80 p-6">
        <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#2c3350] bg-[#171c34] text-[#34d399]">
          <Monitor className="h-5 w-5" />
        </div>
        <h3 className="text-lg font-semibold text-white">Serverübersicht & Module</h3>
        <p className="mt-2 text-sm leading-relaxed text-[#9ca4c0]">
          Die zentrale Serverübersicht zeigt dir die wichtigsten Informationen auf einen Blick. Weitere Module werden Schritt für Schritt in das Dashboard integriert.
        </p>
        <ul className="mt-3 space-y-1.5 text-sm text-[#b0b8d4]">
          <li className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-[#7de3ff]" />Serverauswahl</li>
          <li className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-[#7de3ff]" />Modulbasierte Navigation</li>
          <li className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-[#7de3ff]" />Moderne Formulare & Auswahlmenüs</li>
          <li className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-[#7de3ff]" />Einheitliche Bedienoberfläche</li>
        </ul>
      </div>
    </div>

    <p className="mt-8 text-center text-sm text-[#8b93b3]">
      Das Dashboard wird kontinuierlich erweitert. Weitere Module und Verbesserungen folgen.
    </p>
  </Section>
);

/* ─── features section ─── */
type FeatureGroup = {
  title: string;
  icon: typeof Shield;
  iconColor: string;
  features: string[];
};

const featureGroups: FeatureGroup[] = [
  {
    title: 'Moderation & Sicherheit',
    icon: Shield,
    iconColor: '#a78bfa',
    features: ['Automod mit Eskalationsstufen', 'Wort‑Blacklist', 'Caps‑Filter', 'Warn‑System', 'Modlog', 'Kick / Ban / Timeout'],
  },
  {
    title: 'Community & Engagement',
    icon: Trophy,
    iconColor: '#fbbf24',
    features: ['XP‑ und Levelsystem', 'Ranglisten', 'Automatische Rollenbelohnungen', 'Reaction Roles', 'Join Roles & Bot Roles'],
  },
  {
    title: 'Support & Organisation',
    icon: Ticket,
    iconColor: '#7de3ff',
    features: ['Ticketsystem', 'Konfigurierbare Ticket‑Panels', 'Ticket‑Logs', 'Supportorganisation'],
  },
  {
    title: 'Benachrichtigungen',
    icon: Bell,
    iconColor: '#f472b6',
    features: ['YouTube‑Benachrichtigungen', 'Twitch‑Benachrichtigungen', 'Konfigurierbare Ereignisse'],
  },
  {
    title: 'Economy & Unterhaltung',
    icon: Coins,
    iconColor: '#34d399',
    features: ['Economy‑System', 'Jobs', 'Minispiele', 'Fox‑RPG'],
  },
  {
    title: 'Weitere Funktionen',
    icon: HardDrive,
    iconColor: '#60a5fa',
    features: ['Backup‑System', 'Reaction Roles', 'Automatische Rollenvergabe', 'Serverautomatisierung'],
  },
];

const FeaturesSection = () => (
  <Section id="features">
    <div className="text-center">
      <h2 className="text-[clamp(1.6rem,3vw,2.5rem)] font-bold tracking-tight text-white">
        Alles, was dein Server braucht.
      </h2>
      <p className="mx-auto mt-3 max-w-2xl text-[1.02rem] leading-relaxed text-[#a8b0cc]">
        Von Moderation über Tickets bis hin zu Levelsystem und Economy – Astra bringt ein umfassendes Set an Werkzeugen für moderne Discord‑Server mit.
      </p>
    </div>

    <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {featureGroups.map((group) => (
        <div key={group.title} className="rounded-2xl border border-[#222842] bg-[#0f1225]/80 p-5 transition-colors duration-200 hover:border-[#353d60]">
          <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#2c3350] bg-[#171c34]" style={{ color: group.iconColor }}>
            <group.icon className="h-5 w-5" />
          </div>
          <h3 className="text-[1.05rem] font-semibold text-white">{group.title}</h3>
          <ul className="mt-3 space-y-1.5">
            {group.features.map((f) => (
              <li key={f} className="flex items-center gap-2 text-sm text-[#b0b8d4]">
                <Check className="h-3.5 w-3.5 shrink-0 text-[#7de3ff]" />
                {f}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  </Section>
);

/* ─── steps section ─── */
const StepsSection = () => (
  <Section>
    <div className="text-center">
      <h2 className="text-[clamp(1.6rem,3vw,2.5rem)] font-bold tracking-tight text-white">
        So einfach funktioniert Astra.
      </h2>
    </div>

    <div className="mx-auto mt-10 grid max-w-3xl grid-cols-1 gap-6 sm:grid-cols-3">
      {[
        {
          step: '01',
          title: 'Bot hinzufügen',
          desc: 'Lade Astra auf deinen Discord‑Server ein und erteile die benötigten Berechtigungen.',
          icon: UserPlus,
        },
        {
          step: '02',
          title: 'Dashboard öffnen',
          desc: 'Melde dich an und wähle den Server aus, den du verwalten möchtest.',
          icon: Monitor,
        },
        {
          step: '03',
          title: 'Funktionen konfigurieren',
          desc: 'Richte deine Module ein und passe Astra an die Anforderungen deiner Community an.',
          icon: Settings,
        },
      ].map((s, i) => (
        <div key={s.step} className="relative text-center">
          {i < 2 && (
            <div className="absolute right-0 top-8 hidden h-px w-6 translate-x-full bg-[#2c3350] sm:block" />
          )}
          <div className="mx-auto mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl border border-[#2c3350] bg-[#171c34] text-[#7de3ff]">
            <s.icon className="h-6 w-6" />
          </div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#4b46c8]">{s.step}</p>
          <h3 className="mt-1 text-lg font-semibold text-white">{s.title}</h3>
          <p className="mt-1.5 text-sm leading-relaxed text-[#9ca4c0]">{s.desc}</p>
        </div>
      ))}
    </div>
  </Section>
);

/* ─── roadmap / development section ─── */
const DevelopmentSection = () => (
  <Section>
    <div className="rounded-2xl border border-[#222842] bg-[#0f1225]/80 p-6 sm:p-10">
      <div className="mx-auto max-w-2xl text-center">
        <h2 className="text-[clamp(1.6rem,3vw,2.5rem)] font-bold tracking-tight text-white">
          Das ist erst der Anfang.
        </h2>
        <p className="mt-4 text-[1.02rem] leading-relaxed text-[#a8b0cc]">
          Das neue Astra Dashboard ist die Grundlage für eine deutlich übersichtlichere Verwaltung. Ich arbeite daran, weitere Funktionen und Module Schritt für Schritt in die Oberfläche zu integrieren. Dabei sollen nicht nur neue Möglichkeiten entstehen – auch die Bedienung und die bestehenden Bereiche werden kontinuierlich verbessert.
        </p>
        <a href={ctaLinks.updates} className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#7de3ff] transition-colors duration-200 hover:text-white">
          Alle Updates ansehen <ChevronRight className="h-4 w-4" />
        </a>
      </div>
    </div>
  </Section>
);

/* ─── FAQ ─── */
const faqItems = [
  {
    q: 'Wie füge ich Astra zu meinem Server hinzu?',
    a: 'Klicke auf „Astra zu Discord hinzufügen", wähle deinen Server aus und erteile die benötigten Berechtigungen. Astra ist danach sofort einsatzbereit.',
  },
  {
    q: 'Wie funktioniert das Dashboard?',
    a: 'Melde dich über Discord an und wähle den Server aus, den du verwalten möchtest. Im Dashboard findest du die verschiedenen Module wie Moderation, Tickets und weitere Einstellungen übersichtlich aufbereitet.',
  },
  {
    q: 'Welche Funktionen kann ich konfigurieren?',
    a: 'Über das Dashboard lassen sich unter anderem Automod‑Regeln, Ticket‑Panels, Moderationseinstellungen und weitere Module konfigurieren. Zusätzliche Funktionen wie Levels, Economy und Reaction Roles werden über Discord‑Befehle eingerichtet.',
  },
  {
    q: 'Ist Astra kostenlos?',
    a: 'Ja, Astra kann kostenlos genutzt werden. Alle grundlegenden Funktionen stehen ohne Einschränkungen zur Verfügung.',
  },
  {
    q: 'Welche Berechtigungen benötigt der Bot?',
    a: 'Astra benötigt je nach aktivierten Modulen unterschiedliche Berechtigungen – beispielsweise Nachrichten verwalten für die Moderation oder Kanäle verwalten für das Ticketsystem. Beim Einladen werden die empfohlenen Berechtigungen automatisch vorgeschlagen.',
  },
  {
    q: 'Wie kann ich Hilfe bekommen?',
    a: 'Über den Support‑Server auf Discord erreichst du mich direkt. Außerdem findest du in der Dokumentation Anleitungen zu den wichtigsten Funktionen.',
  },
  {
    q: 'Wie werden neue Funktionen angekündigt?',
    a: 'Alle Neuigkeiten und Updates werden auf der Updates‑Seite veröffentlicht. Dort findest du ausführliche Artikel zu neuen Funktionen und Verbesserungen.',
  },
];

const FAQItem = ({ q, a }: { q: string; a: string }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-[#222842]">
      <button
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between gap-4 py-4 text-left transition-colors duration-200 hover:text-white"
      >
        <span className="text-[0.95rem] font-medium text-[#d0d6ec]">{q}</span>
        <ChevronDown className={cn('h-4 w-4 shrink-0 text-[#7b83a3] transition-transform duration-200', open && 'rotate-180')} />
      </button>
      <div className={cn('overflow-hidden transition-all duration-200', open ? 'max-h-60 pb-4' : 'max-h-0')}>
        <p className="text-sm leading-relaxed text-[#9ca4c0]">{a}</p>
      </div>
    </div>
  );
};

const FAQSection = () => (
  <Section id="faq">
    <div className="mx-auto max-w-2xl">
      <h2 className="text-center text-[clamp(1.6rem,3vw,2.5rem)] font-bold tracking-tight text-white">
        Häufige Fragen
      </h2>
      <div className="mt-8">
        {faqItems.map((item) => (
          <FAQItem key={item.q} {...item} />
        ))}
      </div>
    </div>
  </Section>
);

/* ─── final CTA ─── */
const FinalCTA = () => (
  <Section>
    <div className="relative overflow-hidden rounded-2xl border border-[#2c2a5e] bg-[#0f1225] p-8 sm:p-12">
      <div className="absolute -right-20 -top-20 h-60 w-60 rounded-full bg-[radial-gradient(circle,rgba(75,70,200,0.2),transparent_70%)]" />
      <div className="absolute -bottom-16 -left-16 h-48 w-48 rounded-full bg-[radial-gradient(circle,rgba(125,227,255,0.1),transparent_70%)]" />
      <div className="relative text-center">
        <h2 className="text-[clamp(1.6rem,3vw,2.5rem)] font-bold tracking-tight text-white">
          Mach mehr aus deinem Discord‑Server.
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-[1.02rem] leading-relaxed text-[#a8b0cc]">
          Starte mit Astra und verwalte Moderation, Support und Community‑Funktionen an einem zentralen Ort.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <a href={ctaLinks.invite} className={btnPrimary}>
            Astra jetzt hinzufügen <ArrowRight className="h-4 w-4" />
          </a>
          <a href={ctaLinks.dashboard} className={btnSecondary}>
            Dashboard entdecken
          </a>
        </div>
      </div>
    </div>
  </Section>
);

/* ─── footer ─── */
const LandingFooter = () => (
  <footer className="border-t border-[#1c2038] pt-10 pb-6">
    <div className="grid grid-cols-1 gap-8 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1.9fr)]">
      <div>
        <a href={ctaLinks.home} className="inline-flex items-center gap-3 group">
          <div className="relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl border border-[#5f5ad6]/20 bg-[#4b46c8] shadow-lg transition-transform duration-200 group-hover:scale-105">
            <AstraLogo size={36} glow="soft" fill className="scale-[1.18]" alt="Astra" />
          </div>
          <div>
            <p className="text-[1.6rem] font-semibold leading-none tracking-tight text-white">Astra</p>
            <p className="text-sm text-[#8b93b3]">Discord Bot</p>
          </div>
        </a>
      </div>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
        {footerGroups.map((group) => (
          <div key={group.title}>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.08em] text-[#7b83a3]">{group.title}</p>
            <ul className="space-y-2">
              {group.links.map((link) => (
                <li key={link.label}>
                  <a href={link.href} className="text-sm text-[#9ca4c0] transition-colors duration-200 hover:text-white">{link.label}</a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
    <div className="mt-6 flex items-center gap-2.5">
      {footerSocialLinks.map(({ label, href, icon: Icon }) => (
        <a key={label} href={href} aria-label={label} className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#222842] bg-[#0f1225] text-[#9ca4c0] transition-colors duration-200 hover:border-[#4a5180] hover:text-white">
          <Icon className="h-4 w-4" />
        </a>
      ))}
    </div>
    <div className="mt-8 flex flex-wrap items-center justify-between gap-2 border-t border-[#1c2038] pt-4 text-sm text-[#6b7394]">
      <p>© 2026 Astra. Alle Rechte vorbehalten.</p>
      <div className="flex items-center gap-4">
        <CookieSettingsTrigger className="text-[#8b93b3] transition-colors duration-200 hover:text-white" />
        <p>v3.2.0</p>
      </div>
    </div>
  </footer>
);

/* ─── main page ─── */
export const LandingPage = () => {
  const { authenticated } = useAuth();

  return (
    <div className="min-h-screen bg-[#070912] text-white">
      {/* subtle static background glow */}
      <div className="pointer-events-none fixed inset-0 z-0">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_80%_10%,rgba(75,70,200,0.18)_0%,transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_20%_80%,rgba(125,227,255,0.06)_0%,transparent_50%)]" />
      </div>

      <div className="relative z-10">
        <SharedNavbar activeRoute="/" />
        <main className="mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <HeroSection authenticated={authenticated} />
          <TrustSection />
          <DashboardSection />
          <FeaturesSection />
          <StepsSection />
          <DevelopmentSection />
          <FAQSection />
          <FinalCTA />
          <LandingFooter />
        </main>
      </div>
    </div>
  );
};
