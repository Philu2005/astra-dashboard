import React, { useState, useRef, useEffect } from 'react';
import {
  ChevronDown,
  Globe,
  Home,
  Cog,
  FileText,
  BookOpen,
  Headset,
  Bell,
  ExternalLink,
  Shield,
} from 'lucide-react';
import { NavLink, Link, useParams, useNavigate, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { categories, modulesRegistry } from '@/modules/registry';
import { AstraLogo } from '@/components/AstraLogo';
import { useBotStatusContext } from '@/contexts/BotStatusContext';
import { botStatusConfig } from '@/hooks/useBotStatus';
import { appConfig } from '@/lib/app-config';
import { useSidebar } from '@/contexts/SidebarContext';
import { useOptionalServerContext, type DisplayServer } from '@/contexts/ServerContext';
import { useAuth } from '@/contexts/AuthContext';

// --- Reusable NavItem (internal link with active state) ---
const NavItem: React.FC<{ to: string; icon: React.ElementType; label: string; end?: boolean; onClick?: () => void }> = ({ to, icon: Icon, label, end, onClick }) => (
  <NavLink
    to={to}
    onClick={onClick}
    end={end}
    className={({ isActive }) =>
      cn(
        'flex items-center gap-3 px-4 h-11 rounded-xl transition-all duration-200 border',
        isActive
          ? 'bg-[linear-gradient(90deg,rgba(83,76,205,0.6)_0%,rgba(83,76,205,0.3)_100%)] border-[#5f58d8] text-white shadow-[0_10px_26px_-18px_rgba(75,70,200,0.92)]'
          : 'text-[#acb3cf] border-transparent hover:text-[#f0f2ff] hover:bg-layout-hover hover:border-layout-divider'
      )
    }
  >
    <Icon className="w-5 h-5 text-[#9ea7c6]" strokeWidth={2} />
    <span className="text-[1rem] sm:text-[1.06rem] lg:text-[1.12rem] font-medium leading-none">{label}</span>
  </NavLink>
);

// --- Static NavItem (no active state, for global nav) ---
const GlobalNavItem: React.FC<{ href: string; icon: React.ElementType; label: string; external?: boolean; active?: boolean; onClick?: () => void }> = ({ href, icon: Icon, label, external, active, onClick }) => {
  const content = (
    <div
      className={cn(
        'flex items-center gap-3 px-4 h-11 rounded-xl cursor-pointer transition-all duration-200 group border',
        active
          ? 'bg-[linear-gradient(90deg,rgba(83,76,205,0.6)_0%,rgba(83,76,205,0.3)_100%)] border-[#5f58d8] text-white shadow-[0_10px_26px_-18px_rgba(75,70,200,0.92)]'
          : 'text-[#acb3cf] border-transparent hover:text-[#f0f2ff] hover:bg-layout-hover hover:border-layout-divider'
      )}
    >
      <Icon className={cn('w-5 h-5', active ? 'text-[#cbc3ff]' : 'text-[#9ea7c6] group-hover:text-[#cbc3ff]')} strokeWidth={2} />
      <span className="text-[1rem] sm:text-[1.06rem] lg:text-[1.12rem] font-medium flex-1 leading-none">{label}</span>
      {external && <ExternalLink className="w-3.5 h-3.5 opacity-50" />}
    </div>
  );

  if (external) return <a href={href} target="_blank" rel="noopener noreferrer" onClick={onClick}>{content}</a>;
  return <Link to={href} onClick={onClick}>{content}</Link>;
};

// --- Server selector (inline collapsible list) ---
const ServerSelector: React.FC<{
  servers: DisplayServer[];
  onSelect: (server: DisplayServer) => void;
  isOpen: boolean;
  onToggle: () => void;
  closeMobile?: () => void;
}> = ({ servers, onSelect, isOpen, onToggle, closeMobile }) => (
  <div>
    <button
      onClick={onToggle}
      className="w-full flex items-center gap-3 px-4 h-11 rounded-xl transition-all duration-200 border border-transparent text-[#acb3cf] hover:text-[#f0f2ff] hover:bg-layout-hover hover:border-layout-divider"
    >
      <Globe className="w-5 h-5 text-[#9ea7c6]" strokeWidth={2} />
      <span className="text-[1rem] sm:text-[1.06rem] lg:text-[1.12rem] font-medium flex-1 text-left leading-none">Server wählen</span>
      <ChevronDown className={cn('w-4 h-4 text-[#6b7194] transition-transform duration-200', isOpen && 'rotate-180')} />
    </button>
    {isOpen && (
      <div className="ml-4 mt-1 space-y-0.5">
        {servers.map((s) => (
          <button
            key={s.id}
            onClick={() => { onSelect(s); closeMobile?.(); }}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left transition-colors duration-150 text-[#acb3cf] hover:bg-[#161a30] hover:text-white"
          >
            {s.icon ? (
              <img src={s.icon} alt={s.name} className="w-7 h-7 rounded-lg object-cover shrink-0" />
            ) : (
              <div className="w-7 h-7 rounded-lg bg-[#4b46c8] text-white text-[0.7rem] font-bold flex items-center justify-center shrink-0">
                {s.initials}
              </div>
            )}
            <span className="flex-1 text-[0.88rem] font-medium truncate">{s.name}</span>
          </button>
        ))}
      </div>
    )}
  </div>
);

// --- Server Dropdown (after server selected) ---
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
    <div ref={ref} className="relative">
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
        <div className="absolute left-0 right-0 top-full mt-1 z-50 rounded-xl border border-[#2a2f45] bg-[#0e1120] shadow-[0_12px_40px_rgba(0,0,0,0.5)] max-h-[280px] overflow-y-auto">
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

// (alter FooterLink entfällt – Footer wird identisch zu ServerSidebar umgesetzt)

// ============================================================
// UNIFIED SIDEBAR
// ============================================================
export const UnifiedSidebar: React.FC = () => {
  const { guildId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const botStatus = useBotStatusContext();
  const sidebarStatusConfig = botStatusConfig[botStatus];
  const { isOpen, isDesktop, close } = useSidebar();
  const serverCtx = useOptionalServerContext();
  const servers = serverCtx?.servers ?? [];
  const selectedServer = serverCtx?.selectedServer ?? null;
  const { user } = useAuth();
  const [adminPermissions, setAdminPermissions] = useState<string[]>([]);
  const [isOwnerAdmin, setIsOwnerAdmin] = useState(false);
  const isAdmin = adminPermissions.length > 0;
  const hasSupportAccess = adminPermissions.includes('support_tickets');
  const hasUpdateAccess = adminPermissions.includes('updates_manage');

  useEffect(() => {
    let cancelled = false;

    const loadPermissions = async () => {
      try {
        const res = await fetch('/api/admin/me/permissions', {
          method: 'GET',
          credentials: 'include',
        });

        if (!res.ok) {
          if (!cancelled) {
            setAdminPermissions([]);
            setIsOwnerAdmin(false);
          }
          return;
        }

        const data = await res.json();
        if (!cancelled) {
          setAdminPermissions(Array.isArray(data?.permissions) ? data.permissions : []);
          setIsOwnerAdmin(Boolean(data?.isOwner));
        }
      } catch {
        if (!cancelled) {
          setAdminPermissions([]);
          setIsOwnerAdmin(false);
        }
      }
    };

    if (user?.id) {
      loadPermissions();
    } else {
      setAdminPermissions([]);
      setIsOwnerAdmin(false);
    }

    return () => {
      cancelled = true;
    };
  }, [user?.id]);
  const inviteUrl = appConfig.botInviteUrl;

  const hasServer = !!guildId && !!selectedServer;
  const base = hasServer ? `/servers/${guildId}` : '';

  const [serverListOpen, setServerListOpen] = useState(false);

  const closeMobile = !isDesktop ? close : undefined;

  const handleServerSwitch = (server: DisplayServer) => {
    navigate(`/servers/${server.id}`);
    setServerListOpen(false);
    if (!isDesktop) close();
  };

  return (
    <aside
      className={cn(
        'w-[278px] h-[100dvh] bg-layout-sidebar/98 border-r border-layout-divider flex flex-col fixed left-0 top-0 z-[65] backdrop-blur-xl shadow-[20px_0_44px_-28px_rgba(0,0,0,0.95)] transition-transform duration-300',
        isDesktop ? 'translate-x-0' : (isOpen ? 'translate-x-0' : '-translate-x-full')
      )}
      aria-hidden={!isDesktop && !isOpen}
    >
      {/* ── Branding ── */}
      <div className="px-6 lg:px-8 pt-5 pb-4 flex items-center gap-4 min-h-[78px] border-b border-layout-divider">
        <Link to="/servers" className="relative flex items-center justify-center w-[56px] h-[56px] bg-[#463fb9] rounded-2xl shadow-astra-glow border border-[#4f4ab6]/45 overflow-hidden shrink-0">
          <AstraLogo size={56} glow="soft" fill className="scale-[1.18]" />
        </Link>
        <div>
          <h1 className="text-white font-bold text-[2.1rem] leading-none tracking-[-0.02em]">Astra</h1>
          <p className="text-[#a0a6c3] text-[1.12rem] font-medium leading-none -mt-0.5">Dashboard</p>
        </div>
      </div>

      {/* ── Scrollable middle area ── */}
      <div className="flex-1 flex flex-col overflow-y-auto">
        {/* Global Navigation */}
        <div className="px-4 pt-3 space-y-1">
          <GlobalNavItem icon={Bell} label="Updates" href="/updates" active={location.pathname.startsWith('/updates') && !location.pathname.startsWith('/dashboard/updates')} onClick={closeMobile} />
          <GlobalNavItem icon={BookOpen} label="Documentation" href="/docs" active={location.pathname === '/docs' || location.pathname.startsWith('/dashboard/docs')} onClick={closeMobile} />
          {!isAdmin ? (
            <GlobalNavItem icon={Headset} label="Support" href="/support" active={location.pathname === '/support' || location.pathname.startsWith('/support/ticket/')} onClick={closeMobile} />
          ) : (
            <>
              {hasSupportAccess && (
                <GlobalNavItem icon={FileText} label="Support-Tickets" href="/dashboard/tickets" active={location.pathname === '/dashboard/tickets'} onClick={closeMobile} />
              )}
              {hasUpdateAccess && (
                <GlobalNavItem icon={Cog} label="Update Manager" href="/dashboard/updates/manage" active={location.pathname.startsWith('/dashboard/updates/manage')} onClick={closeMobile} />
              )}
              {isOwnerAdmin && (
                <GlobalNavItem icon={Shield} label="Admin-Rechte" href="/dashboard/admin-access" active={location.pathname.startsWith('/dashboard/admin-access')} onClick={closeMobile} />
              )}
            </>
          )}
        </div>

        {/* Server section */}
        <div className="px-4 pt-4">
          {!hasServer ? (
            /* ── No server selected: show collapsible server list ── */
            <ServerSelector
              servers={servers.filter(s => s.astraInstalled)}
              onSelect={handleServerSwitch}
              isOpen={serverListOpen}
              onToggle={() => setServerListOpen(!serverListOpen)}
              closeMobile={closeMobile}
            />
          ) : (
            /* ── Server selected: dropdown + server nav ── */
            <div className="space-y-3">
              <ServerDropdown
                currentServer={selectedServer}
                servers={servers.filter(s => s.astraInstalled)}
                onSelect={handleServerSwitch}
              />

              {/* Server navigation */}
              <div className="space-y-1">
                <NavItem to={base} icon={Home} label="Übersicht" end onClick={closeMobile} />
              </div>

              {/* Modules from registry */}
              <div className="space-y-1">
                <p className="px-4 text-[0.72rem] font-semibold text-[#7f89aa] uppercase tracking-[0.08em] mb-2 mt-2">
                  Module
                </p>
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
                            onClick={closeMobile}
                          />
                        ))}
                      </React.Fragment>
                    );
                  })}
              </div>

              {/* Settings */}
              <div className="space-y-1">
                <NavItem to={`${base}/settings`} icon={Cog} label="Bot Personalisierung" onClick={closeMobile} />
              </div>
            </div>
          )}
        </div>

        {/* ── Flexible spacer ── */}
        <div className="flex-1" />

        {/* ── Footer (identisch zur ServerSidebar/GlobalSidebar) ── */}
        <div className="px-4 pt-4 pb-[max(env(safe-area-inset-bottom),1rem)] border-t border-layout-divider bg-[linear-gradient(180deg,rgba(15,15,27,0)_0%,rgba(15,15,27,0.52)_100%)]">
          {/* Invite Button */}
          <a
            href={inviteUrl || '#'}
            target="_blank"
            rel="noreferrer"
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
      </div>
    </aside>
  );
};

export default UnifiedSidebar;
