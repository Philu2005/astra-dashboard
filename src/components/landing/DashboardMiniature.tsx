import {
  Home, Cog, Layers, Shield, FileText, BarChart3, Users, Layout, Zap,
  Ticket, Star, Trophy, UserPlus, ShieldAlert, History,
  Bell, User, ChevronDown, Activity, Globe, Cpu, LayoutDashboard,
  MessageSquare, HelpCircle, BookOpen, ArrowRight,
} from 'lucide-react';
import { AstraLogo } from '@/components/AstraLogo';

/* ────────────────────────────────────────────
   Sidebar nav item (miniature)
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
   DashboardMiniature – faithful reproduction
   of the real Astra Dashboard overview page.
   Pure visual preview, no interactivity.
   ──────────────────────────────────────────── */
export const DashboardMiniature = () => (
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
        <div className="px-[6px] py-[5px] border-t border-[#2d3246] space-y-[3px]">
          <div className="bg-[linear-gradient(138deg,#6460e6_0%,#4b46c8_58%)] rounded-md px-[6px] py-[3px] text-[5px] text-white font-semibold text-center">
            Astra einladen
          </div>
          <div className="flex items-center justify-between rounded-md border border-[#2d3246] bg-[#171c34] px-[5px] py-[2px] text-[4.5px] text-[#9ca2be]">
            <span className="font-semibold">v3.2.0</span>
            <div className="flex items-center gap-[3px]">
              <div className="w-[4px] h-[4px] rounded-full bg-emerald-400" />
              <span className="text-[#c9cedf]">Online</span>
            </div>
          </div>
        </div>
      </div>

      {/* ── Main content area ── */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* ── B. Top Navigation Bar ── */}
        <div className="flex items-center justify-between px-[8px] py-[5px] border-b border-[#2d3246] bg-[#0d0f1e]">
          {/* Server selector */}
          <div className="flex items-center gap-[4px]">
            <div className="w-[12px] h-[12px] rounded-full bg-[#5865F2] flex items-center justify-center">
              <span className="text-[5px] text-white font-bold">A</span>
            </div>
            <span className="text-[6px] text-white font-medium">Astra Community</span>
            <ChevronDown className="w-[6px] h-[6px] text-[#8b93b3]" />
          </div>
          {/* Right actions */}
          <div className="flex items-center gap-[6px]">
            <div className="flex items-center gap-[3px] rounded-md bg-[#4b46c8]/30 px-[5px] py-[2px]">
              <UserPlus className="w-[6px] h-[6px] text-[#9d94ff]" />
              <span className="text-[5px] text-[#c8ccde] font-medium">Einladen</span>
            </div>
            <Bell className="w-[8px] h-[8px] text-[#8b93b3]" />
            <div className="w-[12px] h-[12px] rounded-full bg-[#2d3246] flex items-center justify-center">
              <User className="w-[7px] h-[7px] text-[#8b93b3]" />
            </div>
          </div>
        </div>

        {/* ── Scrollable content ── */}
        <div className="flex-1 overflow-hidden">
          <div className="flex h-full">
            {/* ── Left + Center content ── */}
            <div className="flex-1 min-w-0 p-[8px] space-y-[6px]">
              {/* ── C. Welcome area ── */}
              <div>
                <div className="text-[9px] font-semibold text-white leading-tight flex items-center gap-[4px]">
                  Willkommen zurück, Philipp <span className="text-[8px]">👋</span>
                </div>
                <div className="text-[5.5px] text-[#c1c7de] mt-[1px]">Verwalte deine Server, Module und Einstellungen von Astra.</div>
              </div>

              {/* ── D. Stat Cards ── */}
              <div className="grid grid-cols-4 gap-[4px]">
                {[
                  { title: 'Server', value: '3', icon: Layout, color: '#9d94ff' },
                  { title: 'Nutzer', value: '1.247', icon: Users, color: '#9d94ff' },
                  { title: 'Befehle (24h)', value: '4.832', icon: Zap, color: '#9d94ff' },
                  { title: 'Aktive Module', value: '8 / 10', icon: Shield, color: '#9d94ff' },
                ].map((s) => (
                  <div key={s.title} className="rounded-lg border border-[#2d3246] bg-[linear-gradient(180deg,#141728_0%,#121524_100%)] p-[5px]">
                    <div className="flex items-center gap-[3px] mb-[2px]">
                      <s.icon className="w-[6px] h-[6px]" style={{ color: s.color }} strokeWidth={2} />
                      <span className="text-[4.5px] text-[#8b93b3] font-medium">{s.title}</span>
                    </div>
                    <div className="text-[8px] font-bold text-white leading-none">{s.value}</div>
                  </div>
                ))}
              </div>

              {/* ── E. Quick Access ── */}
              <div className="rounded-lg border border-[#2d3246] bg-[linear-gradient(180deg,#141728_0%,#121524_100%)] p-[5px]">
                <div className="flex items-center gap-[3px] mb-[4px]">
                  <Zap className="w-[6px] h-[6px] text-[#9d94ff]" />
                  <span className="text-[6px] font-semibold text-white">Schnellzugriff</span>
                </div>
                <div className="grid grid-cols-3 gap-[3px]">
                  {[
                    { title: 'Tickets', desc: 'Konfigurieren', icon: Ticket },
                    { title: 'Automod', desc: 'Regeln verwalten', icon: ShieldAlert },
                    { title: 'Modlog', desc: 'Events & Logs', icon: History },
                    { title: 'Reaction Roles', desc: 'Rollen über Reaktionen', icon: Star },
                    { title: 'Levels', desc: 'XP & Level-System', icon: Trophy },
                    { title: 'Joinroles', desc: 'Rollen bei Beitritt', icon: UserPlus },
                  ].map((q) => (
                    <div key={q.title} className="flex items-center gap-[4px] rounded-md border border-[#2d3246] bg-[#171c34] p-[4px]">
                      <div className="w-[12px] h-[12px] rounded-md bg-[#1f2338] flex items-center justify-center shrink-0 border border-[#373c53]">
                        <q.icon className="w-[7px] h-[7px] text-[#a18fff]" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-[5px] font-semibold text-white leading-none truncate">{q.title}</div>
                        <div className="text-[4px] text-[#8b93b3] leading-none mt-[1px] truncate">{q.desc}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* ── F. Recent Activities ── */}
              <div className="rounded-lg border border-[#2d3246] bg-[linear-gradient(180deg,#141728_0%,#121524_100%)] p-[5px]">
                <div className="flex items-center justify-between mb-[4px]">
                  <div className="flex items-center gap-[3px]">
                    <History className="w-[6px] h-[6px] text-[#9d94ff]" />
                    <span className="text-[6px] font-semibold text-white">Letzte Aktivitäten</span>
                  </div>
                  <div className="flex items-center gap-[2px] text-[4px] text-[#9d94ff] font-medium">
                    ALLE AKTIVITÄTEN <ArrowRight className="w-[4px] h-[4px]" />
                  </div>
                </div>
                <div className="space-y-[2px]">
                  {[
                    { title: 'Ticketsystem aktualisiert', sub: 'Astra Community', time: 'vor 12 Min.', icon: History },
                    { title: 'Joinrole hinzugefügt', sub: 'Astra Community', time: 'vor 37 Min.', icon: UserPlus },
                    { title: 'Automod-Regel angepasst', sub: 'Gaming Lounge', time: 'vor 1 Std.', icon: ShieldAlert },
                    { title: 'Moderatorenrechte gesetzt', sub: 'Astra Community', time: 'vor 2 Std.', icon: Shield },
                    { title: 'Level-Belohnung aktualisiert', sub: 'Creator Hub', time: 'vor 3 Std.', icon: Trophy },
                  ].map((a, i) => (
                    <div key={i} className="flex items-center gap-[4px] rounded-md p-[3px]">
                      <div className="w-[12px] h-[12px] rounded-md bg-[#1f2338] flex items-center justify-center shrink-0 border border-[#373c53]">
                        <a.icon className="w-[7px] h-[7px] text-[#a18fff]" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-[5px] font-semibold text-white leading-none truncate">{a.title}</div>
                        <div className="text-[4px] text-[#989fbb] leading-none mt-[1px]">{a.sub}</div>
                      </div>
                      <span className="text-[4px] text-[#9ca2be] whitespace-nowrap">{a.time}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* ── G. Right Info Column ── */}
            <div className="w-[100px] shrink-0 p-[6px] space-y-[5px]">
              {/* Bot Status Card */}
              <div className="rounded-lg border border-[#2d3246] bg-[linear-gradient(180deg,#141728_0%,#121524_100%)] p-[5px] space-y-[4px]">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-[4px]">
                    <div className="w-[14px] h-[14px] rounded-md bg-[#4b46c8] flex items-center justify-center overflow-hidden shrink-0">
                      <AstraLogo size={14} fill />
                    </div>
                    <div>
                      <div className="text-[6px] font-semibold text-white leading-none">Astra Bot</div>
                      <div className="text-[4px] text-[#9399b5] uppercase tracking-wider mt-[1px]">v3.2.0</div>
                    </div>
                  </div>
                  <span className="text-[4px] font-semibold text-emerald-400 bg-emerald-400/10 border border-emerald-400/30 rounded-full px-[4px] py-[1px] uppercase tracking-wider">Online</span>
                </div>
                <div className="h-px bg-[#2e3449]" />
                <div className="grid grid-cols-3 gap-[3px]">
                  <div>
                    <div className="flex items-center gap-[2px] text-[#8288a5] mb-[1px]">
                      <Activity className="w-[5px] h-[5px]" />
                      <span className="text-[3.5px] font-medium uppercase tracking-wider">Latenz</span>
                    </div>
                    <div className="text-[6px] font-semibold text-emerald-300 leading-none">32 ms</div>
                  </div>
                  <div>
                    <div className="flex items-center gap-[2px] text-[#8288a5] mb-[1px]">
                      <Globe className="w-[5px] h-[5px]" />
                      <span className="text-[3.5px] font-medium uppercase tracking-wider">Uptime</span>
                    </div>
                    <div className="text-[6px] font-semibold text-white leading-none">99,98%</div>
                  </div>
                  <div>
                    <div className="flex items-center gap-[2px] text-[#8288a5] mb-[1px]">
                      <Cpu className="w-[5px] h-[5px]" />
                      <span className="text-[3.5px] font-medium uppercase tracking-wider">RAM</span>
                    </div>
                    <div className="text-[6px] font-semibold text-white leading-none">312 MB</div>
                  </div>
                </div>
              </div>

              {/* Commands Chart Card */}
              <div className="rounded-lg border border-[#2d3246] bg-[linear-gradient(180deg,#141728_0%,#121524_100%)] p-[5px]">
                <div className="flex items-center gap-[3px] mb-[4px]">
                  <BarChart3 className="w-[6px] h-[6px] text-[#9d94ff]" />
                  <span className="text-[5.5px] font-semibold text-white leading-none">Befehle</span>
                  <span className="text-[4px] text-[#9299b4] font-medium">(7 Tage)</span>
                </div>
                {/* Mini chart SVG */}
                <svg viewBox="0 0 88 40" className="w-full h-auto" aria-hidden="true">
                  <defs>
                    <linearGradient id="mini-chart-grad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#7e5dff" stopOpacity="0.45" />
                      <stop offset="100%" stopColor="#4b46c8" stopOpacity="0" />
                    </linearGradient>
                    <linearGradient id="mini-chart-line" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#7f6aff" />
                      <stop offset="100%" stopColor="#9b8bff" />
                    </linearGradient>
                  </defs>
                  {/* Grid lines */}
                  {[10, 20, 30].map((y) => (
                    <line key={y} x1="0" y1={y} x2="88" y2={y} stroke="#2a2f45" strokeWidth="0.5" opacity="0.4" />
                  ))}
                  {/* Area fill */}
                  <path
                    d="M4 28 L18 22 L32 30 L46 16 L60 12 L74 18 L84 8 L84 36 L4 36 Z"
                    fill="url(#mini-chart-grad)"
                  />
                  {/* Line */}
                  <path
                    d="M4 28 L18 22 L32 30 L46 16 L60 12 L74 18 L84 8"
                    fill="none"
                    stroke="url(#mini-chart-line)"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  {/* Data points */}
                  {[[4,28],[18,22],[32,30],[46,16],[60,12],[74,18],[84,8]].map(([cx,cy], i) => (
                    <circle key={i} cx={cx} cy={cy} r="1.5" fill="#8f6cff" stroke="#f3f4ff" strokeWidth="0.5" />
                  ))}
                  {/* Day labels */}
                  {['Mo','Di','Mi','Do','Fr','Sa','So'].map((d, i) => (
                    <text key={d} x={4 + i * (80/6)} y="39" fill="#8d93b0" fontSize="3" textAnchor="middle" fontWeight="600">{d}</text>
                  ))}
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
);
