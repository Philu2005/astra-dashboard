import React, { useState, useMemo, useEffect } from 'react';
import { SharedNavbar } from '@/components/SharedNavbar';
import type { UpdateEntry } from '@/data/updates/types';
import { fetchAllUpdates } from '@/services/updates-api';
import { useAuth } from '@/contexts/AuthContext';
import { appConfig } from '@/lib/app-config';
import { 
  Search, 
  ArrowRight, 
  Sparkles
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { UpdatesSidebar } from '@/components/updates/UpdatesSidebar';
import { renderUpdateIllustration } from '@/components/updates/UpdateIllustrations';

// --- Components ---


const UpdateCard = ({ entry }: { entry: UpdateEntry }) => (
  <Link to={`/updates/${entry.id}`} className="group relative flex flex-col h-full bg-[#11182b]/50 border border-[#2a2f45] rounded-xl overflow-hidden transition-all duration-300 hover:border-[#4b46c8]/40 hover:bg-[#11182b]/80 hover:-translate-y-1 active:scale-[0.98]">
    <div className="h-32 sm:h-40 overflow-hidden relative">
      {renderUpdateIllustration(entry.illustration)}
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
  const [allUpdates, setAllUpdates] = useState<UpdateEntry[]>([]);
  const { user } = useAuth();
  const isAdmin = user?.id === appConfig.adminDiscordId;

  useEffect(() => {
    fetchAllUpdates().then(setAllUpdates).catch(console.error);
  }, []);
  
  const filteredUpdates = useMemo(() => {
    return allUpdates.filter((entry: UpdateEntry) => {
      // Filter out scheduled updates if not admin
      if (!isAdmin && entry.scheduledDate) {
        if (new Date(entry.scheduledDate) > new Date()) {
          return false;
        }
      }

      const matchesTag = !activeTag || entry.tags?.includes(activeTag);
      return matchesTag;
    });
  }, [activeTag, isAdmin, allUpdates]);

  const featured = useMemo(() => {
    // Falls ein Tag aktiv ist, zeigen wir kein Featured-Banner an (laut aktueller Logik)
    if (activeTag) return null;
    
    // Wir nehmen das ERSTE Update, das isFeatured: true hat
    return allUpdates.find((u: UpdateEntry) => u.isFeatured);
  }, [activeTag, allUpdates]);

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
                  <div className="h-32 sm:h-44 md:h-52 overflow-hidden relative">
                    {renderUpdateIllustration(featured.illustration, true)}
                  </div>
                  <div className="p-4 sm:p-6 md:p-8">
                    <div className="flex items-center gap-3 sm:gap-4 mb-2 sm:mb-3">
                      <span className="px-2.5 sm:px-3 py-1 rounded-full text-[9px] sm:text-[10px] font-bold bg-[#4b46c8] text-white uppercase tracking-widest">Featured</span>
                      <span className="text-[10px] sm:text-xs text-[#5e6684] font-medium">{featured.date}</span>
                    </div>
                    <h2 className="text-xl sm:text-2xl md:text-3xl font-black text-white mb-2 sm:mb-3 group-hover:text-[#7de3ff] transition-colors leading-tight">
                      {featured.title}
                    </h2>
                    <p className="text-[#7de3ff]/80 text-[13px] sm:text-base font-medium mb-2 sm:mb-3">
                      Die Verwaltung deines Discord-Servers. Neu gedacht.
                    </p>
                    <p className="text-[#9fa8c8] text-[12px] sm:text-sm md:text-base leading-relaxed mb-4 sm:mb-6 max-w-3xl line-clamp-2 sm:line-clamp-3">
                      {featured.description}
                    </p>
                    <div className="inline-flex items-center gap-2 text-[#7de3ff] font-bold text-[12px] sm:text-sm group-hover:gap-3 transition-all">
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
