import React, { useEffect, useRef, useState } from 'react';
import { Outlet, useParams } from 'react-router-dom';
import { Topbar } from '@/layouts/Topbar';
import Breadcrumbs from '@/components/navigation/Breadcrumbs';
import { ServerSidebar } from '@/layouts/ServerSidebar';
import { useServerContext } from '@/contexts/ServerContext';
import { StaticInfoPage } from '@/pages/StaticInfoPage';
import { useSidebar } from '@/contexts/SidebarContext';
import { BotStatusProvider } from '@/contexts/BotStatusContext';
import { MiniLoader } from '@/components/ui/MiniLoader';

const ServerLayout: React.FC = () => {
  const { guildId } = useParams();
  const { servers, loadingState } = useServerContext();
  const { isOpen, isDesktop, close } = useSidebar();

  // Sanftes Mindest‑Display für den Loader beim Wechsel über Dropdown/Navi
  const [holdLoader, setHoldLoader] = useState(false);
  const holdTimerRef = useRef<number | null>(null);

  useEffect(() => {
    // Wenn eine guildId gewechselt/gesetzt wird, min. 650ms Loader halten
    if (guildId) {
      setHoldLoader(true);
      if (holdTimerRef.current) window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = window.setTimeout(() => setHoldLoader(false), 650);
    }
    return () => {
      if (holdTimerRef.current) window.clearTimeout(holdTimerRef.current);
    };
  }, [guildId]);

  // Ladezustände
  if (((loadingState.status === 'loading' || loadingState.status === 'idle') && servers.length === 0) || holdLoader) {
    // Wenn wir bereits eine guildId haben (wir sind auf einer Server-Unterseite),
    // prüfen wir ob die Server-Liste noch geladen wird.
    // Falls wir bereits Server im Speicher haben (aus einem vorherigen Erfolg), 
    // könnten wir sie theoretisch nutzen. Aber der Context setzt servers=[] bei loading.
    
    const msg = 'Server wird geladen…';
    return (
      <div className="min-h-screen bg-[#070912] text-white flex items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_16%_8%,rgba(75,70,200,0.28)_0%,rgba(75,70,200,0)_38%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_86%_14%,rgba(125,227,255,0.2)_0%,rgba(125,227,255,0)_30%)]" />
        </div>
        <div className="relative z-10">
          <div className="rounded-[1.2rem] border border-[#2d3246] bg-[linear-gradient(180deg,#141728_0%,#111422_100%)] p-10 shadow-astra text-center">
            <MiniLoader label={msg} />
          </div>
        </div>
      </div>
    );
  }

  // Wenn eine guildId gewählt ist, aber der spezifische Server noch nicht in der Liste vorhanden ist
  // (z. B. Direktaufruf oder schneller Wechsel, während die Liste bereits lädt/revalidiert),
  // dann ebenfalls ausschließlich den Fullscreen‑Loader anzeigen.
  if (!holdLoader && guildId && !servers.find(s => s.id === guildId)) {
    return (
      <div className="min-h-screen bg-[#070912] text-white flex items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_16%_8%,rgba(75,70,200,0.28)_0%,rgba(75,70,200,0)_38%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_86%_14%,rgba(125,227,255,0.2)_0%,rgba(125,227,255,0)_30%)]" />
        </div>
        <div className="relative z-10">
          <div className="rounded-[1.2rem] border border-[#2d3246] bg-[linear-gradient(180deg,#141728_0%,#111422_100%)] p-10 shadow-astra text-center">
            <MiniLoader label="Server wird geladen…" />
          </div>
        </div>
      </div>
    );
  }
  if (loadingState.status === 'unavailable') {
    return (
      <StaticInfoPage
        title="Dienst nicht verfügbar"
        description="Die Serverliste ist derzeit nicht erreichbar. Bitte versuche es später erneut."
        showHomeActions
      />
    );
  }
  if (loadingState.status === 'error') {
    return (
      <StaticInfoPage
        title="Fehler beim Laden"
        description={loadingState.error ?? 'Es ist ein Fehler aufgetreten.'}
        showHomeActions
      />
    );
  }

  // Unbekannte Server-ID
  const exists = servers.some((s) => s.id === guildId);
  if (!exists) {
    return (
      <StaticInfoPage
        title="Server nicht gefunden"
        description="Der angeforderte Server ist unbekannt oder du hast keine Berechtigung. Kehre zur Serverliste zurück."
        showHomeActions
      />
    );
  }

  return (
    <BotStatusProvider>
      <div className="h-dvh bg-[#070912] text-white overflow-hidden relative flex">
        {/* Globale Hintergrund-Gradients wie im GlobalDashboardLayout */}
        <div className="fixed inset-0 pointer-events-none z-0">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_78%_8%,rgba(75,70,200,0.34)_0%,rgba(75,70,200,0.14)_18%,rgba(75,70,200,0)_44%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_86%_20%,rgba(125,227,255,0.2)_0%,rgba(125,227,255,0.08)_14%,rgba(125,227,255,0)_36%)]" />
          <div className="absolute right-[12%] top-[14%] w-[220px] h-[220px] rounded-full bg-[radial-gradient(circle,rgba(125,227,255,0.2)_0%,rgba(125,227,255,0)_72%)] animate-[astra-float_14s_ease-in-out_infinite]" />
          <div className="absolute right-[36%] top-[26%] w-2 h-2 rounded-full bg-[#8ddcff]/35 animate-[astra-shift_18s_ease-in-out_infinite]" />
          <div className="absolute right-[24%] top-[38%] w-1.5 h-1.5 rounded-full bg-[#9b93ff]/40 animate-[astra-float_20s_ease-in-out_infinite]" />
        </div>

        {/* Mobile Sidebar Overlay */}
        {isOpen && !isDesktop && (
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] lg:hidden"
            onClick={close}
          />
        )}

        {/* Sidebar */}
        <ServerSidebar />

        {/* Main */}
        <div className="flex-1 flex flex-col min-w-0 relative z-10">
          <div className="lg:ml-[278px]">
            <Topbar />
          </div>
          {/* Content with spacing and left margin on desktop */}
          <main className="flex-1 min-h-0 overflow-y-auto px-3 pt-4 pb-20 sm:px-6 sm:pt-5 sm:pb-20 lg:px-8 lg:pb-12 xl:px-10 lg:ml-[278px]">
            {/* Globale Breadcrumbs für alle Server-Unterseiten */}
            <div className="mb-3">
              <Breadcrumbs />
            </div>
            <div className="w-full">
              <Outlet />
            </div>
          </main>
        </div>
      </div>
    </BotStatusProvider>
  );
};

export default ServerLayout;
