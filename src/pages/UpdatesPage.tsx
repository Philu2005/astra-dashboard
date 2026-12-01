import React, { useState, useMemo } from 'react';
import { SharedNavbar } from '@/components/SharedNavbar';
import { updatesContent } from '@/lib/updates-content';
import { UpdateEntry } from '@/types/updates';
import { cn } from '@/lib/utils';
import { Search, Sparkles, Shield, Ticket, Trophy, Coins, Database, Bell, ArrowRight, Zap, LayoutDashboard, MessageSquare } from 'lucide-react';
import { Link } from 'react-router-dom';

// --- Illustrations (Kompakter) ---

const IllustrationContainer = ({ children, color = 'purple', isFeatured = false }: { children: React.ReactNode; color?: 'purple' | 'cyan'; isFeatured?: boolean }) => (
  <div className={cn(
    "relative w-full flex items-center justify-center overflow-hidden bg-[#0f1220]",
    isFeatured ? "h-full" : "h-32 rounded-t-xl",
    color === 'purple' ? "shadow-[inset_0_0_30px_rgba(75,70,200,0.1)]" : "shadow-[inset_0_0_30px_rgba(125,227,255,0.08)]"
  )}>
    <div className={cn(
      "absolute inset-0 opacity-15",
      color === 'purple' 
        ? "bg-[radial-gradient(circle_at_50%_50%,rgba(75,70,200,0.3)_0%,transparent_70%)]" 
        : "bg-[radial-gradient(circle_at_50%_50%,rgba(125,227,255,0.2)_0%,transparent_70%)]"
    )} />
    <div className={cn(
        "relative z-10 transition-transform duration-700 group-hover:scale-110",
        isFeatured ? "scale-110 md:scale-150" : "scale-75"
    )}>
        {children}
    </div>
    {/* Decorative Elements for Quality */}
    <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
        <div className="absolute top-4 left-4 w-12 h-12 border-t border-l border-white/5 rounded-tl-lg" />
        <div className="absolute bottom-4 right-4 w-12 h-12 border-b border-r border-white/5 rounded-br-lg" />
    </div>
  </div>
);

const ModerationIllustration = ({ isFeatured }: { isFeatured?: boolean }) => (
  <IllustrationContainer isFeatured={isFeatured}>
    <div className="relative group/ill">
      <div className="absolute -inset-10 bg-[#4b46c8]/20 blur-3xl rounded-full animate-pulse" />
      <div className="relative z-10 flex items-center justify-center">
        <div className="absolute inset-0 bg-[#4b46c8]/10 blur-xl rounded-full scale-150" />
        <Shield className="w-20 h-20 text-[#4b46c8] drop-shadow-[0_0_15px_rgba(75,70,200,0.5)]" />
        <div className="absolute -top-2 -right-2 w-8 h-8 bg-[#1a1f35] border border-[#4b46c8]/30 rounded-lg flex items-center justify-center transform rotate-12 shadow-2xl">
            <Zap className="w-4 h-4 text-[#7de3ff]" />
        </div>
      </div>
    </div>
  </IllustrationContainer>
);

const TicketsIllustration = ({ isFeatured }: { isFeatured?: boolean }) => (
  <IllustrationContainer color="cyan" isFeatured={isFeatured}>
    <div className="relative flex gap-4">
      <div className="w-16 h-24 bg-[#1a1f35] border border-[#2a2f45] rounded-xl shadow-2xl flex flex-col p-3 gap-3 transform -rotate-12 transition-transform group-hover:-rotate-6">
        <div className="w-full h-2 bg-[#4b46c8]/40 rounded-full" />
        <div className="w-2/3 h-2 bg-[#2a2f45] rounded-full" />
        <div className="w-full h-2 bg-[#2a2f45] rounded-full" />
      </div>
      <div className="w-16 h-24 bg-[#1e2540] border border-[#3e4370] rounded-xl shadow-[0_0_40px_rgba(125,227,255,0.15)] flex flex-col p-3 gap-3 z-10 scale-110 transition-transform group-hover:scale-125">
        <div className="w-full h-2 bg-[#7de3ff]/40 rounded-full" />
        <div className="mt-auto w-full h-8 bg-gradient-to-br from-[#7de3ff]/20 to-[#7de3ff]/5 rounded-lg flex items-center justify-center border border-[#7de3ff]/20">
            <Ticket className="w-5 h-5 text-[#7de3ff] drop-shadow-[0_0_8px_rgba(125,227,255,0.6)]" />
        </div>
      </div>
    </div>
  </IllustrationContainer>
);

const LevelsIllustration = ({ isFeatured }: { isFeatured?: boolean }) => (
  <IllustrationContainer isFeatured={isFeatured}>
    <div className="relative w-32 h-32 flex items-center justify-center">
      <div className="absolute inset-0 bg-[#4b46c8]/5 blur-2xl rounded-full" />
      <svg viewBox="0 0 100 100" className="w-full h-full transform -rotate-90 filter drop-shadow-[0_0_10px_rgba(75,70,200,0.3)]">
        <circle cx="50" cy="50" r="42" fill="none" stroke="#1a1f35" strokeWidth="8" />
        <circle cx="50" cy="50" r="42" fill="none" stroke="url(#astra-grad-page)" strokeWidth="8" strokeDasharray="180 264" strokeLinecap="round" className="animate-[dash_3s_ease-in-out_infinite]" />
        <defs>
          <linearGradient id="astra-grad-page" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#4b46c8" />
            <stop offset="100%" stopColor="#7de3ff" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center transform rotate-90">
        <Trophy className="w-10 h-10 text-white mb-1 drop-shadow-[0_0_10px_rgba(255,255,255,0.4)]" />
        <div className="px-2 py-0.5 bg-[#4b46c8]/20 border border-[#4b46c8]/30 rounded text-[10px] font-black text-[#7de3ff]">LVL 99</div>
      </div>
    </div>
  </IllustrationContainer>
);

const EconomyIllustration = ({ isFeatured }: { isFeatured?: boolean }) => (
  <IllustrationContainer color="cyan" isFeatured={isFeatured}>
    <div className="relative">
      <div className="absolute -inset-12 bg-[#7de3ff]/10 blur-3xl rounded-full" />
      {[0, 1, 2].map((i) => (
        <div 
          key={i}
          className="absolute bg-gradient-to-br from-[#1a1f35] to-[#0f1220] border border-[#7de3ff]/30 rounded-full w-16 h-16 flex items-center justify-center shadow-2xl transition-all duration-500 group-hover:translate-y-[-10px]"
          style={{ 
            left: `${i * 20 - 20}px`, 
            top: `${i * 12 - 12}px`,
            zIndex: 10 - i,
            transform: `scale(${1 - i * 0.1}) rotate(${i * 15}deg)`,
            opacity: 1 - i * 0.2
          }}
        >
          <Coins className={cn("w-8 h-8", i === 0 ? "text-[#7de3ff]" : "text-[#7de3ff]/40")} />
        </div>
      ))}
    </div>
  </IllustrationContainer>
);

const BackupsIllustration = ({ isFeatured }: { isFeatured?: boolean }) => (
  <IllustrationContainer isFeatured={isFeatured}>
    <div className="relative group/backup">
      <Database className="w-20 h-20 text-[#4b46c8] drop-shadow-[0_0_20px_rgba(75,70,200,0.4)]" />
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="w-10 h-1.5 bg-[#7de3ff]/60 rounded-full animate-pulse shadow-[0_0_10px_rgba(125,227,255,0.8)]" />
      </div>
      <div className="absolute -bottom-2 -left-2 w-10 h-10 bg-[#1e2540] border border-[#4b46c8]/30 rounded-xl flex items-center justify-center shadow-2xl transform -rotate-12 transition-transform group-hover/backup:rotate-0">
         <Shield className="w-5 h-5 text-[#4b46c8]" />
      </div>
    </div>
  </IllustrationContainer>
);

const AutomationIllustration = ({ isFeatured }: { isFeatured?: boolean }) => (
  <IllustrationContainer color="cyan" isFeatured={isFeatured}>
    <div className="relative">
      <div className="absolute -inset-10 bg-[#7de3ff]/20 blur-3xl rounded-full animate-pulse" />
      <div className="p-6 bg-[#1a1f35]/50 border border-[#7de3ff]/20 rounded-3xl backdrop-blur-sm relative z-10 transition-transform group-hover:rotate-12">
        <Zap className="w-16 h-16 text-[#7de3ff] drop-shadow-[0_0_15px_rgba(125,227,255,0.7)]" />
      </div>
      <div className="absolute -top-4 -right-4 flex gap-1">
          <div className="w-2 h-2 rounded-full bg-[#7de3ff] animate-ping" />
          <div className="w-2 h-2 rounded-full bg-[#7de3ff]/40" />
      </div>
    </div>
  </IllustrationContainer>
);

const DashboardIllustration = ({ isFeatured }: { isFeatured?: boolean }) => (
  <IllustrationContainer isFeatured={isFeatured}>
    <div className="relative w-40 h-28 bg-[#1a1f35] border border-[#2a2f45] rounded-xl shadow-[0_0_50px_rgba(75,70,200,0.2)] p-2 overflow-hidden transition-all group-hover:border-[#4b46c8]/40">
      <div className="flex gap-1.5 mb-3 border-b border-[#2a2f45] pb-2">
        <div className="w-2 h-2 bg-red-500/50 rounded-full" />
        <div className="w-2 h-2 bg-amber-500/50 rounded-full" />
        <div className="w-2 h-2 bg-green-500/50 rounded-full" />
        <div className="ml-auto w-12 h-1.5 bg-[#2a2f45] rounded-full" />
      </div>
      <div className="grid grid-cols-3 gap-2">
        <div className="h-10 col-span-2 bg-gradient-to-br from-[#4b46c8]/20 to-transparent border border-[#4b46c8]/10 rounded-lg flex items-center justify-center">
            <LayoutDashboard className="w-6 h-6 text-[#7de3ff]" />
        </div>
        <div className="space-y-2">
            <div className="h-4 bg-[#2a2f45] rounded-md animate-pulse" />
            <div className="h-4 bg-[#2a2f45] rounded-md" />
        </div>
        <div className="h-6 col-span-3 bg-[#11182b] border border-[#2a2f45] rounded-md flex items-center px-2 gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-[#7de3ff]" />
            <div className="w-16 h-1 bg-[#2a2f45] rounded-full" />
        </div>
      </div>
    </div>
  </IllustrationContainer>
);

const getIllustration = (type?: string, isFeatured = false) => {
  switch (type) {
    case 'moderation': return <ModerationIllustration isFeatured={isFeatured} />;
    case 'tickets': return <TicketsIllustration isFeatured={isFeatured} />;
    case 'levels': return <LevelsIllustration isFeatured={isFeatured} />;
    case 'economy': return <EconomyIllustration isFeatured={isFeatured} />;
    case 'backups': return <BackupsIllustration isFeatured={isFeatured} />;
    case 'automation': return <AutomationIllustration isFeatured={isFeatured} />;
    case 'dashboard': return <DashboardIllustration isFeatured={isFeatured} />;
    default: return (
      <IllustrationContainer isFeatured={isFeatured}>
        <Sparkles className="w-20 h-20 text-[#4b46c8]/40" />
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

        {/* Featured Post */}
        {!activeTag && updatesContent.find(u => u.isFeatured) && (
            <div className="mb-16">
                {(() => {
                    const featured = updatesContent.find(u => u.isFeatured)!;
                    return (
                        <Link to={`/updates/${featured.id}`} className="group relative flex flex-col lg:flex-row bg-[#11182b]/50 border border-[#2a2f45] rounded-2xl overflow-hidden transition-all duration-500 hover:border-[#4b46c8]/60 hover:bg-[#11182b]/80 shadow-2xl">
                            <div className="lg:w-1/2 h-64 lg:h-auto min-h-[300px]">
                                <div className="absolute inset-0 z-0">
                                    {getIllustration(featured.illustration)}
                                </div>
                            </div>
                            <div className="lg:w-1/2 p-8 md:p-12 flex flex-col relative z-10 bg-gradient-to-br from-[#11182b] via-[#11182b]/95 to-transparent">
                                <div className="flex items-center gap-4 mb-6">
                                    <span className="px-3 py-1 rounded-full text-[10px] font-bold bg-[#4b46c8] text-white uppercase tracking-widest">Featured</span>
                                    <span className="text-xs text-[#5e6684] font-medium">{featured.date}</span>
                                </div>
                                <h2 className="text-3xl md:text-4xl font-bold text-white mb-6 group-hover:text-[#7de3ff] transition-colors">
                                    {featured.title}
                                </h2>
                                <p className="text-[#9fa8c8] text-lg leading-relaxed mb-8 line-clamp-3">
                                    {featured.description}
                                </p>
                                <div className="mt-auto flex items-center text-[#7de3ff] font-bold text-sm">
                                    Mehr lesen
                                    <ArrowRight className="ml-2 w-5 h-5 transition-transform group-hover:translate-x-2" />
                                </div>
                            </div>
                        </Link>
                    );
                })()}
            </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-16">
            
            {/* Newsfeed */}
            <div className="space-y-12">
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
