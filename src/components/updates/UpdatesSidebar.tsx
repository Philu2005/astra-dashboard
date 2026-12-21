import React, { useMemo, useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import type { UpdateEntry } from '@/data/updates/types';
import { fetchAllUpdates } from '@/services/updates-api';

const germanMonthMap: Record<string, number> = {
  jan: 0,
  januar: 0,
  feb: 1,
  februar: 1,
  mär: 2,
  maerz: 2,
  mar: 2,
  märz: 2,
  apr: 3,
  april: 3,
  mai: 4,
  jun: 5,
  juni: 5,
  jul: 6,
  juli: 6,
  aug: 7,
  august: 7,
  sep: 8,
  sept: 8,
  september: 8,
  okt: 9,
  oktober: 9,
  nov: 10,
  november: 10,
  dez: 11,
  dezember: 11,
};

const parseEntryTimestamp = (entry: UpdateEntry): number => {
  if (entry.scheduledDate) {
    const scheduled = Date.parse(entry.scheduledDate);
    if (!Number.isNaN(scheduled)) return scheduled;
  }

  const raw = entry.date?.trim();
  if (!raw) return 0;

  const normalized = raw
    .toLowerCase()
    .replace(/\./g, ' ')
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .replace(/\s+/g, ' ')
    .trim();

  const parts = normalized.split(' ');
  if (parts.length >= 3) {
    const day = Number.parseInt(parts[0], 10);
    const month = germanMonthMap[parts[1]];
    const year = Number.parseInt(parts[2], 10);

    if (!Number.isNaN(day) && month !== undefined && !Number.isNaN(year)) {
      return new Date(year, month, day).getTime();
    }
  }

  const fallback = Date.parse(raw);
  return Number.isNaN(fallback) ? 0 : fallback;
};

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

  const latestUpdates = useMemo(() => {
    return [...allUpdates]
      .sort((a, b) => parseEntryTimestamp(b) - parseEntryTimestamp(a))
      .slice(0, 5);
  }, [allUpdates]);

  const allTags = useMemo(() => {
    const tags = new Map<string, { label: string; count: number }>();
    allUpdates.forEach((u: UpdateEntry) => {
      u.tags?.forEach((tag: string) => {
        const trimmedTag = tag.trim();
        if (!trimmedTag) return;

        const key = trimmedTag.toLowerCase();
        const existing = tags.get(key);
        if (existing) {
          existing.count += 1;
          return;
        }

        tags.set(key, { label: trimmedTag, count: 1 });
      });
    });

    return [...tags.values()].sort((a, b) => {
      if (b.count !== a.count) return b.count - a.count;
      return a.label.localeCompare(b.label, 'de');
    });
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
          {allTags.map(({ label, count }) => (
            <button
              key={label}
              onClick={() => handleTagClick(label)}
              className={`inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full text-[11px] sm:text-[12px] font-bold border transition-all active:scale-95 ${
                activeTag === label
                  ? 'bg-[#4b46c8]/20 border-[#4b46c8] text-[#7de3ff]'
                  : 'bg-[#11182b]/50 border-[#2a2f45] text-[#8f97b6] hover:border-[#4b46c8]/40 hover:text-[#7de3ff]'
              }`}
            >
              {label}
              <span className="opacity-50 text-[10px]">{count}</span>
            </button>
          ))}
        </div>
      </section>
    </aside>
  );
};
