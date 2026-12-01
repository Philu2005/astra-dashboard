import {
  Home, Cog, Layers, Shield, FileText, BarChart3, Users, Layout, Zap,
  Ticket, Star, Trophy, UserPlus, ShieldAlert, History,
  Bell, User, ChevronDown, Activity, Globe, Cpu, LayoutDashboard,
  MessageSquare, HelpCircle, BookOpen,
} from 'lucide-react';
import { AstraLogo } from '@/components/AstraLogo';

/* ────────────────────────────────────────────
   Astra Mascot – a friendly character derived
   from the Astra logo/brand colours
   ──────────────────────────────────────────── */
const AstraMascot = () => (
  <div className="flex flex-col items-center gap-1 mb-2 select-none pointer-events-none">
    {/* Mascot body – a cute rounded character using Astra brand colours */}
    <div className="relative">
      {/* Soft glow behind mascot */}
      <div className="absolute -inset-4 rounded-full bg-[radial-gradient(circle,rgba(125,227,255,0.15)_0%,transparent_70%)]" />

      {/* Main body */}
      <div className="relative w-16 h-16 rounded-[1.25rem] bg-gradient-to-br from-[#5a54d4] via-[#4b46c8] to-[#3e3aa2] shadow-[0_8px_24px_-8px_rgba(75,70,200,0.6)] border border-[#6d66e8]/40 flex items-center justify-center overflow-hidden">
        {/* Inner face area */}
        <div className="relative z-10 flex flex-col items-center">
          {/* Eyes */}
          <div className="flex gap-[10px] mb-[3px]">
            <div className="w-[7px] h-[9px] rounded-full bg-white shadow-[0_0_6px_rgba(125,227,255,0.8)]">
              <div className="w-[3px] h-[3px] rounded-full bg-[#1a1e36] mt-[2px] ml-[2.5px]" />
            </div>
            <div className="w-[7px] h-[9px] rounded-full bg-white shadow-[0_0_6px_rgba(125,227,255,0.8)]">
              <div className="w-[3px] h-[3px] rounded-full bg-[#1a1e36] mt-[2px] ml-[1.5px]" />
            </div>
          </div>
          {/* Smile */}
          <div className="w-[12px] h-[6px] border-b-[2px] border-[#7de3ff] rounded-b-full" />
        </div>

        {/* Subtle shine overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-white/10 to-transparent rounded-[1.25rem]" style={{ height: '50%' }} />

        {/* Astra logo watermark in body */}
        <div className="absolute bottom-0.5 right-0.5 opacity-20">
          <AstraLogo size={14} fill />
        </div>
      </div>

      {/* Small antenna / spark on top */}
      <div className="absolute -top-2 left-1/2 -translate-x-1/2 flex flex-col items-center">
        <div className="w-[3px] h-[6px] bg-gradient-to-t from-[#5a54d4] to-[#7de3ff] rounded-full" />
        <div className="w-[5px] h-[5px] rounded-full bg-[#7de3ff] shadow-[0_0_8px_rgba(125,227,255,0.9)] -mt-[1px]" />
      </div>

      {/* Small floating sparkles */}
      <div className="absolute -right-3 top-1 w-[4px] h-[4px] rounded-full bg-[#7de3ff]/60 animate-pulse" />
      <div className="absolute -left-2 top-4 w-[3px] h-[3px] rounded-full bg-[#a78bfa]/50 animate-pulse" style={{ animationDelay: '0.5s' }} />
    </div>

    {/* Speech bubble hint */}
    <div className="relative mt-1">
      <div className="bg-[#1a1e36]/80 border border-[#2d3246] rounded-lg px-2.5 py-1 text-[8px] text-[#9ca4c0] font-medium">
        Willkommen bei Astra! ✨
      </div>
      {/* Bubble arrow */}
      <div className="absolute -top-[4px] left-1/2 -translate-x-1/2 w-0 h-0 border-l-[4px] border-l-transparent border-r-[4px] border-r-transparent border-b-[4px] border-b-[#2d3246]" />
    </div>
  </div>
);

/* ────────────────────────────────────────────
   Mini sidebar item
   ──────────────────────────────────────────── */
const SidebarItem = ({ icon: Icon, label, active = false }: { icon: React.ElementType; label: string; active?: boolean }) => (
  <div className={`flex items-center gap-[5px] px-[6px] py-[3px] rounded-md text-[6px] leading-none ${
    active
      ? 'bg-[linear-gradient(90deg,rgba(83,76,205,0.6)_0%,rgba(83,76,205,0.3)_100%)] text-white font-semibold border border-[#5f58d8]/60'
      : 'text-[#8b93b3] border border-transparent'
  }`}>
    <Icon className="w-[7px] h-[7px] shrink-0" strokeWidth={2} />
    <span className="truncate">{label}</span>
  </div>
);

/* ────────────────────────────────────────────
   Dashboard Miniature – faithful reproduction
   of the real Astra Dashboard overview
   ──────────────────────────────────────────── */
const DashboardMiniature = () => (
  <div className="relative rounded-xl border border-[#2d3246] bg-[#0d0f1e] shadow-2xl overflow-hidden select-none pointer-events-none">
    <div className="flex h-full">
      {/* ── A. Left Sidebar ── */}
      <div className="w-[90px] shrink-0 border-r border-[#2d3246] bg-[#0c0e1c] flex flex-col">
        {/* Sidebar branding */}
        <div className="flex items-center gap-[5px] px-[8px] py-[7px] border-b border-[#2d3246]">
          <div className="w-[16px] h-[16px] rounded-md bg-[#463fb9] flex items-center justify-center overflow-hidden shrink-0">
            <AstraLogo size={16} fill />
          </div>
          <div className="min-w-0">
            <div className="text-[7px] font-bold text-white leading-none">Astra</div>
            <div className="text-[5px] text-[#a0a6c3] leading-none mt-[1px]">Dashboard</div>
          </div>
        </div>

        {/* Nav sections */}
        <div className="flex-1 overflow-hidden px-[5px] py-[5px] space-y-[6px]">
          {/* Serververwaltung */}
          <div>
            <div className="text-[4.5px] font-semibold text-[#7f89aa] uppercase tracking-wider px-[6px] mb-[3px]">Serververwaltung</div>
            <div className="space-y-[1px]">
              <SidebarItem icon={Home} label="Übersicht" active />
              <SidebarItem icon={Cog} label="Einstellungen" />
              <SidebarItem icon={Layers} label="Module" />
            </div>
          </div>

          {/* Administration */}
          <div>
            <div className="text-[4.5px] font-semibold text-[#7f89aa] uppercase tracking-wider px-[6px] mb-[3px]">Administration</div>
            <div className="space-y-[1px]">
              <SidebarItem icon={Shield} label="Berechtigungen" />
              <SidebarItem icon={FileText} label="Logs" />
              <SidebarItem icon={BarChart3} label="Statistiken" />
            </div>
          </div>

          {/* Module */}
          <div>
            <div className="text-[4.5px] font-semibold text-[#7f89aa] uppercase tracking-wider px-[6px] mb-[3px]">Module</div>
            <div className="space-y-[1px]">
              <SidebarItem icon={Ticket} label="Tickets" />
              <SidebarItem icon={ShieldAlert} label="Automod" />
              <SidebarItem icon={Star} label="Reaction Roles" />
              <SidebarItem icon={Trophy} label="Levels" />
              <SidebarItem icon={UserPlus} label="Joinroles" />
            </div>
          </div>

          {/* Allgemein */}
          <div>
            <div className="text-[4.5px] font-semibold text-[#7f89aa] uppercase tracking-wider px-[6px] mb-[3px]">Allgemein</div>
            <div className="space-y-[1px]">
              <SidebarItem icon={LayoutDashboard} label="Meine Server" />
              <SidebarItem icon={HelpCircle} label="Support" />
              <SidebarItem icon={BookOpen} label="Dokumentation" />
            </div>
          </div>
        </div>

        {/* Sidebar footer */}
        <div className="px-[6px] py-[5px] border-t border-[#2d3246]">
          <div className="flex items-center justify-between text-[5px] text-[#9ca2be] bg-[#1a1e36]/60 rounded-md px-[5px] py-[3px] border border-[#2d3246]">
            <span className="font-semibold">v3.2.0</span>
            <div className="flex items-center gap-[2px]">
              <div className="w-[4px] h-[4px] rounded-full bg-[#34d399]" />
              <span className="text-[#c9cedf]">Online</span>
            </div>
          </div>
        </div>
      </div>

      {/* ── Main content area ── */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* ── B. Top Navigation Bar ── */}
        <div className="flex items-center justify-between px-[10px] py-[5px] border-b border-[#2d3246] bg-[#0f1120]">
          {/* Server selector */}
          <div className="flex items-center gap-[4px]">
            <div className="w-[12px] h-[12px] rounded-full bg-[#2d3246] flex items-center justify-center">
              <span className="text-[5px] text-[#8b93b3] font-bold">A</span>
            </div>
            <span className="text-[6px] text-[#c1c7de] font-medium">Astra Community</span>
            <ChevronDown className="w-[6px] h-[6px] text-[#6b7194]" />
          </div>
          {/* Right actions */}
          <div className="flex items-center gap-[6px]">
            <div className="flex items-center gap-[3px] bg-[#4b46c8]/20 border border-[#4b46c8]/40 rounded-md px-[5px] py-[2px]">
              <UserPlus className="w-[6px] h-[6px] text-[#9d94ff]" />
              <span className="text-[5px] text-[#9d94ff] font-medium">Einladen</span>
            </div>
            <div className="relative">
              <Bell className="w-[8px] h-[8px] text-[#8b93b3]" />
              <div className="absolute -top-[1px] -right-[1px] w-[4px] h-[4px] rounded-full bg-[#ef4444]" />
            </div>
            <div className="flex items-center gap-[3px]">
              <div className="w-[12px] h-[12px] rounded-full bg-gradient-to-br from-[#4b46c8] to-[#7de3ff] flex items-center justify-center">
                <User className="w-[6px] h-[6px] text-white" />
              </div>
            </div>
          </div>
        </div>

        {/* ── Main scrollable content ── */}
        <div className="flex-1 min-w-0 flex">
          {/* Left + Center content */}
          <div className="flex-1 min-w-0 p-[8px] space-y-[6px]">
            {/* ── C. Welcome Section ── */}
            <div className="space-y-[1px]">
              <div className="flex items-center gap-[4px]">
                <span className="text-[9px] font-semibold text-white leading-none">Willkommen zurück, Philipp</span>
                <span className="text-[8px]">👋</span>
              </div>
              <p className="text-[5.5px] text-[#c1c7de] leading-tight">Verwalte deine Server, Module und Einstellungen von Astra.</p>
            </div>

            {/* ── D. Stat Cards ── */}
            <div className="grid grid-cols-4 gap-[4px]">
              {[
                { icon: Layout, label: 'Server', val: '3', color: 'text-[#7de3ff]' },
                { icon: Users, label: 'Nutzer', val: '4.821', color: 'text-[#a78bfa]' },
                { icon: Zap, label: 'Befehle (24h)', val: '1.247', color: 'text-[#f59e0b]' },
                { icon: Shield, label: 'Aktive Module', val: '8 / 10', color: 'text-[#34d399]' },
              ].map((s) => (
                <div key={s.label} className="rounded-lg border border-[#2d3246] bg-[linear-gradient(180deg,#141728_0%,#121524_100%)] p-[5px]">
                  <div className="flex items-center gap-[3px] mb-[3px]">
                    <s.icon className={`w-[7px] h-[7px] ${s.color}`} />
                    <span className="text-[5px] text-[#6b7194] font-medium">{s.label}</span>
                  </div>
                  <p className="text-[9px] font-bold text-white leading-none">{s.val}</p>
                </div>
              ))}
            </div>

            {/* ── E. Quick Access ── */}
            <div className="rounded-lg border border-[#2d3246] bg-[linear-gradient(180deg,#141728_0%,#121524_100%)] p-[6px]">
              <div className="flex items-center gap-[4px] mb-[5px]">
                <Zap className="w-[7px] h-[7px] text-[#9d94ff]" />
                <span className="text-[7px] font-semibold text-white">Schnellzugriff</span>
              </div>
              <div className="grid grid-cols-3 gap-[4px]">
                {[
                  { icon: Ticket, label: 'Tickets', desc: 'Konfigurieren', color: 'text-[#7de3ff]' },
                  { icon: ShieldAlert, label: 'Automod', desc: 'Regeln verwalten', color: 'text-[#a78bfa]' },
                  { icon: History, label: 'Modlog', desc: 'Events & Logs', color: 'text-[#f59e0b]' },
                  { icon: Star, label: 'Reaction Roles', desc: 'Rollen über Reaktionen', color: 'text-[#f59e0b]' },
                  { icon: Trophy, label: 'Levels', desc: 'XP & Level-System', color: 'text-[#7de3ff]' },
                  { icon: UserPlus, label: 'Joinroles', desc: 'Rollen bei Beitritt', color: 'text-[#34d399]' },
                ].map((m) => (
                  <div key={m.label} className="flex items-center gap-[4px] rounded-md bg-[#1a1e36]/60 border border-[#2d3246] p-[4px]">
                    <div className="w-[14px] h-[14px] rounded-md bg-[#1f2338] border border-[#373c53] flex items-center justify-center shrink-0">
                      <m.icon className={`w-[7px] h-[7px] ${m.color}`} />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[5.5px] font-semibold text-white leading-none truncate">{m.label}</div>
                      <div className="text-[4.5px] text-[#8b93b3] leading-none mt-[1px] truncate">{m.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* ── F. Recent Activities ── */}
            <div className="rounded-lg border border-[#2d3246] bg-[linear-gradient(180deg,#141728_0%,#121524_100%)] p-[6px]">
              <div className="flex items-center gap-[4px] mb-[4px]">
                <History className="w-[7px] h-[7px] text-[#9d94ff]" />
                <span className="text-[7px] font-semibold text-white">Letzte Aktivitäten</span>
              </div>
              <div className="space-y-[3px]">
                {[
                  { icon: History, text: 'Ticketsystem aktualisiert', sub: 'Astra Community', time: 'vor 12 Min', color: 'text-[#a78bfa]' },
                  { icon: UserPlus, text: 'Joinrole hinzugefügt', sub: 'Astra Community', time: 'vor 37 Min', color: 'text-[#34d399]' },
                  { icon: ShieldAlert, text: 'Automod-Regel angepasst', sub: 'Gaming Lounge', time: 'vor 1 Std', color: 'text-[#7de3ff]' },
                  { icon: Shield, text: 'Moderatorenrechte gesetzt', sub: 'Astra Community', time: 'vor 2 Std', color: 'text-[#f59e0b]' },
                  { icon: Trophy, text: 'Level-Belohnung aktualisiert', sub: 'Creator Hub', time: 'vor 3 Std', color: 'text-[#9d94ff]' },
                ].map((a) => (
                  <div key={a.text} className="flex items-center gap-[4px] rounded-md px-[4px] py-[2.5px]">
                    <div className="w-[12px] h-[12px] rounded-md bg-[#1f2338] border border-[#373c53] flex items-center justify-center shrink-0">
                      <a.icon className={`w-[6px] h-[6px] ${a.color}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-[5.5px] font-medium text-white leading-none truncate">{a.text}</div>
                      <div className="text-[4.5px] text-[#8b93b3] leading-none mt-[1px]">{a.sub}</div>
                    </div>
                    <span className="text-[4.5px] text-[#6b7194] whitespace-nowrap shrink-0">{a.time}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ── G. Right Info Column ── */}
          <div className="w-[110px] shrink-0 border-l border-[#2d3246] p-[6px] space-y-[6px]">
            {/* Bot Status Card */}
            <div className="rounded-lg border border-[#2d3246] bg-[linear-gradient(180deg,#141728_0%,#121524_100%)] p-[6px] space-y-[5px]">
              <div className="flex items-center gap-[4px]">
                <div className="w-[16px] h-[16px] rounded-md bg-[#4b46c8] flex items-center justify-center overflow-hidden shrink-0">
                  <AstraLogo size={16} fill />
                </div>
                <div className="min-w-0">
                  <div className="text-[6px] font-semibold text-white leading-none">Astra Bot</div>
                  <div className="text-[4.5px] text-[#9399b5] leading-none mt-[1px] uppercase tracking-wider">v3.2.0</div>
                </div>
                <span className="ml-auto text-[4.5px] font-semibold bg-[#162a1e] text-[#34d399] px-[4px] py-[1.5px] rounded-full border border-[#34d399]/20">Online</span>
              </div>

              <div className="h-px bg-[#2e3449]" />

              {/* Latenz / Uptime / Speicher */}
              <div className="grid grid-cols-3 gap-[3px]">
                {[
                  { icon: Activity, label: 'Latenz', val: '32 ms', valColor: 'text-emerald-300' },
                  { icon: Globe, label: 'Uptime', val: '99,98 %', valColor: 'text-white' },
                  { icon: Cpu, label: 'Speicher', val: '312 MB', valColor: 'text-white' },
                ].map((s) => (
                  <div key={s.label} className="space-y-[2px]">
                    <div className="flex items-center gap-[2px] text-[#8288a5]">
                      <s.icon className="w-[5px] h-[5px]" />
                      <span className="text-[4px] font-medium uppercase tracking-wider">{s.label}</span>
                    </div>
                    <p className={`text-[7px] font-semibold leading-none ${s.valColor}`}>{s.val}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Commands Chart */}
            <div className="rounded-lg border border-[#2d3246] bg-[linear-gradient(180deg,#141728_0%,#121524_100%)] p-[6px] space-y-[4px]">
              <div className="flex items-center gap-[3px]">
                <BarChart3 className="w-[7px] h-[7px] text-[#9d94ff]" />
                <span className="text-[6px] font-semibold text-white leading-none">Befehle</span>
                <span className="text-[4.5px] text-[#9299b4] font-medium">(7 Tage)</span>
              </div>

              {/* Mini chart SVG */}
              <svg viewBox="0 0 100 45" className="w-full h-auto" aria-hidden="true">
                <defs>
                  <linearGradient id="heroChartGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#7e5dff" stopOpacity="0.4" />
                    <stop offset="100%" stopColor="#4b46c8" stopOpacity="0" />
                  </linearGradient>
                  <linearGradient id="heroLineGrad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#7f6aff" />
                    <stop offset="100%" stopColor="#9b8bff" />
                  </linearGradient>
                </defs>
                {/* Grid lines */}
                {[10, 20, 30].map((y) => (
                  <line key={y} x1="8" y1={y} x2="96" y2={y} stroke="#2d3246" strokeWidth="0.3" />
                ))}
                {/* Area fill */}
                <path
                  d="M8 35 L22 28 L38 18 L54 22 L68 12 L82 16 L96 8 L96 40 L8 40 Z"
                  fill="url(#heroChartGrad)"
                />
                {/* Line */}
                <path
                  d="M8 35 L22 28 L38 18 L54 22 L68 12 L82 16 L96 8"
                  fill="none"
                  stroke="url(#heroLineGrad)"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* Data points */}
                {[
                  [8, 35], [22, 28], [38, 18], [54, 22], [68, 12], [82, 16], [96, 8],
                ].map(([cx, cy], i) => (
                  <circle key={i} cx={cx} cy={cy} r="1.5" fill="#9b8bff" stroke="#0d0f1e" strokeWidth="0.5" />
                ))}
                {/* Day labels */}
                {['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map((d, i) => (
                  <text key={d} x={8 + i * 14.67} y="44" fill="#6b7194" fontSize="3.5" textAnchor="middle">{d}</text>
                ))}
              </svg>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
);

/* ────────────────────────────────────────────
   Exported Hero Product Preview
   ──────────────────────────────────────────── */
export const HeroDashboardPreview = () => (
  <div className="relative mx-auto w-full max-w-[580px] lg:mx-0">
    <div className="absolute -inset-8 rounded-3xl bg-[radial-gradient(ellipse_at_center,rgba(75,70,200,0.12),transparent_70%)]" />
    <div className="relative flex flex-col items-center">
      {/* 1. Mascot */}
      <AstraMascot />
      {/* 2. Dashboard Miniature */}
      <DashboardMiniature />
    </div>
  </div>
);
