import React, { useState, useMemo } from 'react';
import { SharedNavbar } from '@/components/SharedNavbar';
import { updatesContent } from '@/data/updates';
import type { UpdateEntry } from '@/data/updates';
import { cn } from '@/lib/utils';
import { Search, ArrowRight, LayoutDashboard, FileText, Activity, Shield, Ticket, Menu, Settings, ToggleRight, ChevronDown } from 'lucide-react';
import { Link } from 'react-router-dom';
import { UpdatesSidebar } from '@/components/updates/UpdatesSidebar';

// --- Banner-style Illustrations ---

const BannerBase = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <div className={cn("relative w-full h-full min-h-[120px] sm:min-h-[160px] flex items-stretch overflow-hidden bg-[#0a0e1a]", className)}>
    <div className="absolute inset-0 opacity-[0.03]" style={{
      backgroundImage: 'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)',
      backgroundSize: '40px 40px'
    }} />
    {children}
  </div>
);

const DashboardBanner = ({ isFeatured = false }: { isFeatured?: boolean }) => (
  <BannerBase>
    <div className={cn("relative z-10 flex flex-col justify-center px-4 sm:px-6 md:px-10", isFeatured ? "w-1/2" : "w-2/5")}>
      <div className="absolute inset-0 bg-gradient-to-r from-[#4b46c8]/10 to-transparent" />
      <div className="relative">
        <div className="text-[8px] sm:text-[10px] font-bold text-[#7de3ff] uppercase tracking-[0.2em] mb-1 sm:mb-2">Astra Dashboard</div>
        <div className={cn("font-black text-white leading-[1.1]", isFeatured ? "text-sm sm:text-xl md:text-2xl" : "text-xs sm:text-lg md:text-xl")}>
          Server<br />verwaltung<br /><span className="text-[#7de3ff]">neu gedacht</span>
        </div>
      </div>
    </div>
    <div className={cn("relative flex items-center justify-center", isFeatured ? "w-1/2" : "w-3/5")}>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_50%,rgba(75,70,200,0.15)_0%,transparent_70%)]" />
      <div className="relative w-full h-full flex items-center justify-center p-4">
        <div className={cn("relative bg-[#111827] border border-[#1e2740] rounded-xl shadow-2xl overflow-hidden", isFeatured ? "w-28 h-20 sm:w-40 sm:h-28 md:w-52 md:h-36" : "w-24 h-16 sm:w-36 sm:h-24")}>
          <div className="flex items-center gap-1.5 px-3 py-2 border-b border-[#1e2740]">
            <div className="w-1.5 h-1.5 rounded-full bg-red-500/60" />
            <div className="w-1.5 h-1.5 rounded-full bg-amber-500/60" />
            <div className="w-1.5 h-1.5 rounded-full bg-green-500/60" />
            <div className="ml-auto w-8 h-1 bg-[#1e2740] rounded-full" />
          </div>
          <div className="p-2 grid grid-cols-4 gap-1.5">
            <div className="col-span-1 space-y-1">
              <div className="h-2 bg-[#4b46c8]/30 rounded" />
              <div className="h-2 bg-[#1e2740] rounded" />
              <div className="h-2 bg-[#1e2740] rounded" />
              <div className="h-2 bg-[#7de3ff]/20 rounded" />
            </div>
            <div className="col-span-3 space-y-1.5">
              <div className="h-6 bg-gradient-to-r from-[#4b46c8]/20 to-[#7de3ff]/10 rounded-lg border border-[#4b46c8]/10 flex items-center px-2">
                <LayoutDashboard className="w-3 h-3 text-[#7de3ff]" />
              </div>
              <div className="grid grid-cols-2 gap-1">
                <div className="h-4 bg-[#1e2740] rounded" />
                <div className="h-4 bg-[#1e2740] rounded" />
              </div>
              <div className="h-3 bg-[#0f1220] rounded border border-[#1e2740]" />
            </div>
          </div>
        </div>
        <div className={cn("absolute bg-[#111827]/90 border border-[#4b46c8]/20 rounded-lg shadow-[0_0_30px_rgba(75,70,200,0.15)] backdrop-blur-sm", isFeatured ? "w-14 h-10 sm:w-20 sm:h-16 md:w-28 md:h-20 -right-1 -top-1 sm:-right-2 sm:-top-2 md:right-4 md:top-2" : "w-12 h-10 sm:w-16 sm:h-14 right-0 top-0 sm:right-1 sm:top-1")}>
          <div className="p-2 space-y-1">
            <div className="flex items-center gap-1">
              <Shield className={cn("text-[#4b46c8]", isFeatured ? "w-3 h-3" : "w-2 h-2")} />
              <div className="h-1 flex-1 bg-[#4b46c8]/30 rounded-full" />
            </div>
            <div className="h-1 w-3/4 bg-[#1e2740] rounded-full" />
            <div className="h-1 w-1/2 bg-[#1e2740] rounded-full" />
          </div>
        </div>
        <div className={cn("absolute bg-[#111827]/90 border border-[#7de3ff]/15 rounded-lg shadow-[0_0_20px_rgba(125,227,255,0.1)] backdrop-blur-sm", isFeatured ? "w-16 h-8 sm:w-24 sm:h-12 md:w-32 md:h-14 -left-1 bottom-0 sm:-left-2 sm:-bottom-1 md:left-4 md:bottom-4" : "w-14 h-8 sm:w-20 sm:h-10 left-0 bottom-0 sm:left-1 sm:bottom-1")}>
          <div className="p-2 flex items-center gap-2">
            <Ticket className={cn("text-[#7de3ff]", isFeatured ? "w-3 h-3" : "w-2 h-2")} />
            <div className="flex-1 space-y-1">
              <div className="h-1 bg-[#7de3ff]/20 rounded-full" />
              <div className="h-1 w-2/3 bg-[#1e2740] rounded-full" />
            </div>
          </div>
        </div>
      </div>
      <div className="absolute bottom-0 right-0 w-32 h-32 bg-[#4b46c8]/10 blur-[60px] rounded-full" />
    </div>
  </BannerBase>
);

const DocumentationBanner = () => (
  <BannerBase>
    <div className="relative z-10 flex flex-col justify-center px-6 md:px-10 w-2/5">
      <div className="absolute inset-0 bg-gradient-to-r from-[#7de3ff]/5 to-transparent" />
      <div className="relative">
        <div className="text-[10px] font-bold text-[#7de3ff] uppercase tracking-[0.2em] mb-2">Docs</div>
        <div className="text-lg md:text-xl font-black text-white leading-[1.1]">
          Anleitungen<br />&amp; <span className="text-[#7de3ff]">Referenz</span>
        </div>
      </div>
    </div>
    <div className="relative w-3/5 flex items-center justify-center">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_60%_50%,rgba(125,227,255,0.08)_0%,transparent_70%)]" />
      <div className="relative w-36 h-24 bg-[#111827] border border-[#1e2740] rounded-xl shadow-2xl overflow-hidden">
        <div className="flex items-center gap-1 px-3 py-1.5 border-b border-[#1e2740]">
          <FileText className="w-2.5 h-2.5 text-[#7de3ff]" />
          <div className="h-1 w-12 bg-[#1e2740] rounded-full" />
        </div>
        <div className="p-2 space-y-1.5">
          <div className="flex gap-2">
            <div className="w-8 space-y-1">
              <div className="h-1 bg-[#7de3ff]/20 rounded-full" />
              <div className="h-1 bg-[#1e2740] rounded-full" />
              <div className="h-1 bg-[#1e2740] rounded-full" />
              <div className="h-1 bg-[#4b46c8]/20 rounded-full" />
            </div>
            <div className="flex-1 space-y-1">
              <div className="h-1 bg-[#1e2740] rounded-full" />
              <div className="h-1 w-4/5 bg-[#1e2740] rounded-full" />
              <div className="h-1 w-3/5 bg-[#1e2740] rounded-full" />
              <div className="h-2 bg-[#0f1220] rounded border border-[#7de3ff]/10 mt-1" />
            </div>
          </div>
        </div>
      </div>
      <div className="absolute right-4 top-3 w-14 h-10 bg-[#111827]/80 border border-[#7de3ff]/10 rounded-lg p-1.5 backdrop-blur-sm">
        <div className="h-1 w-full bg-[#7de3ff]/15 rounded-full mb-1" />
        <div className="h-1 w-2/3 bg-[#1e2740] rounded-full" />
      </div>
    </div>
  </BannerBase>
);

const StatusBanner = () => (
  <BannerBase>
    <div className="relative z-10 flex flex-col justify-center px-6 md:px-10 w-2/5">
      <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/5 to-transparent" />
      <div className="relative">
        <div className="text-[10px] font-bold text-emerald-400 uppercase tracking-[0.2em] mb-2">Status</div>
        <div className="text-lg md:text-xl font-black text-white leading-[1.1]">
          System<br /><span className="text-emerald-400">Übersicht</span>
        </div>
      </div>
    </div>
    <div className="relative w-3/5 flex items-center justify-center">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_60%_50%,rgba(16,185,129,0.06)_0%,transparent_70%)]" />
      <div className="relative w-36 h-24 bg-[#111827] border border-[#1e2740] rounded-xl shadow-2xl p-3 space-y-2">
        {['Astra Bot', 'Dashboard', 'Website'].map((service: string, i: number) => (
          <div key={i} className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.6)]" />
            <div className="h-1 flex-1 bg-[#1e2740] rounded-full" />
            <div className="text-[7px] text-emerald-400/60 font-mono">OK</div>
          </div>
        ))}
        <div className="flex gap-1 mt-1">
          {Array.from({ length: 12 }).map((_: unknown, i: number) => (
            <div key={i} className="flex-1 h-2 bg-emerald-500/20 rounded-sm" />
          ))}
        </div>
      </div>
      <div className="absolute right-3 bottom-4 flex items-center gap-1 px-2 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full">
        <Activity className="w-2.5 h-2.5 text-emerald-400" />
        <span className="text-[7px] text-emerald-400 font-bold">ONLINE</span>
      </div>
    </div>
  </BannerBase>
);

const DashboardNavigationBanner = () => (
  <BannerBase>
    <div className="relative z-10 flex flex-col justify-center px-6 md:px-10 w-2/5">
      <div className="absolute inset-0 bg-gradient-to-r from-[#4b46c8]/10 to-transparent" />
      <div className="relative">
        <div className="text-[10px] font-bold text-[#7de3ff] uppercase tracking-[0.2em] mb-2">Navigation</div>
        <div className="text-lg md:text-xl font-black text-white leading-[1.1]">
          Mehr<br />Übersicht<br /><span className="text-[#7de3ff]">weniger Suchen</span>
        </div>
      </div>
    </div>
    <div className="relative w-3/5 flex items-center justify-center">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_60%_50%,rgba(75,70,200,0.1)_0%,transparent_70%)]" />
      <div className="relative w-36 h-24 bg-[#111827] border border-[#1e2740] rounded-xl shadow-2xl overflow-hidden">
        <div className="flex items-center gap-1.5 px-3 py-1.5 border-b border-[#1e2740]">
          <Menu className="w-2.5 h-2.5 text-[#7de3ff]" />
          <div className="h-1 w-10 bg-[#1e2740] rounded-full" />
        </div>
        <div className="p-2 flex gap-2">
          <div className="w-10 space-y-1.5">
            <div className="h-2 bg-[#4b46c8]/30 rounded flex items-center px-1"><Shield className="w-1.5 h-1.5 text-[#4b46c8]" /></div>
            <div className="h-2 bg-[#1e2740] rounded flex items-center px-1"><Ticket className="w-1.5 h-1.5 text-[#5e6684]" /></div>
            <div className="h-2 bg-[#1e2740] rounded flex items-center px-1"><Settings className="w-1.5 h-1.5 text-[#5e6684]" /></div>
          </div>
          <div className="flex-1 space-y-1">
            <div className="h-1.5 bg-[#4b46c8]/15 rounded-full" />
            <div className="h-1 w-4/5 bg-[#1e2740] rounded-full" />
            <div className="h-1 w-3/5 bg-[#1e2740] rounded-full" />
            <div className="h-1 w-2/3 bg-[#1e2740] rounded-full" />
          </div>
        </div>
      </div>
      <div className="absolute right-3 top-2 w-14 h-12 bg-[#111827]/80 border border-[#4b46c8]/15 rounded-lg p-1.5 backdrop-blur-sm space-y-1">
        <div className="h-1.5 bg-[#4b46c8]/20 rounded-full" />
        <div className="h-1 w-3/4 bg-[#1e2740] rounded-full" />
        <div className="h-1 w-1/2 bg-[#1e2740] rounded-full" />
      </div>
    </div>
  </BannerBase>
);

const DashboardControlsBanner = () => (
  <BannerBase>
    <div className="relative z-10 flex flex-col justify-center px-6 md:px-10 w-2/5">
      <div className="absolute inset-0 bg-gradient-to-r from-[#4b46c8]/10 to-transparent" />
      <div className="relative">
        <div className="text-[10px] font-bold text-[#7de3ff] uppercase tracking-[0.2em] mb-2">Controls</div>
        <div className="text-lg md:text-xl font-black text-white leading-[1.1]">
          Bedien-<br />elemente<br /><span className="text-[#7de3ff]">neu gestaltet</span>
        </div>
      </div>
    </div>
    <div className="relative w-3/5 flex items-center justify-center">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_60%_50%,rgba(75,70,200,0.1)_0%,transparent_70%)]" />
      <div className="relative w-36 h-24 bg-[#111827] border border-[#1e2740] rounded-xl shadow-2xl p-3 space-y-2">
        <div className="flex items-center gap-2">
          <div className="flex-1 h-3 bg-[#0f1220] rounded border border-[#1e2740] flex items-center px-1.5 justify-between">
            <div className="h-1 w-8 bg-[#1e2740] rounded-full" />
            <ChevronDown className="w-2 h-2 text-[#5e6684]" />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-5 h-2.5 bg-[#4b46c8] rounded-full relative"><div className="absolute right-0.5 top-0.5 w-1.5 h-1.5 bg-white rounded-full" /></div>
          <div className="h-1 flex-1 bg-[#1e2740] rounded-full" />
        </div>
        <div className="flex gap-1">
          <div className="px-1.5 py-0.5 bg-[#4b46c8]/20 border border-[#4b46c8]/30 rounded-full"><div className="h-1 w-4 bg-[#7de3ff]/40 rounded-full" /></div>
          <div className="px-1.5 py-0.5 bg-[#4b46c8]/20 border border-[#4b46c8]/30 rounded-full"><div className="h-1 w-3 bg-[#7de3ff]/40 rounded-full" /></div>
        </div>
      </div>
      <div className="absolute right-4 bottom-3 flex items-center gap-1.5 px-2 py-1 bg-[#111827]/80 border border-[#4b46c8]/15 rounded-lg backdrop-blur-sm">
        <ToggleRight className="w-3 h-3 text-[#4b46c8]" />
        <div className="h-1 w-6 bg-[#1e2740] rounded-full" />
      </div>
    </div>
  </BannerBase>
);

const getIllustration = (type: string, isFeatured = false) => {
  switch (type) {
    case 'dashboard': return <DashboardBanner isFeatured={isFeatured} />;
    case 'documentation': return <DocumentationBanner />;
    case 'status': return <StatusBanner />;
    case 'dashboard-navigation': return <DashboardNavigationBanner />;
    case 'dashboard-controls': return <DashboardControlsBanner />;
    default: return <DashboardBanner />;
  }
};

// --- Components ---


const UpdateCard = ({ entry }: { entry: UpdateEntry }) => (
  <Link to={`/updates/${entry.id}`} className="group relative flex flex-col h-full bg-[#11182b]/50 border border-[#2a2f45] rounded-xl overflow-hidden transition-all duration-300 hover:border-[#4b46c8]/40 hover:bg-[#11182b]/80 hover:-translate-y-1 active:scale-[0.98]">
    <div className="h-32 sm:h-40 overflow-hidden">
      {getIllustration(entry.illustration)}
    </div>
    
    <div className="flex flex-col flex-grow p-4 sm:p-6">
      <div className="flex items-center justify-between mb-2 sm:mb-3">
        <span className="text-[10px] sm:text-[11px] font-bold text-[#4b46c8] uppercase tracking-wider">{entry.category}</span>
        <span className="text-[10px] sm:text-[11px] text-[#5e6684]">{entry.date}</span>
      </div>
      
      <h3 className="text-base sm:text-xl font-bold text-white mb-2 sm:mb-3 group-hover:text-[#7de3ff] transition-colors line-clamp-2">
        {entry.title}
      </h3>
      
      <p className="text-[#9fa8c8] text-[13px] sm:text-sm leading-relaxed mb-4 sm:mb-6 line-clamp-2">
        {entry.description}
      </p>
      
      <div className="mt-auto flex items-center text-[#4b46c8] font-bold text-[12px] group-hover:text-[#7de3ff] transition-colors">
        Mehr erfahren
        <ArrowRight className="ml-2 w-4 h-4 transition-transform group-hover:translate-x-1" />
      </div>
    </div>
  </Link>
);

export const UpdatesPage = () => {
  const [activeTag, setActiveTag] = useState<string | null>(null);
  

  const filteredUpdates = useMemo(() => {
    return updatesContent.filter((entry: UpdateEntry) => {
      const matchesTag = !activeTag || entry.tags?.includes(activeTag);
      return matchesTag;
    });
  }, [activeTag]);

  const featured = updatesContent.find((u: UpdateEntry) => u.isFeatured);

  return (
    <div className="min-h-screen bg-[#070912] text-white">
      <SharedNavbar activeRoute="/updates" />
      
      {/* Background Glows */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute top-[-10%] right-[-10%] w-[60%] h-[60%] bg-[#4b46c8]/5 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] bg-[#7de3ff]/5 blur-[100px] rounded-full" />
      </div>

      <main className="relative z-10 max-w-[1200px] mx-auto px-4 py-8 sm:py-12 sm:px-6 lg:px-8">
        
        {/* Hero Section – centered */}
        <div className="text-center mb-10 sm:mb-16">
          <h1 className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-black tracking-tight text-white mb-4 sm:mb-6">
            What's new <span className="text-[#4b46c8]">in Astra?</span>
          </h1>
          <p className="text-[#9fa8c8] max-w-2xl mx-auto text-sm sm:text-base md:text-lg leading-relaxed px-2 sm:px-0">
            Ich entwickle Astra ständig weiter, um dir die beste Erfahrung für deinen Discord-Server zu bieten. 
            Hier findest du alle Details zu den Funktionen.
          </p>
        </div>

        {/* Grid: Main content + Sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-6 sm:gap-10">
          
          {/* Left: Featured + Newsfeed */}
          <div>
            {/* Featured Post – Dashboard (compact) */}
            {!activeTag && featured && (
              <div className="mb-6 sm:mb-10">
                <Link to={`/updates/${featured.id}`} className="group relative block bg-[#11182b]/60 border border-[#2a2f45] rounded-xl sm:rounded-2xl overflow-hidden transition-all duration-500 hover:border-[#4b46c8]/50 active:scale-[0.99] shadow-2xl shadow-[#4b46c8]/5">
                  <div className="h-36 sm:h-44 md:h-52 overflow-hidden">
                    {getIllustration(featured.illustration, true)}
                  </div>
                  <div className="p-4 sm:p-6 md:p-8">
                    <div className="flex items-center gap-3 sm:gap-4 mb-2 sm:mb-3">
                      <span className="px-2.5 sm:px-3 py-1 rounded-full text-[9px] sm:text-[10px] font-bold bg-[#4b46c8] text-white uppercase tracking-widest">Featured</span>
                      <span className="text-[10px] sm:text-xs text-[#5e6684] font-medium">{featured.date}</span>
                    </div>
                    <h2 className="text-xl sm:text-2xl md:text-3xl font-black text-white mb-2 sm:mb-3 group-hover:text-[#7de3ff] transition-colors leading-tight">
                      {featured.title}
                    </h2>
                    <p className="text-[#7de3ff]/80 text-sm sm:text-base font-medium mb-2 sm:mb-3">
                      Die Verwaltung deines Discord-Servers. Neu gedacht.
                    </p>
                    <p className="text-[#9fa8c8] text-[13px] sm:text-sm md:text-base leading-relaxed mb-4 sm:mb-6 max-w-3xl line-clamp-2 sm:line-clamp-3">
                      {featured.description}
                    </p>
                    <div className="inline-flex items-center gap-2 text-[#7de3ff] font-bold text-[13px] sm:text-sm group-hover:gap-3 transition-all">
                      Mehr erfahren
                      <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 transition-transform group-hover:translate-x-1" />
                    </div>
                  </div>
                </Link>
              </div>
            )}

            {/* Newsfeed Grid */}
            {filteredUpdates.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-8">
                {filteredUpdates
                  .filter((u: UpdateEntry) => activeTag || !u.isFeatured)
                  .map((update: UpdateEntry) => (
                    <UpdateCard key={update.id} entry={update} />
                  ))
                }
              </div>
            ) : (
              <div className="text-center py-20 bg-[#11182b]/30 rounded-2xl border border-dashed border-[#2a2f45]">
                <Search className="w-10 h-10 text-[#2a2f45] mx-auto mb-4" />
                <p className="text-[#5e6684]">Keine Beiträge für diese Auswahl gefunden.</p>
                <button 
                  onClick={() => { setActiveTag(null); }}
                  className="mt-4 text-[#4b46c8] text-sm font-bold hover:underline"
                >
                  Alle Filter zurücksetzen
                </button>
              </div>
            )}
          </div>

          {/* Sidebar – right on desktop */}
          <UpdatesSidebar activeTag={activeTag} onTagClick={setActiveTag} />

        </div>
      </main>
    </div>
  );
};
