import React from 'react';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { UpdateEntry } from '@/data/updates/types';
import { renderUpdateIllustration } from '@/components/updates/UpdateIllustrations';

type CardEntry = Omit<Pick<UpdateEntry, 'id' | 'title' | 'description' | 'date' | 'illustration'>, 'category'> & {
  category: string;
};

interface UpdateGridCardProps {
  entry: CardEntry;
  interactive?: boolean;
}

interface UpdateFeaturedCardProps {
  entry: CardEntry;
  interactive?: boolean;
}

export const UpdateGridCard = ({ entry, interactive = true }: UpdateGridCardProps) => {
  const className = 'group relative flex flex-col h-full bg-[#11182b]/50 border border-[#2a2f45] rounded-xl overflow-hidden transition-all duration-300 hover:border-[#4b46c8]/40 hover:bg-[#11182b]/80 hover:-translate-y-1 active:scale-[0.98]';

  const content = (
    <>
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
    </>
  );

  if (!interactive) {
    return <div className={className}>{content}</div>;
  }

  return (
    <Link to={`/updates/${entry.id}`} className={className}>
      {content}
    </Link>
  );
};

export const UpdateFeaturedCard = ({ entry, interactive = true }: UpdateFeaturedCardProps) => {
  const className = 'group relative block bg-[#11182b]/60 border border-[#2a2f45] rounded-xl sm:rounded-2xl overflow-hidden transition-all duration-500 hover:border-[#4b46c8]/50 active:scale-[0.99] shadow-2xl shadow-[#4b46c8]/5';

  const content = (
    <>
      <div className="h-32 sm:h-44 md:h-52 overflow-hidden relative">
        {renderUpdateIllustration(entry.illustration, true)}
      </div>
      <div className="p-4 sm:p-6 md:p-8">
        <div className="flex items-center gap-3 sm:gap-4 mb-2 sm:mb-3">
          <span className="px-2.5 sm:px-3 py-1 rounded-full text-[9px] sm:text-[10px] font-bold bg-[#4b46c8] text-white uppercase tracking-widest">Featured</span>
          <span className="text-[10px] sm:text-xs text-[#5e6684] font-medium">{entry.date}</span>
        </div>
        <h2 className="text-xl sm:text-2xl md:text-3xl font-black text-white mb-2 sm:mb-3 group-hover:text-[#7de3ff] transition-colors leading-tight">
          {entry.title}
        </h2>
        <p className="text-[#7de3ff]/80 text-[13px] sm:text-base font-medium mb-2 sm:mb-3">
          Die Verwaltung deines Discord-Servers. Neu gedacht.
        </p>
        <p className="text-[#9fa8c8] text-[12px] sm:text-sm md:text-base leading-relaxed mb-4 sm:mb-6 max-w-3xl line-clamp-2 sm:line-clamp-3">
          {entry.description}
        </p>
        <div className="inline-flex items-center gap-2 text-[#7de3ff] font-bold text-[12px] sm:text-sm group-hover:gap-3 transition-all">
          Mehr erfahren
          <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 transition-transform group-hover:translate-x-1" />
        </div>
      </div>
    </>
  );

  if (!interactive) {
    return <div className={className}>{content}</div>;
  }

  return (
    <Link to={`/updates/${entry.id}`} className={className}>
      {content}
    </Link>
  );
};
