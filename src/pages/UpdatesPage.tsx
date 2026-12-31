import React, { useState, useMemo, useEffect } from 'react';
import { SharedNavbar } from '@/components/SharedNavbar';
import type { UpdateEntry } from '@/data/updates/types';
import { fetchAllUpdates } from '@/services/updates-api';
import { useAuth } from '@/contexts/AuthContext';
import { appConfig } from '@/lib/app-config';
import { 
  Search, 
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { MiniLoader } from '@/components/ui/MiniLoader';
import { UpdatesSidebar } from '@/components/updates/UpdatesSidebar';
import { UpdateFeaturedCard, UpdateGridCard } from '@/components/updates/UpdateCards';

// --- Components ---


export const UpdatesPage = () => {
  const MIN_LOADING_MS = 650;
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const [allUpdates, setAllUpdates] = useState<UpdateEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const isAdmin = user?.id === appConfig.adminDiscordId;

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    (async () => {
      const startedAt = Date.now();
      try {
        const updates = await fetchAllUpdates();
        if (mounted) {
          setAllUpdates(updates);
        }
      } catch (error) {
        console.error(error);
      } finally {
        const elapsed = Date.now() - startedAt;
        const remaining = Math.max(0, MIN_LOADING_MS - elapsed);
        if (remaining > 0) {
          await new Promise(resolve => setTimeout(resolve, remaining));
        }
        if (mounted) {
          setLoading(false);
        }
      }
    })();

    return () => {
      mounted = false;
    };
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
            {loading ? (
              <div className="flex flex-col items-center justify-center py-20 bg-[#11182b]/30 rounded-2xl border border-white/[0.05]">
                <MiniLoader label="Updates werden geladen..." />
              </div>
            ) : (
              <>
                {/* Featured Post – Dashboard (compact) */}
                {!activeTag && featured && (
                  <div className="mb-6 sm:mb-10">
                    <UpdateFeaturedCard entry={featured} />
                  </div>
                )}

                {/* Newsfeed Grid */}
                {filteredUpdates.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-8">
                    {filteredUpdates
                      .filter((u: UpdateEntry) => activeTag || !u.isFeatured)
                      .map((update: UpdateEntry) => (
                        <UpdateGridCard key={update.id} entry={update} />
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
              </>
            )}
          </div>

          {/* Sidebar – right on desktop */}
          <UpdatesSidebar activeTag={activeTag} onTagClick={setActiveTag} />

        </div>
      </main>
    </div>
  );
};
