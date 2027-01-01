import React, { useState, useRef, useEffect } from 'react';
import { Layers, FileText, BarChart3, Shield, Home, Cog, LayoutDashboard, ChevronDown, BookOpen, Activity, Scale, FileCheck, ScrollText, ExternalLink, User } from 'lucide-react';
import { NavLink, useParams, Link, useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { categories, modulesRegistry } from '@/modules/registry';
import { AstraLogo } from '@/components/AstraLogo';
import { useBotStatusContext } from '@/contexts/BotStatusContext';
import { botStatusConfig } from '@/hooks/useBotStatus';
import { appConfig } from '@/lib/app-config';
import { useSidebar } from '@/contexts/SidebarContext';
import { useServerContext, type DisplayServer } from '@/contexts/ServerContext';

interface ServerSidebarProps {}

const NavItem: React.FC<{ to: string; icon: React.ElementType; label: string; onClick?: () => void; exact?: boolean }> = ({ to, icon: Icon, label, onClick, exact = true }) => {
  return (
    <NavLink
      to={to}
      onClick={onClick}
      className={({ isActive }) =>
        cn(
          'flex items-center gap-3 px-4 h-11 rounded-xl transition-all duration-200 border',
          isActive
            ? 'bg-[linear-gradient(90deg,rgba(83,76,205,0.6)_0%,rgba(83,76,205,0.3)_100%)] border-[#5f58d8] text-white shadow-[0_10px_26px_-18px_rgba(75,70,200,0.92)]'
            : 'text-[#acb3cf] border-transparent hover:text-[#f0f2ff] hover:bg-layout-hover hover:border-layout-divider'
        )
      }
      end={exact}
    >
      <Icon className={cn('w-5 h-5 text-[#9ea7c6]')} strokeWidth={2} />
      <span className="text-[1rem] sm:text-[1.06rem] lg:text-[1.12rem] font-medium leading-none">{label}</span>
    </NavLink>
  );
};

// --- Server Dropdown ---
const ServerDropdown: React.FC<{
  currentServer: DisplayServer;
  servers: DisplayServer[];
  onSelect: (server: DisplayServer) => void;
}> = ({ currentServer, servers, onSelect }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <div ref={ref} className="relative px-4 py-3">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl border border-[#2a2f45] bg-[#0e1120] hover:border-[#3d4260] transition-colors duration-200"
      >
        {currentServer.icon ? (
          <img src={currentServer.icon} alt={currentServer.name} className="w-8 h-8 rounded-lg object-cover shrink-0" />
        ) : (
          <div className="w-8 h-8 rounded-lg bg-[#4b46c8] text-white text-xs font-bold flex items-center justify-center shrink-0">
            {currentServer.initials}
          </div>
        )}
        <span className="flex-1 text-left text-[0.92rem] font-medium text-white truncate">{currentServer.name}</span>
        <ChevronDown className={cn('w-4 h-4 text-[#6b7194] transition-transform duration-200', open && 'rotate-180')} />
      </button>

      {open && (
        <div className="absolute left-4 right-4 top-full mt-1 z-50 rounded-xl border border-[#2a2f45] bg-[#0e1120] shadow-[0_12px_40px_rgba(0,0,0,0.5)] max-h-[280px] overflow-y-auto">
          {servers.map((s) => (
            <button
              key={s.id}
              onClick={() => { onSelect(s); setOpen(false); }}
              className={cn(
                'w-full flex items-center gap-3 px-3 py-2.5 text-left transition-colors duration-150 first:rounded-t-xl last:rounded-b-xl',
                s.id === currentServer.id
                  ? 'bg-[#4b46c8]/15 text-white'
                  : 'text-[#acb3cf] hover:bg-[#161a30] hover:text-white'
              )}
            >
              {s.icon ? (
                <img src={s.icon} alt={s.name} className="w-7 h-7 rounded-lg object-cover shrink-0" />
              ) : (
                <div className="w-7 h-7 rounded-lg bg-[#4b46c8] text-white text-[0.7rem] font-bold flex items-center justify-center shrink-0">
                  {s.initials}
                </div>
              )}
              <span className="flex-1 text-[0.88rem] font-medium truncate">{s.name}</span>
              {s.id === currentServer.id && (
                <div className="w-2 h-2 rounded-full bg-[#7de3ff] shrink-0" />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export const ServerSidebar: React.FC<ServerSidebarProps> = () => {
  const { guildId } = useParams();
  const base = `/servers/${guildId}`;
  const botStatus = useBotStatusContext();
  const sidebarStatusConfig = botStatusConfig[botStatus];
  const inviteUrl = appConfig.botInviteUrl;
  const { isOpen, isDesktop, close } = useSidebar();
  const { servers, selectedServer } = useServerContext();
  const navigate = useNavigate();

  // --- Custom Scrollbar (Android Chrome kompatibel) ---
  const contentRef = useRef<HTMLDivElement | null>(null);
  const thumbRef = useRef<HTMLDivElement | null>(null);
  const [scrollbarVisible, setScrollbarVisible] = useState(false);
  const [thumbTop, setThumbTop] = useState<number>(0);
  const [thumbHeight, setThumbHeight] = useState<number>(0);
  const hideTimerRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const resizeObsRef = useRef<ResizeObserver | null>(null);

  const scheduleHide = (delay = 900) => {
    if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
    hideTimerRef.current = window.setTimeout(() => {
      setScrollbarVisible(false);
    }, delay);
  };

  const recalcThumb = () => {
    const el = contentRef.current;
    if (!el) return;
    const ch = el.clientHeight;
    const sh = el.scrollHeight;
    const st = el.scrollTop;
    if (sh <= ch + 1) {
      // Kein Scrollbar nötig
      setThumbHeight(0);
      setThumbTop(0);
      return;
    }
    const MIN = 28; // px min Thumb
    const trackPadding = 16; // top+bottom padding der Track-Fläche (inset-y-2)
    const trackH = Math.max(0, ch - trackPadding);
    const h = Math.max(MIN, Math.round((ch * ch) / sh));
    const maxTop = trackH - h;
    const ratio = st / (sh - ch);
    const top = Math.round((trackPadding / 2) + ratio * Math.max(0, maxTop));
    setThumbHeight(h);
    setThumbTop(top);
  };

  const onScroll = () => {
    // Sichtbar machen und Thumb position aktuell halten (rAF zur Entzerrung)
    if (!scrollbarVisible) setScrollbarVisible(true);
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(recalcThumb);
    scheduleHide(700); // kurze Inaktivitätszeit, verhindert Flackern bei Pausen
  };

  useEffect(() => {
    // Initial berechnen und Observer anbinden
    recalcThumb();
    const el = contentRef.current;
    if (!el) return;
    // Resize beobachten (Inhalt/Container)
    const ro = new ResizeObserver(() => {
      recalcThumb();
    });
    ro.observe(el);
    resizeObsRef.current = ro;
    // Auch bei Fenster-Resize vorsorglich aktualisieren
    const onWin = () => recalcThumb();
    window.addEventListener('resize', onWin);
    return () => {
      window.removeEventListener('resize', onWin);
      if (resizeObsRef.current) resizeObsRef.current.disconnect();
      if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const handleServerSwitch = (server: DisplayServer) => {
    navigate(`/servers/${server.id}`);
    if (!isDesktop) close();
  };

  return (
    <aside
      className={cn(
        'sidebar w-[278px] h-[100dvh] bg-layout-sidebar/98 border-r border-layout-divider flex flex-col fixed left-0 top-0 z-[65] transition-transform duration-300 backdrop-blur-xl shadow-[20px_0_44px_-28px_rgba(0,0,0,0.95)]',
        'overflow-hidden',
        isDesktop ? 'translate-x-0' : (isOpen ? 'translate-x-0' : '-translate-x-full')
      )}
      aria-hidden={!isDesktop && !isOpen}
    >
      {/* Branding */}
      <div className="pl-[68px] lg:pl-8 pr-6 pt-5 pb-4 flex items-center gap-4 min-h-[78px] border-b border-layout-divider">
        <Link to="/servers" className="relative flex items-center justify-center w-[56px] h-[56px] bg-[#463fb9] rounded-2xl shadow-astra-glow border border-[#4f4ab6]/45 overflow-hidden shrink-0">
          <AstraLogo size={56} glow="soft" fill className="scale-[1.18]" />
        </Link>
        <div className="flex-1 min-w-0">
          <h1 className="text-white font-bold text-[2.1rem] leading-none tracking-[-0.02em]">Astra</h1>
          <p className="text-[#a0a6c3] text-[1.12rem] font-medium leading-none -mt-0.5">Dashboard</p>
        </div>
      </div>

      {/* Server Dropdown */}
      {selectedServer && (
        <ServerDropdown
          currentServer={selectedServer}
          // Dropdown soll nur Server mit installierter Astra-Instanz anzeigen
          servers={servers.filter(s => s.astraInstalled)}
          onSelect={handleServerSwitch}
        />
      )}

      {/* Navigation + Custom Scrollbar Overlay */}
      <div className="relative flex-1 min-h-0 min-w-0">
        {/* Scroll-Content (einziger Scrollcontainer) */}
        <div
          ref={contentRef}
          onScroll={onScroll}
          className="as-scroll-content absolute inset-0 overflow-y-auto px-4 space-y-7 pt-3 pb-6"
        >
          <div className="space-y-2">
            <p className="px-4 text-[0.72rem] sm:text-[0.68rem] font-semibold text-[#7f89aa] uppercase tracking-[0.08em] mb-3">
              Serververwaltung
            </p>
            <div className="space-y-1">
              <NavItem to={base} icon={Home} label="Übersicht" onClick={!isDesktop ? close : undefined} />
              <NavItem to={`${base}/settings`} icon={Cog} label="Bot Personalisierung" onClick={!isDesktop ? close : undefined} />
              <NavItem to={`${base}/modules`} icon={Layers} label="Module" onClick={!isDesktop ? close : undefined} />
            </div>
          </div>

          <div className="space-y-2">
            <p className="px-4 text-[0.72rem] sm:text-[0.68rem] font-semibold text-[#7f89aa] uppercase tracking-[0.08em] mb-3">
              Administration
            </p>
            <div className="space-y-1">
              <NavItem to={`${base}/logs`} icon={FileText} label="Logs" onClick={!isDesktop ? close : undefined} />
              <NavItem to={`${base}/stats`} icon={BarChart3} label="Statistiken" onClick={!isDesktop ? close : undefined} />
              <NavItem to={`${base}/profile`} icon={User} label="Profil" onClick={!isDesktop ? close : undefined} />
            </div>
          </div>

          {/* Module aus Registry */}
          <div className="space-y-2">
            <p className="px-4 text-[0.72rem] sm:text-[0.68rem] font-semibold text-[#7f89aa] uppercase tracking-[0.08em] mb-3">
              Module
            </p>
            <div className="space-y-1">
              {categories
                .filter((c) => c.id !== 'all')
                .map((cat) => {
                  const items = modulesRegistry.filter((m) => m.category === cat.id);
                  if (items.length === 0) return null;
                  return (
                    <React.Fragment key={cat.id}>
                      {items.map((m) => (
                        <NavItem
                          key={m.key}
                          to={m.buildPath(String(guildId))}
                          icon={m.icon as any}
                          label={m.name}
                          onClick={!isDesktop ? close : undefined}
                          exact={false}
                        />
                      ))}
                    </React.Fragment>
                  );
                })}
            </div>
          </div>
        </div>

        {/* Custom Scrollbar Overlay (sichtbar nur beim Scrollen) */}
        <div
          className="pointer-events-none absolute inset-y-0 right-[6px] lg:right-[8px] flex items-stretch"
          style={{ opacity: scrollbarVisible ? 1 : 0, transition: 'opacity 180ms ease' }}
        >
          <div className="relative w-[10px] lg:w-[12px]">
            {/* Kein dauerhafter Track, nur Thumb */}
            <div
              ref={thumbRef}
              className="absolute right-0 w-[4px] lg:w-[6px] rounded-full"
              style={{
                top: `${Math.max(0, thumbTop)}px`,
                height: `${Math.max(0, thumbHeight)}px`,
                background: 'linear-gradient(180deg, #7de3ff 0%, #4b46c8 100%)',
                boxShadow: '0 0 10px -4px rgba(125,227,255,0.6)',
              }}
            />
          </div>
        </div>
      </div>

      {/* Footer – dezent, ganz unten */}
      <div className="px-4 pt-4 pb-[max(env(safe-area-inset-bottom),1rem)] border-t border-layout-divider bg-[linear-gradient(180deg,rgba(15,15,27,0)_0%,rgba(15,15,27,0.52)_100%)]">
        {/* Invite Button */}
        <a
          href={inviteUrl || '#'}
          target="_blank"
          rel="noopener noreferrer"
          aria-disabled={!inviteUrl}
          title={inviteUrl ? 'Astra Bot einladen' : 'Invite-URL fehlt: VITE_BOT_INVITE_URL setzen'}
          className={cn(
            'w-full inline-flex items-center justify-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-[0.85rem] font-semibold tracking-wide transition-all duration-300 border-[#6861e1] bg-[linear-gradient(138deg,#6460e6_0%,#4b46c8_58%,#3e3aa2_100%)] text-white shadow-[0_14px_34px_-22px_rgba(92,84,219,0.98),0_0_0_1px_rgba(158,153,255,0.18)_inset]',
            inviteUrl ? 'hover:translate-y-[-1px] hover:scale-[1.01] hover:border-[#8881ff] hover:shadow-[0_20px_38px_-22px_rgba(110,100,255,1),0_0_0_1px_rgba(178,172,255,0.26)_inset] active:translate-y-0 active:scale-[0.985]' : 'opacity-80 cursor-not-allowed'
          )}
        >
          Astra einladen
        </a>

        {/* Dezente Footer-Links */}
        <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 justify-center">
          <Link to="/docs" onClick={!isDesktop ? close : undefined} className="text-[0.72rem] text-[#555a73] hover:text-[#8288a5] transition-colors">Docs</Link>
          <Link to="/status" onClick={!isDesktop ? close : undefined} className="text-[0.72rem] text-[#555a73] hover:text-[#8288a5] transition-colors">Status</Link>
          <Link to="/updates" onClick={!isDesktop ? close : undefined} className="text-[0.72rem] text-[#555a73] hover:text-[#8288a5] transition-colors">Updates</Link>
          <Link to="/datenschutz" onClick={!isDesktop ? close : undefined} className="text-[0.72rem] text-[#555a73] hover:text-[#8288a5] transition-colors">Datenschutz</Link>
          <Link to="/impressum" onClick={!isDesktop ? close : undefined} className="text-[0.72rem] text-[#555a73] hover:text-[#8288a5] transition-colors">Impressum</Link>
          <Link to="/nutzungsbedingungen" onClick={!isDesktop ? close : undefined} className="text-[0.72rem] text-[#555a73] hover:text-[#8288a5] transition-colors">AGB</Link>
        </div>

        {/* Status bar */}
        <div className="mt-3 flex items-center justify-between rounded-xl border border-layout-divider bg-layout-hover px-3 py-2.5 text-[11px] text-[#9ca2be]">
          <span className="font-semibold">v3.2.0</span>
          <div className="flex items-center gap-2">
            <div className={`w-2.5 h-2.5 rounded-full ${sidebarStatusConfig.dotColor}`} />
            <span className="font-medium text-[#c9cedf]">{sidebarStatusConfig.labelShort || 'Lade…'}</span>
          </div>
        </div>
      </div>
      {/* Native Scrollbar deaktivieren, Touch-Scrolling bleibt erhalten */}
      <style>{`
        .as-scroll-content{ -webkit-overflow-scrolling: touch; scrollbar-width: none; -ms-overflow-style: none; }
        .as-scroll-content::-webkit-scrollbar{ width: 0; height: 0; display: none; }
      `}</style>
    </aside>
  );
};

export default ServerSidebar;
