import { Menu, X, ChevronLeft, ChevronDown } from 'lucide-react';
import { useEffect, useState, useRef } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { AstraLogo } from '@/components/AstraLogo';
import { cn } from '@/lib/utils';
import { ctaLinks, dropdownRessourcen, dropdownWissen, DropdownItem } from '@/lib/landing-content';
import { withFrom } from '@/lib/returnTo';

const buttonPrimary =
  'inline-flex items-center justify-center gap-2.5 rounded-xl border border-[#7770f5] bg-[linear-gradient(138deg,#6662e8_0%,#4b46c8_52%,#b14fff_100%)] px-5 py-2.5 text-sm font-semibold text-white tracking-wide transition-all duration-300 hover:-translate-y-0.5 hover:border-[#9f95ff] hover:shadow-[0_14px_28px_-16px_rgba(168,85,247,0.9)]';
const buttonSecondary =
  'inline-flex items-center justify-center gap-2.5 rounded-xl border border-layout-divider bg-layout-topbar/70 px-5 py-2.5 text-sm font-semibold text-[#d7ddf2] tracking-wide transition-all duration-300 hover:border-[#5d649b] hover:bg-layout-hover hover:-translate-y-0.5';

interface NavItem {
  label: string;
  href: string;
}

interface SharedNavbarProps {
  activeRoute?: string;
  /**
   * Visuelle Variante der Navbar.
   * - "landing": Vollständige Landingpage-Navigation mit Menüpunkten und Aktionsbuttons
   * - "subpage": Reduzierte Unterseiten-Navigation (kein zentrales Menü, keine Aktionsbuttons)
   */
  variant?: 'landing' | 'subpage';
  /** Optionale linke Slot-Fläche (z. B. Zurück-Button + Seitentitel) */
  customLeftContent?: React.ReactNode;
  /** Optionale rechte Slot-Fläche (z. B. Suche, Filter, etc.) */
  customRightContent?: React.ReactNode;
  /**
   * Optionaler Zurück-Button nur für Subpages. Wenn gesetzt, wird links ein
   * eigenständiger Button mit Icon und Label angezeigt.
   */
  showBackButton?: boolean;
  /** Zielpfad für den Zurück-Button (muss interner Pfad sein, z. B. "/" oder "/dashboard"). */
  backTo?: string;
  /** Beschriftung für den Zurück-Button (Default: "Zurück"). */
  backLabel?: string;
}

const NavDropdown = ({
  label,
  items,
  activeRoute,
  currentPath,
}: {
  label: string;
  items: DropdownItem[];
  activeRoute?: string;
  currentPath: string;
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const timeoutRef = useRef<number | null>(null);

  const handleMouseEnter = () => {
    if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
    setIsOpen(true);
  };

  const handleMouseLeave = () => {
    timeoutRef.current = window.setTimeout(() => {
      setIsOpen(false);
    }, 150);
  };

  // Prüfen, ob ein Link im Dropdown aktiv ist
  const isAnyChildActive = items.some(item => {
    if (activeRoute === item.href) return true;
    if (item.href !== '/' && activeRoute?.startsWith(item.href)) return true;
    return false;
  });

  return (
    <div
      className="relative"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <button
        type="button"
        className={cn(
          'flex items-center gap-1.5 text-[0.96rem] font-medium transition-all duration-200 py-1 px-1 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4b46c8]/60 rounded-md',
          isOpen || isAnyChildActive ? 'text-white' : 'text-[#bcc3df] hover:text-white'
        )}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((v) => !v)}
        onKeyDown={(e) => {
          if (e.key === 'Escape') setIsOpen(false);
        }}
      >
        {label}
        <ChevronDown
          className={cn(
            'w-4 h-4 transition-transform duration-300 opacity-70',
            isOpen && 'rotate-180 opacity-100 text-astra-cyan'
          )}
        />
        {isAnyChildActive && !isOpen && (
          <span className="absolute -bottom-1.5 left-0 right-0 h-0.5 bg-gradient-to-r from-[#4b46c8] to-[#7de3ff] rounded-full" />
        )}
      </button>

      {/* Invisible bridge to prevent mouse-leave when moving to dropdown */}
      {isOpen && <div className="absolute top-full left-0 w-full h-2 z-[51]" />}

      {isOpen && (
        <div
          role="menu"
          className="absolute left-1/2 -translate-x-1/2 top-full mt-2 w-[280px] sm:w-[320px] rounded-2xl border border-[#2a2f45] bg-[#0f1220]/95 backdrop-blur-xl shadow-[0_20px_50px_rgba(0,0,0,0.5),0_0_0_1px_rgba(255,255,255,0.05)_inset] p-2 z-50 animate-in fade-in slide-in-from-top-2 duration-200"
        >
          <div className="grid grid-cols-1 gap-1">
            {items.map((item) => (
              <a
                key={item.label}
                role="menuitem"
                href={withFrom(item.href, currentPath)}
                className="group flex items-start gap-3.5 p-3 rounded-xl transition-all duration-200 hover:bg-[#1a1f35] focus:bg-[#1a1f35] focus:outline-none"
                onClick={() => setIsOpen(false)}
              >
                <div
                  className="flex items-center justify-center w-10 h-10 rounded-xl shrink-0 transition-transform duration-300 group-hover:scale-110 shadow-lg border border-white/5"
                  style={{ backgroundColor: `${item.color}20` }}
                >
                  <item.icon
                    className="w-5 h-5 transition-colors duration-300"
                    style={{ color: item.color || '#4b46c8' }}
                  />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[0.94rem] font-semibold text-[#d7ddf2] group-hover:text-white transition-colors">
                      {item.label}
                    </span>
                  </div>
                  <p className="text-[0.82rem] leading-relaxed text-[#8e96b7] group-hover:text-[#b0b8db] transition-colors mt-0.5">
                    {item.description}
                  </p>
                </div>
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export const SharedNavbar = ({ activeRoute, variant = 'landing', customLeftContent, customRightContent, showBackButton, backTo = '/', backLabel = 'Zurück' }: SharedNavbarProps) => {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [wissenOpen, setWissenOpen] = useState(false);
  const [resourcesOpen, setResourcesOpen] = useState(false);
  const { authenticated, loading: authLoading, user } = useAuth();
  const isAdmin = user?.id === '789555434201677824';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 14);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navItems: NavItem[] = [
    { label: 'Start', href: '/' },
    { label: 'Features', href: '/#features' },
  ];

  const isLinkActive = (href: string) => {
    if (activeRoute === href) return true;
    if (href !== '/' && activeRoute?.startsWith(href)) return true;
    return false;
  };

  // Aktueller Pfad (für from-Weitergabe bei Landing-Navigation)
  const currentPath = typeof window !== 'undefined' ? window.location.pathname + window.location.search : '/';

  return (
    <header
      className={cn(
        'sticky top-0 z-50 border-b border-layout-divider backdrop-blur-lg transition-all duration-300',
        scrolled
          ? 'translate-y-0 bg-[#121524]/92 shadow-[0_20px_36px_-30px_rgba(12,18,36,0.95)]'
          : 'translate-y-0 bg-[#0f1220]/80',
      )}
    >
      <nav className="mx-auto flex w-full max-w-[1380px] items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3 sm:gap-6">
          {variant === 'subpage' && showBackButton && (
            <a
              href={backTo || '/'}
              className="inline-flex items-center gap-1.5 sm:gap-2 rounded-xl border border-[#2a2f47] bg-layout-topbar/70 px-2.5 py-1.5 sm:px-3.5 sm:py-2 text-[0.85rem] sm:text-[0.92rem] font-medium text-[#d7ddf2] transition-all duration-200 hover:border-[#5d649b] hover:bg-layout-hover focus:outline-none focus:ring-2 focus:ring-[#4b46c8]/50"
              aria-label="Zurück"
            >
              <ChevronLeft className="w-4 h-4" />
              <span className="hidden xs:inline">{backLabel}</span>
              <span className="xs:hidden">Back</span>
            </a>
          )}

          {variant === 'subpage' && showBackButton && (
            <div className="hidden lg:block h-6 w-px bg-layout-divider" />
          )}

          <a href={ctaLinks.home} className="flex items-center gap-2 sm:gap-3 group">
            <div className="relative flex items-center justify-center w-[32px] h-[32px] sm:w-[38px] sm:h-[38px] bg-[#4b46c8] rounded-lg sm:rounded-xl shadow-astra-glow border border-[#5f5ad6]/20 overflow-hidden shrink-0 transition-transform group-hover:scale-105">
              <AstraLogo size={28} glow="soft" fill className="scale-[1.18] sm:hidden" alt="Astra" />
              <AstraLogo size={34} glow="soft" fill className="scale-[1.18] hidden sm:block" alt="Astra" />
            </div>
            <div>
              <p className="text-lg sm:text-xl font-semibold leading-none tracking-[-0.02em] text-white">Astra</p>
              <p className="text-[0.7rem] sm:text-[0.78rem] font-medium leading-none text-[#a6adca] mt-0.5 sm:mt-0">Discord Bot</p>
            </div>
          </a>

          {customLeftContent && (
            <div className="hidden items-center lg:flex pl-4 ml-1">
              {customLeftContent}
            </div>
          )}
        </div>

        {variant === 'landing' && (
        <div className="hidden items-center gap-8 lg:flex">
          {navItems.map((item) => {
            const active = isLinkActive(item.href);
            return (
              <a
                key={item.label}
                href={item.href}
                className={cn(
                  'relative text-[0.96rem] font-medium transition-all duration-200 py-1 px-1',
                  active ? 'text-white' : 'text-[#bcc3df] hover:text-white',
                )}
              >
                {item.label}
                {active && (
                  <span className="absolute -bottom-1.5 left-0 right-0 h-0.5 bg-gradient-to-r from-[#4b46c8] to-[#7de3ff] rounded-full" />
                )}
              </a>
            );
          })}

          <NavDropdown
            label="Wissen"
            items={dropdownWissen}
            activeRoute={activeRoute}
            currentPath={currentPath}
          />

          <NavDropdown
            label="Ressourcen"
            items={dropdownRessourcen}
            activeRoute={activeRoute}
            currentPath={currentPath}
          />
        </div>
        )}

        <div className="hidden items-center gap-3 lg:flex">
          {customRightContent}
          {variant === 'landing' && (
            <>
              {!isAdmin && (
                <a href="/support" className={buttonSecondary}>Support</a>
              )}
              <a href={ctaLinks.invite} className={buttonSecondary}>Astra einladen</a>
              {!authLoading && (
                authenticated
                  ? <a href={ctaLinks.dashboard} className={buttonPrimary}>Dashboard</a>
                  : <a href={ctaLinks.login} className={buttonPrimary}>Login</a>
              )}
            </>
          )}
        </div>

        <div className="flex items-center gap-3 lg:hidden">
          {customRightContent}
          {variant === 'landing' && (
            <button
              className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-layout-divider bg-layout-topbar text-[#cfd4ec]"
              onClick={() => setOpen((value) => !value)}
              aria-label="Navigation öffnen"
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          )}
        </div>
      </nav>

      {variant === 'landing' && open && (
        <div className="border-t border-layout-divider bg-[#0f1220] px-4 pb-6 pt-4 lg:hidden max-h-[calc(100vh-64px)] overflow-y-auto">
          <div className="flex flex-col gap-2">
              {navItems.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    'rounded-xl border px-4 py-3 text-[#d7ddf2] transition-colors',
                    isLinkActive(item.href)
                      ? 'bg-[#4b46c8]/20 border-[#4b46c8]/40 text-white'
                      : 'bg-layout-topbar/70 border-layout-divider hover:border-[#3a4060]'
                  )}
                >
                  {item.label}
                </a>
              ))}

            {/* Wissen (mobil) */}
            <div className="mt-2">
              <button
                type="button"
                onClick={() => setWissenOpen((v) => !v)}
                className="flex w-full items-center justify-between px-1.5 py-3 text-[0.86rem] font-bold uppercase tracking-wider text-[#8288a5]"
              >
                Wissen
                <ChevronDown className={cn('h-4 w-4 transition-transform duration-200', wissenOpen && 'rotate-180')} />
              </button>
              {wissenOpen && (
                <div className="grid grid-cols-1 gap-2 animate-in fade-in slide-in-from-top-2 duration-200">
                  {dropdownWissen.map((item) => (
                    <a
                      key={item.label}
                      href={withFrom(item.href, currentPath)}
                      onClick={() => setOpen(false)}
                      className="flex items-center gap-3 rounded-xl border border-layout-divider bg-layout-topbar/70 px-4 py-3 text-[#d7ddf2] hover:border-[#3a4060]"
                    >
                      <item.icon className="w-5 h-5" style={{ color: item.color }} />
                      <div className="flex flex-col">
                        <span className="font-semibold text-white">{item.label}</span>
                        <span className="text-[0.75rem] text-[#8e96b7]">{item.description}</span>
                      </div>
                    </a>
                  ))}
                </div>
              )}
            </div>

            {/* Ressourcen (mobil) */}
            <div className="mt-2">
              <button
                type="button"
                onClick={() => setResourcesOpen((v) => !v)}
                className="flex w-full items-center justify-between px-1.5 py-3 text-[0.86rem] font-bold uppercase tracking-wider text-[#8288a5]"
              >
                Ressourcen
                <ChevronDown className={cn('h-4 w-4 transition-transform duration-200', resourcesOpen && 'rotate-180')} />
              </button>
              {resourcesOpen && (
                <div className="grid grid-cols-1 gap-2 animate-in fade-in slide-in-from-top-2 duration-200">
                  {dropdownRessourcen.map((item) => (
                    <a
                      key={item.label}
                      href={withFrom(item.href, currentPath)}
                      onClick={() => setOpen(false)}
                      className="flex items-center gap-3 rounded-xl border border-layout-divider bg-layout-topbar/70 px-4 py-3 text-[#d7ddf2] hover:border-[#3a4060]"
                    >
                      <item.icon className="w-5 h-5" style={{ color: item.color }} />
                      <div className="flex flex-col">
                        <span className="font-semibold text-white">{item.label}</span>
                        <span className="text-[0.75rem] text-[#8e96b7]">{item.description}</span>
                      </div>
                    </a>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-4 flex flex-col gap-2 border-t border-layout-divider pt-4">
              {!isAdmin && (
                <a href="/support" onClick={() => setOpen(false)} className="flex h-11 items-center justify-center rounded-xl border border-layout-divider bg-layout-topbar/70 text-[0.95rem] font-semibold text-[#d7ddf2]">Support</a>
              )}
              {!authLoading && (
                authenticated
                  ? <a href={ctaLinks.dashboard} className={cn(buttonPrimary, 'h-11 w-full')}>Dashboard</a>
                  : <a href={ctaLinks.login} className={cn(buttonPrimary, 'h-11 w-full')}>Login</a>
              )}
              <a href={ctaLinks.invite} className={cn(buttonSecondary, 'h-11')}>Astra einladen</a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
