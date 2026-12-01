import React, { useState, useMemo } from 'react';
import { SharedNavbar } from '@/components/SharedNavbar';
import { updatesContent } from '@/data/updates';
import type { UpdateEntry } from '@/data/updates';
import { cn } from '@/lib/utils';
import { Search, ArrowRight, LayoutDashboard, FileText, Activity, Shield, Ticket, Zap, Database, Trophy, Coins } from 'lucide-react';
import { Link } from 'react-router-dom';

// --- Banner-style Illustrations ---

const BannerBase = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <div className={cn("relative w-full h-full min-h-[160px] flex items-stretch overflow-hidden bg-[#0a0e1a]", className)}>
    {/* Subtle grid pattern */}
    <div className="absolute inset-0 opacity-[0.03]" style={{
      backgroundImage: 'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)',
      backgroundSize: '40px 40px'
    }} />
    {children}
  </div>
);

const DashboardBanner = ({ isFeatured = false }: { isFeatured?: boolean }) => (
  <BannerBase>
    {/* Left: Typography */}
    <div className={cn("relative z-10 flex flex-col justify-center px-6 md:px-10", isFeatured ? "w-1/2" : "w-2/5")}>
      <div className="absolute inset-0 bg-gradient-to-r from-[#4b46c8]/10 to-transparent" />
      <div className="relative">
        <div className="text-[10px] font-bold text-[#7de3ff] uppercase tracking-[0.2em] mb-2">Astra Dashboard</div>
        <div className={cn("font-black text-white leading-[1.1]", isFeatured ? "text-2xl md:text-4xl" : "text-lg md:text-xl")}>
          Server<br />verwaltung<br /><span className="text-[#7de3ff]">neu gedacht</span>
        </div>
      </div>
    </div>
    {/* Right: Dashboard illustration */}
    <div className={cn("relative flex items-center justify-center", isFeatured ? "w-1/2" : "w-3/5")}>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_50%,rgba(75,70,200,0.15)_0%,transparent_70%)]" />
      {/* Floating panels */}
      <div className="relative w-full h-full flex items-center justify-center p-4">
        {/* Main panel */}
        <div className={cn("relative bg-[#111827] border border-[#1e2740] rounded-xl shadow-2xl overflow-hidden", isFeatured ? "w-48 h-32 md:w-64 md:h-44" : "w-36 h-24")}>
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
        {/* Floating side panel */}
        <div className={cn("absolute bg-[#111827]/90 border border-[#4b46c8]/20 rounded-lg shadow-[0_0_30px_rgba(75,70,200,0.15)] backdrop-blur-sm", isFeatured ? "w-24 h-20 md:w-32 md:h-24 -right-2 -top-2 md:right-4 md:top-2" : "w-16 h-14 right-1 top-1")}>
          <div className="p-2 space-y-1">
            <div className="flex items-center gap-1">
              <Shield className={cn("text-[#4b46c8]", isFeatured ? "w-3 h-3" : "w-2 h-2")} />
              <div className="h-1 flex-1 bg-[#4b46c8]/30 rounded-full" />
            </div>
            <div className="h-1 w-3/4 bg-[#1e2740] rounded-full" />
            <div className="h-1 w-1/2 bg-[#1e2740] rounded-full" />
          </div>
        </div>
        {/* Floating bottom panel */}
        <div className={cn("absolute bg-[#111827]/90 border border-[#7de3ff]/15 rounded-lg shadow-[0_0_20px_rgba(125,227,255,0.1)] backdrop-blur-sm", isFeatured ? "w-28 h-14 md:w-36 md:h-16 -left-2 -bottom-1 md:left-4 md:bottom-4" : "w-20 h-10 left-1 bottom-1")}>
          <div className="p-2 flex items-center gap-2">
            <Ticket className={cn("text-[#7de3ff]", isFeatured ? "w-3 h-3" : "w-2 h-2")} />
            <div className="flex-1 space-y-1">
              <div className="h-1 bg-[#7de3ff]/20 rounded-full" />
              <div className="h-1 w-2/3 bg-[#1e2740] rounded-full" />
            </div>
          </div>
        </div>
      </div>
      {/* Glow */}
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
        {['Astra Bot', 'Dashboard', 'Website'].map((service, i) => (
          <div key={i} className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.6)]" />
            <div className="h-1 flex-1 bg-[#1e2740] rounded-full" />
            <div className="text-[7px] text-emerald-400/60 font-mono">OK</div>
          </div>
        ))}
        <div className="flex gap-1 mt-1">
          {Array.from({ length: 12 }).map((_, i) => (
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

const getIllustration = (type: string, isFeatured = false) => {
  switch (type) {
    case 'dashboard': return <DashboardBanner isFeatured={isFeatured} />;
    case 'documentation': return <DocumentationBanner />;
    case 'status': return <StatusBanner />;
    default: return <DashboardBanner />;
  }
};

// --- Components ---

const TagChip = ({ tag, count, active, onClick }: { tag: string; count?: number; active?: boolean; onClick?: () => void }) => (
  <button
    onClick={onClick}
    className={cn(
      "inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-[12px] font-bold border transition-all",
      active
        ? "bg-[#4b46c8]/20 border-[#4b46c8] text-[#7de3ff]"
        : "bg-[#11182b]/50 border-[#2a2f45] text-[#8f97b6] hover:border-[#4b46c8]/40 hover:text-[#7de3ff]"
    )}
  >
    {tag}
    {count !== undefined && (
      <span className="opacity-50 text-[10px]">{count}</span>
    )}
  </button>
);

const UpdateCard = ({ entry }: { entry: UpdateEntry }) => (
  <Link to={`/updates/${entry.id}`} className="group relative flex flex-col h-full bg-[#11182b]/50 border border-[#2a2f45] rounded-xl overflow-hidden transition-all duration-300 hover:border-[#4b46c8]/40 hover:bg-[#11182b]/80 hover:-translate-y-1">
    <div className="h-40 overflow-hidden">
      {getIllustration(entry.illustration)}
    </div>
    
    <div className="flex flex-col flex-grow p-6">
      <div className="flex items-center justify-between mb-3">
        <span className="text-[11px] font-bold text-[#4b46c8] uppercase tracking-wider">{entry.category}</span>
        <span className="text-[11px] text-[#5e6684]">{entry.date}</span>
      </div>
      
      <h3 className="text-xl font-bold text-white mb-3 group-hover:text-[#7de3ff] transition-colors line-clamp-2">
        {entry.title}
      </h3>
      
      <p className="text-[#9fa8c8] text-sm leading-relaxed mb-6 line-clamp-2">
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
  
  const allTags = useMemo(() => {
    const tags: Record<string, number> = {};
    updatesContent.forEach(u => {
      u.tags?.forEach(tag => {
        tags[tag] = (tags[tag] || 0) + 1;
      });
    });
    return Object.entries(tags).sort((a, b) => b[1] - a[1]);
  }, []);

  const latestUpdates = useMemo(() => {
    return [...updatesContent].slice(0, 3);
  }, []);

  const filteredUpdates = useMemo(() => {
    return updatesContent.filter(entry => {
      const matchesTag = !activeTag || entry.tags?.includes(activeTag);
      return matchesTag;
    });
  }, [activeTag]);

  const featured = updatesContent.find(u => u.isFeatured);

  return (
    <div className="min-h-screen bg-[#070912] text-white">
      <SharedNavbar activeRoute="/updates" />
      
      {/* Background Glows */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute top-[-10%] right-[-10%] w-[60%] h-[60%] bg-[#4b46c8]/5 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] bg-[#7de3ff]/5 blur-[100px] rounded-full" />
      </div>

      <main className="relative z-10 max-w-[1200px] mx-auto px-4 py-12 sm:px-6 lg:px-8">
        
        {/* Hero Section – centered */}
        <div className="text-center mb-20">
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-black tracking-tight text-white mb-6">
            What's new <span className="text-[#4b46c8]">in Astra?</span>
          </h1>
          <p className="text-[#9fa8c8] max-w-2xl mx-auto text-base md:text-lg leading-relaxed">
            Ich entwickle Astra ständig weiter, um dir die beste Erfahrung für deinen Discord-Server zu bieten. 
            Hier findest du alle Details zu den Funktionen.
          </p>
        </div>

        {/* Featured Post – Dashboard */}
        {!activeTag && featured && (
          <div className="mb-20">
            <Link to={`/updates/${featured.id}`} className="group relative block bg-[#11182b]/60 border border-[#2a2f45] rounded-2xl overflow-hidden transition-all duration-500 hover:border-[#4b46c8]/50 shadow-2xl shadow-[#4b46c8]/5">
              {/* Banner */}
              <div className="h-64 md:h-80 overflow-hidden">
                {getIllustration(featured.illustration, true)}
              </div>
              {/* Content */}
              <div className="p-8 md:p-12">
                <div className="flex items-center gap-4 mb-5">
                  <span className="px-3 py-1 rounded-full text-[10px] font-bold bg-[#4b46c8] text-white uppercase tracking-widest">Featured</span>
                  <span className="text-xs text-[#5e6684] font-medium">{featured.date}</span>
                </div>
                <h2 className="text-3xl md:text-4xl lg:text-5xl font-black text-white mb-4 group-hover:text-[#7de3ff] transition-colors leading-tight">
                  {featured.title}
                </h2>
                <p className="text-[#7de3ff]/80 text-lg md:text-xl font-medium mb-4">
                  Die Verwaltung deines Discord-Servers. Neu gedacht.
                </p>
                <p className="text-[#9fa8c8] text-base md:text-lg leading-relaxed mb-8 max-w-3xl">
                  {featured.description}
                </p>
                <div className="inline-flex items-center gap-2 text-[#7de3ff] font-bold text-sm group-hover:gap-3 transition-all">
                  Mehr erfahren
                  <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
                </div>
              </div>
            </Link>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-12">
          
          {/* Newsfeed */}
          <div>
            {filteredUpdates.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {filteredUpdates
                  .filter(u => activeTag || !u.isFeatured)
                  .map(update => (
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

          {/* Sidebar */}
          <aside className="space-y-8 order-last lg:order-none">
            
            {/* Neueste Beiträge */}
            <section className="bg-[#11182b]/50 border border-[#2a2f45] rounded-xl p-6">
              <h3 className="text-xs font-bold text-white mb-6 uppercase tracking-widest flex items-center gap-2">
                <div className="w-1 h-4 bg-[#4b46c8] rounded-full" />
                Neueste Beiträge
              </h3>
              <div className="space-y-5">
                {latestUpdates.map(update => (
                  <Link 
                    key={update.id} 
                    to={`/updates/${update.id}`}
                    className="group block"
                  >
                    <span className="block text-[11px] text-[#5e6684] mb-1">{update.date}</span>
                    <h4 className="text-sm font-bold text-[#d7ddf2] group-hover:text-[#7de3ff] transition-colors line-clamp-2 leading-snug">
                      {update.title}
                    </h4>
                  </Link>
                ))}
              </div>
            </section>

            {/* Tags */}
            <section className="bg-[#11182b]/50 border border-[#2a2f45] rounded-xl p-6">
              <h3 className="text-xs font-bold text-white mb-6 uppercase tracking-widest flex items-center gap-2">
                <div className="w-1 h-4 bg-[#7de3ff] rounded-full" />
                Tags
              </h3>
              <div className="flex flex-wrap gap-2">
                {allTags.map(([tag, count]) => (
                  <TagChip 
                    key={tag} 
                    tag={tag} 
                    count={count} 
                    active={activeTag === tag}
                    onClick={() => setActiveTag(activeTag === tag ? null : tag)}
                  />
                ))}
              </div>
            </section>
          </aside>

        </div>
      </main>
    </div>
  );
};
