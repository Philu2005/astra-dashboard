
import React from 'react';
import {
  ArrowUpRight,
  ChevronRight,
  Layers3,
} from 'lucide-react';
import type { ModuleMeta } from '@/modules/registry';

type Props = {
  module: ModuleMeta;
  onClick: () => void;
};

const ModuleCard: React.FC<Props> = ({ module, onClick }) => {
  const Icon = module.icon;
  const subpageCount = module.subpages?.length ?? 0;

  return (
      <button
          type="button"
          onClick={onClick}
          aria-label={`${module.name} konfigurieren`}
          className="
                group relative flex min-h-[150px] flex-col
                overflow-hidden rounded-[1.1rem]
                border border-[#2d3246]
                bg-[linear-gradient(180deg,#141728_0%,#121524_100%)]
                p-4 text-left shadow-astra
                transition-[transform,border-color,box-shadow,background-color]
                duration-300 ease-out
                hover:-translate-y-1
                hover:border-astra-purple/50
                hover:shadow-[0_16px_32px_-20px_rgba(75,70,200,0.42)]
                active:translate-y-0
                active:scale-[0.99]
                focus-visible:outline-none
                focus-visible:ring-2
                focus-visible:ring-[color:#4b46c8]
                focus-visible:ring-offset-2
                focus-visible:ring-offset-[#101323]
            "
      >
        {/* Subtle hover accent */}
        <div className="
                pointer-events-none absolute inset-x-4 top-0
                h-px bg-gradient-to-r from-transparent
                via-astra-purple/0 to-transparent
                transition-all duration-300
                group-hover:via-astra-cyan/50
            " />

        {/* Header */}
        <div className="flex w-full items-center gap-3">

          {/* Module icon */}
          <div className="
                    relative flex h-10 w-10 shrink-0
                    items-center justify-center
                    overflow-hidden rounded-xl
                    border border-[#353c56]
                    bg-[#1d2238]
                    text-astra-cyan
                    transition-all duration-300 ease-out
                    group-hover:border-astra-purple/40
                    group-hover:bg-astra-purple/15
                    group-hover:shadow-[0_0_18px_rgba(75,70,200,0.16)]
                ">
            <Icon className="
                        relative z-10 h-[19px] w-[19px]
                        transition-transform duration-300 ease-out
                        group-hover:scale-110
                    " />
          </div>

          {/* Name and category */}
          <div className="min-w-0 flex-1">
            <h3 className="
                        truncate text-[0.94rem]
                        font-semibold tracking-[-0.015em]
                        text-white
                        transition-colors duration-200
                        group-hover:text-astra-cyan
                    ">
              {module.name}
            </h3>

            <div className="
                        mt-1 flex items-center gap-1.5
                        text-[0.7rem] text-[#858ca9]
                    ">
                        <span className="
                            h-1.5 w-1.5 rounded-full
                            bg-[#7de3ff]/70
                            transition-shadow duration-300
                            group-hover:shadow-[0_0_7px_rgba(125,227,255,0.6)]
                        " />
              Astra-Modul
            </div>
          </div>

          {/* Arrow */}
          <div className="
                    flex h-8 w-8 shrink-0 items-center
                    justify-center rounded-lg
                    text-foreground/35
                    transition-all duration-300
                    group-hover:translate-x-0.5
                    group-hover:bg-astra-purple/15
                    group-hover:text-astra-cyan
                ">
            <ArrowUpRight className="h-4 w-4" />
          </div>
        </div>

        {/* Description */}
        <p className="
                mt-3 line-clamp-2
                text-[0.82rem] leading-[1.55]
                text-muted-foreground
                transition-colors duration-200
                group-hover:text-[#b2b9d1]
            ">
          {module.description}
        </p>

        {/* Footer */}
        <div className="
                mt-auto flex items-center justify-between
                border-t border-[#2d3246]/80
                pt-3
                transition-colors duration-300
                group-hover:border-[#454b67]
            ">
          <div className="flex min-w-0 items-center gap-1.5">
            <Layers3 className="
                        h-3.5 w-3.5 shrink-0
                        text-[#737b99]
                        transition-colors duration-200
                        group-hover:text-astra-cyan/80
                    " />

            <span className="
                        truncate text-[0.7rem]
                        text-[#858da9]
                    ">
                        {subpageCount > 0
                            ? `${subpageCount} Konfigurationsbereiche`
                            : 'Konfiguration'}
                    </span>
          </div>

          <span className="
                    inline-flex shrink-0 items-center gap-1
                    text-[0.7rem] font-medium
                    text-[#858da9]
                    transition-all duration-200
                    group-hover:gap-1.5
                    group-hover:text-astra-cyan
                ">
                    Öffnen
                    <ChevronRight className="
                        h-3.5 w-3.5
                        transition-transform duration-200
                        group-hover:translate-x-0.5
                    " />
                </span>
        </div>
      </button>
  );
};

export default ModuleCard;
