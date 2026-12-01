import React, { useState, useMemo } from 'react';
import { SharedNavbar } from '@/components/SharedNavbar';
import { updatesContent } from '@/lib/updates-content';
import { UpdateEntry } from '@/types/updates';
import { cn } from '@/lib/utils';
import { Search, Sparkles, Shield, Ticket, Trophy, Coins, Database, Bell, ArrowRight, Zap, LayoutDashboard, MessageSquare } from 'lucide-react';
import { Link } from 'react-router-dom';

// --- Illustrations (Kompakter) ---

const IllustrationContainer = ({ children, color = 'purple' }: { children: React.ReactNode; color?: 'purple' | 'cyan' }) => (
  <div className={cn(
    "relative w-full h-32 flex items-center justify-center overflow-hidden rounded-t-xl bg-[#0f1220]",
    color === 'purple' ? "shadow-[inset_0_0_30px_rgba(75,70,200,0.1)]" : "shadow-[inset_0_0_30px_rgba(125,227,255,0.08)]"
  )}>
    <div className={cn(
      "absolute inset-0 opacity-15",
      color === 'purple' 
        ? "bg-[radial-gradient(circle_at_50%_50%,rgba(75,70,200,0.3)_0%,transparent_70%)]" 
        : "bg-[radial-gradient(circle_at_50%_50%,rgba(125,227,255,0.2)_0%,transparent_70%)]"
    )} />
    <div className="scale-75">
        {children}
    </div>
  </div>
);

const ModerationIllustration = () => (
  <IllustrationContainer>
    <div className="relative">
      <div className="absolute -inset-4 bg-[#4b46c8]/20 blur-xl rounded-full" />
      <Shield className="w-16 h-16 text-[#4b46c8] relative z-10" />
    </div>
  </IllustrationContainer>
);

const TicketsIllustration = () => (
  <IllustrationContainer color="cyan">
    <div className="relative flex gap-2">
      <div className="w-12 h-16 bg-[#1a1f35] border border-[#2a2f45] rounded-lg shadow-xl flex flex-col p-2 gap-2 transform -rotate-6">
        <div className="w-full h-1.5 bg-[#4b46c8]/40 rounded-full" />
        <div className="w-2/3 h-1.5 bg-[#2a2f45] rounded-full" />
      </div>
      <div className="w-12 h-16 bg-[#1e2540] border border-[#3e4370] rounded-lg shadow-2xl flex flex-col p-2 gap-2 z-10 scale-110">
        <div className="w-full h-1.5 bg-[#7de3ff]/40 rounded-full" />
        <div className="mt-auto w-full h-5 bg-[#7de3ff]/20 rounded flex items-center justify-center">
            <Ticket className="w-2.5 h-2.5 text-[#7de3ff]" />
        </div>
      </div>
    </div>
  </IllustrationContainer>
);

const LevelsIllustration = () => (
  <IllustrationContainer>
    <div className="relative w-24 h-24 flex items-center justify-center">
      <svg viewBox="0 0 100 100" className="w-full h-full transform -rotate-90">
        <circle cx="50" cy="50" r="40" fill="none" stroke="#1a1f35" strokeWidth="8" />
        <circle cx="50" cy="50" r="40" fill="none" stroke="url(#astra-grad-page)" strokeWidth="8" strokeDasharray="180 251" strokeLinecap="round" />
        <defs>
          <linearGradient id="astra-grad-page" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#4b46c8" />
            <stop offset="100%" stopColor="#7de3ff" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center transform rotate-90">
        <Trophy className="w-6 h-6 text-white mb-0.5" />
        <span className="text-[10px] font-bold text-[#7de3ff]">LVL 42</span>
      </div>
    </div>
  </IllustrationContainer>
);

const EconomyIllustration = () => (
  <IllustrationContainer color="cyan">
    <div className="relative">
      {[0, 1, 2].map((i) => (
        <div 
          key={i}
          className="absolute bg-[#1a1f35] border border-[#7de3ff]/30 rounded-full w-12 h-12 flex items-center justify-center shadow-lg"
          style={{ 
            left: `${i * 15 - 15}px`, 
            top: `${i * 8 - 8}px`,
            zIndex: 10 - i,
            transform: `scale(${1 - i * 0.1})`
          }}
        >
          <Coins className={cn("w-6 h-6", i === 0 ? "text-[#7de3ff]" : "text-[#7de3ff]/40")} />
        </div>
      ))}
    </div>
  </IllustrationContainer>
);

const BackupsIllustration = () => (
  <IllustrationContainer>
    <div className="relative">
      <Database className="w-16 h-16 text-[#4b46c8]" />
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="w-8 h-1 bg-[#7de3ff]/60 rounded-full animate-pulse" />
      </div>
    </div>
  </IllustrationContainer>
);

const AutomationIllustration = () => (
  <IllustrationContainer color="cyan">
    <div className="relative">
      <Zap className="w-14 h-14 text-[#7de3ff] relative z-10" />
    </div>
  </IllustrationContainer>
);

const DashboardIllustration = () => (
  <IllustrationContainer>
    <div className="relative w-16 h-12 bg-[#1a1f35] border border-[#2a2f45] rounded-lg shadow-xl p-1 overflow-hidden">
      <div className="flex gap-0.5 mb-1">
        <div className="w-1 h-1 bg-red-500 rounded-full" />
        <div className="w-1 h-1 bg-amber-500 rounded-full" />
        <div className="w-1 h-1 bg-green-500 rounded-full" />
      </div>
      <div className="grid grid-cols-2 gap-1">
        <div className="h-4 col-span-2 bg-[#2a2f45] rounded flex items-center justify-center">
          <LayoutDashboard className="w-2.5 h-2.5 text-[#7de3ff]" />
        </div>
      </div>
    </div>
  </IllustrationContainer>
);

const getIllustration = (type?: string) => {
  switch (type) {
    case 'moderation': return <ModerationIllustration />;
    case 'tickets': return <TicketsIllustration />;
    case 'levels': return <LevelsIllustration />;
    case 'economy': return <EconomyIllustration />;
    case 'backups': return <BackupsIllustration />;
    case 'automation': return <AutomationIllustration />;
    case 'dashboard': return <DashboardIllustration />;
    default: return (
      <IllustrationContainer>
        <Sparkles className="w-12 h-12 text-[#4b46c8]/40" />
      </IllustrationContainer>
    );
  }
};

// --- Components ---

const TagChip = ({ tag, count, active, onClick }: { tag: string; count?: number; active?: boolean; onClick?: () => void }) => (
    <button
        onClick={onClick}
        className={cn(
            "inline-flex items-center gap-2 px-4 py-2 rounded-full text-[13px] font-bold border transition-all",
            active
                ? "bg-orange-500/20 border-orange-500 text-orange-400"
                : "bg-[#11182b]/50 border-[#2a2f45] text-[#8f97b6] hover:border-orange-500/40 hover:text-orange-500"
        )}
    >
        {tag}
        {count !== undefined && (
            <span className="opacity-50 text-[11px]">{count}</span>
        )}
    </button>
);

const UpdateCard = ({ entry }: { entry: UpdateEntry }) => (
  <Link to={`/updates/${entry.id}`} className="group relative flex flex-col h-full bg-[#11182b]/50 border border-[#2a2f45] rounded-xl overflow-hidden transition-all duration-300 hover:border-[#4b46c8]/40 hover:bg-[#11182b]/80">
    {getIllustration(entry.illustration)}
    
    <div className="flex flex-col flex-grow p-6">
      <div className="flex items-center justify-between mb-3">
        <span className="text-[11px] font-bold text-[#4b46c8] uppercase tracking-wider">{entry.category}</span>
        {entry.date && <span className="text-[11px] text-[#5e6684]">{entry.date}</span>}
      </div>
      
      <h3 className="text-xl font-bold text-white mb-3 group-hover:text-[#7de3ff] transition-colors line-clamp-1">
        {entry.title}
      </h3>
      
      <p className="text-[#9fa8c8] text-sm leading-relaxed mb-6 line-clamp-2">
        {entry.description}
      </p>
      
      <div className="mt-auto flex items-center text-[#4b46c8] font-bold text-[12px] group-hover:text-[#7de3ff] transition-colors">
        Beitrag lesen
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

  return (
    <div className="min-h-screen bg-[#070912] text-white">
      <SharedNavbar activeRoute="/updates" />
      
      {/* Background Glows */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute top-[-10%] right-[-10%] w-[60%] h-[60%] bg-[#4b46c8]/5 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] bg-[#7de3ff]/5 blur-[100px] rounded-full" />
      </div>

      <main className="relative z-10 max-w-[1200px] mx-auto px-4 py-12 sm:px-6 lg:px-8">
        
        {/* Header Section */}
        <div className="mb-16">
            <h1 className="text-5xl md:text-6xl font-bold tracking-tight text-white mb-6">
                What's new <span className="text-[#4b46c8]">in Astra?</span>
            </h1>
            <p className="text-[#9fa8c8] max-w-2xl text-base md:text-lg leading-relaxed">
                Ich entwickle Astra ständig weiter, um dir die beste Erfahrung für deinen Discord-Server zu bieten. 
                Hier findest du alle Details zu den Funktionen und neuesten Entwicklungen.
            </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-16">
            
            {/* Newsfeed */}
            <div className="space-y-12">
                {filteredUpdates.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {filteredUpdates.map(update => (
                            <UpdateCard key={update.id} entry={update} />
                        ))}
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
                        <div className="w-1 h-4 bg-orange-500 rounded-full" />
                        Tags
                    </h3>
                    <div className="flex flex-wrap gap-2.5">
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
