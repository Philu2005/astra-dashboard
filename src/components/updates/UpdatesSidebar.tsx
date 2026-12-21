import React, { useMemo, useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import type { UpdateEntry } from '@/data/updates/types';
import { fetchAllUpdates } from '@/services/updates-api';

interface UpdatesSidebarProps {
  activeTag?: string | null;
  onTagClick?: (tag: string | null) => void;
}

export const UpdatesSidebar: React.FC<UpdatesSidebarProps> = ({ activeTag, onTagClick }) => {
  const navigate = useNavigate();
  const [allUpdates, setAllUpdates] = useState<UpdateEntry[]>([]);

  useEffect(() => {
    fetchAllUpdates().then(setAllUpdates).catch(console.error);
  }, []);

  const latestUpdates = useMemo(() => [...allUpdates].slice(0, 5), [allUpdates]);

  const allTags = useMemo(() => {
    const tags: Record<string, number> = {};
    allUpdates.forEach((u: UpdateEntry) => {
      u.tags?.forEach((tag: string) => {
        tags[tag] = (tags[tag] || 0) + 1;
      });
    });
    return Object.entries(tags).sort((a, b) => b[1] - a[1]);
  }, [allUpdates]);

  const handleTagClick = (tag: string) => {
    if (onTagClick) {
      onTagClick(activeTag === tag ? null : tag);
    } else {
      // On detail pages, navigate to overview with tag
      navigate(`/updates?tag=${encodeURIComponent(tag)}`);
    }
  };

  return (
    <aside className="space-y-4 sm:space-y-6 lg:sticky lg:top-[88px] lg:self-start">
      {/* Neueste Beiträge */}
      <section className="bg-[#11182b]/50 border border-[#2a2f45] rounded-xl p-4 sm:p-6">
        <h3 className="text-[11px] sm:text-xs font-bold text-white mb-4 sm:mb-6 uppercase tracking-widest flex items-center gap-2">
          <div className="w-1 h-3.5 sm:h-4 bg-[#4b46c8] rounded-full" />
          Neueste Beiträge
        </h3>
        <div className="space-y-3.5 sm:space-y-5">
          {latestUpdates.map((update: UpdateEntry) => (
            <Link
              key={update.id}
              to={`/updates/${update.id}`}
              className="group block active:opacity-70"
            >
              <span className="block text-[10px] sm:text-[11px] text-[#5e6684] mb-0.5 sm:mb-1">{update.date}</span>
              <h4 className="text-[13px] sm:text-sm font-bold text-[#d7ddf2] group-hover:text-[#7de3ff] transition-colors line-clamp-2 leading-snug">
                {update.title}
              </h4>
            </Link>
          ))}
        </div>
      </section>

      {/* Tags */}
      <section className="bg-[#11182b]/50 border border-[#2a2f45] rounded-xl p-4 sm:p-6">
        <h3 className="text-[11px] sm:text-xs font-bold text-white mb-4 sm:mb-6 uppercase tracking-widest flex items-center gap-2">
          <div className="w-1 h-3.5 sm:h-4 bg-[#7de3ff] rounded-full" />
          Tags
        </h3>
        <div className="flex flex-wrap gap-1.5 sm:gap-2">
          {allTags.map(([tag, count]: [string, number]) => (
            <button
              key={tag}
              onClick={() => handleTagClick(tag)}
              className={`inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full text-[11px] sm:text-[12px] font-bold border transition-all active:scale-95 ${
                activeTag === tag
                  ? 'bg-[#4b46c8]/20 border-[#4b46c8] text-[#7de3ff]'
                  : 'bg-[#11182b]/50 border-[#2a2f45] text-[#8f97b6] hover:border-[#4b46c8]/40 hover:text-[#7de3ff]'
              }`}
            >
              {tag}
              <span className="opacity-50 text-[10px]">{count}</span>
            </button>
          ))}
        </div>
      </section>
    </aside>
  );
};
