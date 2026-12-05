import React from 'react';

export interface MiniLoaderProps {
  label?: string;
  className?: string;
}

/**
 * MiniLoader – kompakte, hochwertige Loader‑Animation für Dashboard‑Screens.
 * - Nutzbar in Cards/Abschnitten
 * - Sanfte Orbit‑Bewegung + dezenter Glow
 * - Optionales Label darunter
 */
export const MiniLoader: React.FC<MiniLoaderProps> = ({ label, className }) => {
  return (
    <div className={`flex flex-col items-center justify-center ${className ?? ''}`}>
      <div className="relative h-12 w-12">
        <div className="absolute inset-0 rounded-full bg-[conic-gradient(from_0deg,rgba(125,227,255,0.25),rgba(75,70,200,0.25),rgba(125,227,255,0.25))] blur-[10px] opacity-40" />
        {/* core */}
        <div className="absolute left-1/2 top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#bfc6ff] shadow-[0_0_16px_rgba(191,198,255,0.9)] animate-ml-pulse" />
        {/* orbit */}
        <div className="absolute left-1/2 top-1/2 h-10 w-10 -translate-x-1/2 -translate-y-1/2 animate-ml-orbit">
          <div className="absolute -top-0.5 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-[#7de3ff] shadow-[0_0_10px_rgba(125,227,255,0.9)]" />
        </div>
        {/* second orbit (reverse, subtle) */}
        <div className="absolute left-1/2 top-1/2 h-12 w-12 -translate-x-1/2 -translate-y-1/2 animate-ml-orbit-rev">
          <div className="absolute -top-0.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-[#a78bfa] shadow-[0_0_8px_rgba(167,139,250,0.9)]" />
        </div>
      </div>
      {label && (
        <p className="mt-3 text-[0.95rem] font-medium text-[#9ca2be]">{label}</p>
      )}

      <style>{`
        @keyframes ml-pulse { 0%,100%{ transform: translate(-50%,-50%) scale(1); opacity: 0.95 } 50%{ transform: translate(-50%,-50%) scale(0.94); opacity: 0.75 } }
        .animate-ml-pulse { animation: ml-pulse 1.3s ease-in-out infinite; }
        @keyframes ml-orbit { from { transform: translate(-50%,-50%) rotate(0deg); } to { transform: translate(-50%,-50%) rotate(360deg); } }
        .animate-ml-orbit { animation: ml-orbit 1.9s linear infinite; }
        @keyframes ml-orbit-rev { from { transform: translate(-50%,-50%) rotate(360deg); } to { transform: translate(-50%,-50%) rotate(0deg); } }
        .animate-ml-orbit-rev { animation: ml-orbit-rev 3s linear infinite; }
      `}</style>
    </div>
  );
};

export default MiniLoader;
