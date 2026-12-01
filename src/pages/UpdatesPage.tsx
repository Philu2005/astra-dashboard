import React, { useState, useMemo, useEffect } from 'react';
import { SharedNavbar } from '@/components/SharedNavbar';
import { AstraLogo } from '@/components/AstraLogo';
import { updatesContent } from '@/lib/updates-content';
import { UpdateCategory, UpdateEntry } from '@/types/updates';
import { cn } from '@/lib/utils';
import { Search, Filter, Sparkles, Shield, Ticket, Trophy, Coins, Database, Bell, ArrowRight, ExternalLink, Zap, LayoutDashboard } from 'lucide-react';
import { Link } from 'react-router-dom';

// --- Illustrations ---

const IllustrationContainer = ({ children, color = 'purple' }: { children: React.ReactNode; color?: 'purple' | 'cyan' }) => (
  <div className={cn(
    "relative w-full h-48 flex items-center justify-center overflow-hidden rounded-t-xl bg-[#0f1220]",
    color === 'purple' ? "shadow-[inset_0_0_40px_rgba(75,70,200,0.15)]" : "shadow-[inset_0_0_40px_rgba(125,227,255,0.1)]"
  )}>
    <div className={cn(
      "absolute inset-0 opacity-20",
      color === 'purple' 
        ? "bg-[radial-gradient(circle_at_50%_50%,rgba(75,70,200,0.4)_0%,transparent_70%)]" 
        : "bg-[radial-gradient(circle_at_50%_50%,rgba(125,227,255,0.3)_0%,transparent_70%)]"
    )} />
    {children}
  </div>
);

const ModerationIllustration = () => (
  <IllustrationContainer>
    <div className="relative">
      <div className="absolute -inset-4 bg-[#4b46c8]/20 blur-xl rounded-full" />
      <Shield className="w-20 h-20 text-[#4b46c8] relative z-10" />
      <div className="absolute top-0 right-0 w-6 h-6 bg-[#7de3ff] rounded-full flex items-center justify-center shadow-lg transform translate-x-1/2 -translate-y-1/2">
        <div className="w-2 h-2 bg-[#070912] rounded-full" />
      </div>
    </div>
  </IllustrationContainer>
);

const TicketsIllustration = () => (
  <IllustrationContainer color="cyan">
    <div className="relative flex gap-2">
      <div className="w-16 h-20 bg-[#1a1f35] border border-[#2a2f45] rounded-lg shadow-xl flex flex-col p-2 gap-2 transform -rotate-6">
        <div className="w-full h-2 bg-[#4b46c8]/40 rounded-full" />
        <div className="w-2/3 h-2 bg-[#2a2f45] rounded-full" />
        <div className="mt-auto w-full h-6 bg-[#4b46c8]/20 rounded-md" />
      </div>
      <div className="w-16 h-20 bg-[#1e2540] border border-[#3e4370] rounded-lg shadow-2xl flex flex-col p-2 gap-2 z-10 scale-110">
        <div className="w-full h-2 bg-[#7de3ff]/40 rounded-full" />
        <div className="w-3/4 h-2 bg-[#3e4370] rounded-full" />
        <div className="mt-auto w-full h-6 bg-[#7de3ff]/20 rounded-md flex items-center justify-center">
            <Ticket className="w-3 h-3 text-[#7de3ff]" />
        </div>
      </div>
    </div>
  </IllustrationContainer>
);

const LevelsIllustration = () => (
  <IllustrationContainer>
    <div className="relative w-32 h-32 flex items-center justify-center">
      <svg viewBox="0 0 100 100" className="w-full h-full transform -rotate-90">
        <circle cx="50" cy="50" r="40" fill="none" stroke="#1a1f35" strokeWidth="8" />
        <circle cx="50" cy="50" r="40" fill="none" stroke="url(#astra-grad)" strokeWidth="8" strokeDasharray="180 251" strokeLinecap="round" />
        <defs>
          <linearGradient id="astra-grad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#4b46c8" />
            <stop offset="100%" stopColor="#7de3ff" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center transform rotate-90">
        <Trophy className="w-8 h-8 text-white mb-1" />
        <span className="text-xs font-bold text-[#7de3ff]">LVL 42</span>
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
          className="absolute bg-[#1a1f35] border border-[#7de3ff]/30 rounded-full w-16 h-16 flex items-center justify-center shadow-lg"
          style={{ 
            left: `${i * 20 - 20}px`, 
            top: `${i * 10 - 10}px`,
            zIndex: 10 - i,
            transform: `scale(${1 - i * 0.1})`
          }}
        >
          <Coins className={cn("w-8 h-8", i === 0 ? "text-[#7de3ff]" : "text-[#7de3ff]/40")} />
        </div>
      ))}
    </div>
  </IllustrationContainer>
);

const BackupsIllustration = () => (
  <IllustrationContainer>
    <div className="relative">
      <Database className="w-20 h-20 text-[#4b46c8]" />
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="w-12 h-1 bg-[#7de3ff]/60 rounded-full animate-pulse" />
      </div>
      <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-24 h-8 bg-[#4b46c8]/10 blur-xl rounded-full" />
    </div>
  </IllustrationContainer>
);

const NotificationsIllustration = () => (
  <IllustrationContainer color="cyan">
    <div className="relative">
      <div className="w-24 h-16 bg-[#1a1f35] border border-[#2a2f45] rounded-xl flex items-center justify-center shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#4b46c8] to-[#7de3ff]" />
        <Bell className="w-8 h-8 text-[#7de3ff]" />
      </div>
      <div className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 rounded-full border-2 border-[#070912] animate-bounce" />
    </div>
  </IllustrationContainer>
);

const AutomationIllustration = () => (
  <IllustrationContainer color="cyan">
    <div className="relative">
      <div className="absolute -inset-4 bg-[#7de3ff]/10 blur-xl rounded-full" />
      <Zap className="w-16 h-16 text-[#7de3ff] relative z-10" />
    </div>
  </IllustrationContainer>
);

const DashboardIllustration = () => (
  <IllustrationContainer>
    <div className="relative w-20 h-16 bg-[#1a1f35] border border-[#2a2f45] rounded-lg shadow-xl p-1 overflow-hidden">
      <div className="flex gap-0.5 mb-1">
        <div className="w-1 h-1 bg-red-500 rounded-full" />
        <div className="w-1 h-1 bg-amber-500 rounded-full" />
        <div className="w-1 h-1 bg-green-500 rounded-full" />
      </div>
      <div className="grid grid-cols-2 gap-1">
        <div className="h-2 bg-[#4b46c8]/40 rounded" />
        <div className="h-2 bg-[#7de3ff]/20 rounded" />
        <div className="h-6 col-span-2 bg-[#2a2f45] rounded flex items-center justify-center">
          <LayoutDashboard className="w-3 h-3 text-[#7de3ff]" />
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
    case 'notifications': return <NotificationsIllustration />;
    case 'automation': return <AutomationIllustration />;
    case 'dashboard': return <DashboardIllustration />;
    default: return (
      <IllustrationContainer>
        <Sparkles className="w-16 h-16 text-[#4b46c8]/40" />
      </IllustrationContainer>
    );
  }
};

// --- Components ---

const CategoryBadge = ({ category }: { category: UpdateCategory }) => {
  const styles: Partial<Record<UpdateCategory, string>> = {
    'Features': 'bg-[#4b46c8]/10 text-[#7de3ff] border-[#4b46c8]/20',
    'Moderation': 'bg-red-500/10 text-red-400 border-red-500/20',
    'Dashboard': 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
    'Community': 'bg-green-500/10 text-green-400 border-green-500/20',
    'Improvements': 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    'All Updates': 'bg-white/5 text-white/60 border-white/10',
    'Automation': 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    'Ticketsystem': 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
    'Backups': 'bg-purple-500/10 text-purple-400 border-purple-500/20',
    'Economy': 'bg-amber-500/10 text-amber-400 border-amber-500/20'
  };

  return (
    <span className={cn("px-2.5 py-0.5 rounded-full text-[0.7rem] font-bold tracking-wider uppercase border", styles[category] || styles['Features'])}>
      {category}
    </span>
  );
};

const UpdateCard = ({ entry }: { entry: UpdateEntry }) => (
  <Link to={`/updates/${entry.id}`} className="group relative flex flex-col h-full bg-[#11182b]/50 border border-[#2a2f45] rounded-2xl overflow-hidden transition-all duration-300 hover:border-[#4b46c8]/50 hover:shadow-[0_20px_40px_-20px_rgba(75,70,200,0.3)] hover:-translate-y-1">
    {getIllustration(entry.illustration)}
    
    <div className="flex flex-col flex-grow p-6">
      <div className="flex items-center justify-between mb-3">
        <CategoryBadge category={entry.category} />
        {entry.date && <span className="text-[0.75rem] text-[#8f97b6]">{entry.date}</span>}
      </div>
      
      <h3 className="text-xl font-bold text-white mb-3 group-hover:text-[#7de3ff] transition-colors line-clamp-2">
        {entry.title}
      </h3>
      
      <p className="text-[#9fa8c8] text-sm leading-relaxed mb-6 line-clamp-3">
        {entry.description}
      </p>
      
      <div className="mt-auto flex items-center text-[#4b46c8] font-bold text-sm group-hover:text-[#7de3ff] transition-colors">
        Mehr erfahren
        <ArrowRight className="ml-2 w-4 h-4 transition-transform group-hover:translate-x-1" />
      </div>
    </div>
  </Link>
);

const FeaturedCard = ({ entry }: { entry: UpdateEntry }) => (
  <div className="group relative grid grid-cols-1 lg:grid-cols-2 bg-[#11182b]/80 border border-[#4b46c8]/30 rounded-3xl overflow-hidden shadow-[0_30px_60px_-30px_rgba(75,70,200,0.4)] transition-all duration-500 hover:border-[#4b46c8]/60">
    <div className="relative h-64 lg:h-auto overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-[#4b46c8]/20 to-transparent z-10" />
      {getIllustration(entry.illustration)}
      <div className="absolute inset-0 flex items-center justify-center lg:scale-150 scale-125 transition-transform duration-700 group-hover:scale-[1.6]">
         {/* Custom enlarged version of illustration for featured */}
         {entry.illustration === 'moderation' && <Shield className="w-32 h-32 text-[#4b46c8] opacity-80 blur-[2px]" />}
      </div>
    </div>
    
    <div className="p-8 lg:p-12 flex flex-col justify-center">
      <div className="flex items-center gap-3 mb-6">
        <span className="bg-[#4b46c8] text-white text-[0.7rem] font-bold px-3 py-1 rounded-full uppercase tracking-widest shadow-[0_0_15px_rgba(75,70,200,0.5)]">
          Featured
        </span>
        <CategoryBadge category={entry.category} />
      </div>
      
      <h2 className="text-3xl lg:text-4xl font-bold text-white mb-6 leading-tight group-hover:text-[#7de3ff] transition-colors">
        {entry.title}
      </h2>
      
      <p className="text-[#b4bbd6] text-lg leading-relaxed mb-8">
        {entry.description}
      </p>
      
      <div className="flex flex-wrap gap-4">
        <Link to={`/updates/${entry.id}`} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#4b46c8] px-6 py-3 text-sm font-bold text-white transition-all hover:bg-[#5f5ad6] hover:shadow-[0_0_20px_rgba(75,70,200,0.4)] hover:-translate-y-0.5">
          Feature Spotlight lesen
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  </div>
);

export const UpdatesPage = () => {
  const [activeCategory, setActiveCategory] = useState<UpdateCategory>('All Updates');
  const [searchQuery, setSearchQuery] = useState('');
  
  const categories: UpdateCategory[] = ['All Updates', 'Features', 'Moderation', 'Dashboard', 'Community', 'Automation', 'Ticketsystem', 'Backups', 'Economy'];
  
  const filteredUpdates = useMemo(() => {
    return updatesContent.filter(entry => {
      const matchesCategory = activeCategory === 'All Updates' || entry.category === activeCategory;
      const matchesSearch = entry.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            entry.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, searchQuery]);

  const featuredUpdate = useMemo(() => updatesContent.find(u => u.isFeatured), []);
  const regularUpdates = useMemo(() => filteredUpdates.filter(u => u.id !== featuredUpdate?.id || activeCategory !== 'All Updates' || searchQuery !== ''), [filteredUpdates, featuredUpdate, activeCategory, searchQuery]);

  return (
    <div className="min-h-screen bg-[#070912] text-white">
      <SharedNavbar activeRoute="/updates" />
      
      {/* Background Glows */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute top-[-10%] right-[-10%] w-[60%] h-[60%] bg-[#4b46c8]/10 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] bg-[#7de3ff]/5 blur-[100px] rounded-full" />
      </div>

      <main className="relative z-10 max-w-[1400px] mx-auto px-4 py-16 sm:px-6 lg:px-8">
        
        {/* Hero Section */}
        <div className="text-center mb-20">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#4b46c8]/30 bg-[#4b46c8]/10 text-[#7de3ff] text-sm font-medium mb-6">
                <Sparkles className="w-4 h-4" />
                Was gibt es Neues bei Astra?
            </div>
            <h1 className="text-5xl md:text-7xl font-bold tracking-tighter text-white mb-6">
                Updates <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#4b46c8] to-[#7de3ff]">&</span> News
            </h1>
            <p className="text-lg md:text-xl text-[#9fa8c8] max-w-2xl mx-auto leading-relaxed">
                Entdecke die neuesten Entwicklungen, Features und Verbesserungen rund um Astra.
                Bleib auf dem Laufenden mit unserem Feature-Feed.
            </p>
        </div>

        {/* Featured Section */}
        {activeCategory === 'All Updates' && searchQuery === '' && featuredUpdate && (
          <div className="mb-20">
            <FeaturedCard entry={featuredUpdate} />
          </div>
        )}

        {/* Filters & Search */}
        <div className="flex flex-col md:flex-row gap-6 items-center justify-between mb-12">
            <div className="flex items-center gap-2 p-1 bg-[#11182b]/80 border border-[#2a2f45] rounded-2xl overflow-x-auto max-w-full no-scrollbar">
                {categories.map(cat => (
                    <button
                        key={cat}
                        onClick={() => setActiveCategory(cat)}
                        className={cn(
                            "px-5 py-2 rounded-xl text-sm font-semibold transition-all whitespace-nowrap",
                            activeCategory === cat 
                                ? "bg-[#4b46c8] text-white shadow-lg" 
                                : "text-[#8f97b6] hover:text-white hover:bg-white/5"
                        )}
                    >
                        {cat}
                    </button>
                ))}
            </div>

            <div className="relative w-full md:w-80">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8f97b6]" />
                <input 
                    type="text"
                    placeholder="Updates durchsuchen..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-[#11182b]/80 border border-[#2a2f45] rounded-2xl pl-12 pr-4 py-3 text-sm text-white placeholder-[#5d648b] focus:outline-none focus:border-[#4b46c8]/50 focus:ring-1 focus:ring-[#4b46c8]/50 transition-all"
                />
            </div>
        </div>

        {/* News Feed */}
        {regularUpdates.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {regularUpdates.map((update, idx) => (
                    <div key={update.id} className="animate-in fade-in slide-in-from-bottom-4 duration-500" style={{ animationDelay: `${idx * 100}ms` }}>
                        <UpdateCard entry={update} />
                    </div>
                ))}
            </div>
        ) : (
            <div className="text-center py-20 border-2 border-dashed border-[#2a2f45] rounded-3xl">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-[#11182b] rounded-2xl mb-4 border border-[#2a2f45]">
                    <Search className="w-8 h-8 text-[#5d648b]" />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">Keine Updates gefunden</h3>
                <p className="text-[#8f97b6]">Versuche es mit einem anderen Suchbegriff oder einer anderen Kategorie.</p>
                <button 
                    onClick={() => {setActiveCategory('All Updates'); setSearchQuery('');}}
                    className="mt-6 text-[#4b46c8] font-bold hover:text-[#7de3ff] transition-colors"
                >
                    Alle Filter zurücksetzen
                </button>
            </div>
        )}

        {/* Explore Astra Section */}
        <div className="mt-32 rounded-[2.5rem] bg-gradient-to-br from-[#4b46c8]/20 to-transparent border border-[#4b46c8]/20 p-8 md:p-16 text-center">
            <h2 className="text-3xl md:text-5xl font-bold text-white mb-6">Bereit für deinen Server?</h2>
            <p className="text-[#b4bbd6] text-lg max-w-2xl mx-auto mb-10 leading-relaxed">
                Nutze alle vorgestellten Funktionen und viele weitere direkt auf deinem eigenen Discord-Server. Astra ist in wenigen Sekunden einsatzbereit.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
                <a href="/support" className="inline-flex items-center justify-center gap-2.5 rounded-xl border border-[#7770f5] bg-[#4b46c8] px-8 py-4 text-base font-bold text-white shadow-lg transition-all hover:bg-[#5f5ad6] hover:-translate-y-1">
                    Astra jetzt einladen
                    <ExternalLink className="w-5 h-5" />
                </a>
                <a href="/dashboard" className="inline-flex items-center justify-center gap-2.5 rounded-xl border border-[#2a2f47] bg-layout-topbar/70 px-8 py-4 text-base font-bold text-[#d7ddf2] transition-all hover:bg-layout-hover hover:-translate-y-1">
                    Zum Dashboard
                </a>
            </div>
        </div>

      </main>

      {/* Footer */}
      <footer className="mt-20 border-t border-layout-divider py-12 bg-[#090d1a]/50 backdrop-blur-md">
        <div className="max-w-[1400px] mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-8">
            <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-[#4b46c8] rounded-xl flex items-center justify-center">
                    <AstraLogo size={32} fill />
                </div>
                <div>
                    <p className="font-bold text-xl leading-none">Astra</p>
                    <p className="text-[#8f97b6] text-xs">Modern Discord Management</p>
                </div>
            </div>
            <div className="flex gap-8 text-sm font-medium text-[#8f97b6]">
                <a href="/" className="hover:text-white transition-colors">Startseite</a>
                <a href="/docs" className="hover:text-white transition-colors">Dokumentation</a>
                <a href="/support" className="hover:text-white transition-colors">Support</a>
                <a href="/status" className="hover:text-white transition-colors">System-Status</a>
            </div>
            <p className="text-[#5d648b] text-sm">© 2026 Astra. Made with ❤️ for Communities.</p>
        </div>
      </footer>
    </div>
  );
};
