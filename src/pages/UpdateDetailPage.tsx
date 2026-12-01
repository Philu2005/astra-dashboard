import React, { useMemo } from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import { SharedNavbar } from '@/components/SharedNavbar';
import { updatesContent } from '@/lib/updates-content';
import { cn } from '@/lib/utils';
import { 
  ArrowLeft, 
  ChevronRight, 
  Sparkles, 
  Shield, 
  Ticket, 
  Trophy, 
  Coins, 
  Database, 
  Zap, 
  LayoutDashboard, 
  CheckCircle2
} from 'lucide-react';
import { UpdateCategory } from '@/types/updates';

const IllustrationContainer = ({ children, color = 'purple' }: { children: React.ReactNode; color?: 'purple' | 'cyan' }) => (
  <div className={cn(
    "relative w-full h-[200px] md:h-[250px] flex items-center justify-center overflow-hidden rounded-2xl bg-[#0f1220] border border-[#2a2f45]/50",
    color === 'purple' ? "shadow-[inset_0_0_60px_rgba(75,70,200,0.15)]" : "shadow-[inset_0_0_60px_rgba(125,227,255,0.1)]"
  )}>
    <div className={cn(
      "absolute inset-0 opacity-20",
      color === 'purple' 
        ? "bg-[radial-gradient(circle_at_50%_50%,rgba(75,70,200,0.4)_0%,transparent_70%)]" 
        : "bg-[radial-gradient(circle_at_50%_50%,rgba(125,227,255,0.3)_0%,transparent_70%)]"
    )} />
    <div className="relative z-10 scale-100 md:scale-125">
        {children}
    </div>
  </div>
);

const ModerationIllustration = () => (
  <div className="relative">
    <div className="absolute -inset-8 bg-[#4b46c8]/30 blur-2xl rounded-full" />
    <Shield className="w-20 h-20 text-[#4b46c8] relative z-10" />
  </div>
);

const TicketsIllustration = () => (
  <div className="relative flex gap-3">
    <div className="w-16 h-24 bg-[#1a1f35] border border-[#2a2f45] rounded-xl shadow-xl flex flex-col p-3 gap-3 transform -rotate-12">
      <div className="w-full h-2.5 bg-[#4b46c8]/40 rounded-full" />
      <div className="w-2/3 h-2.5 bg-[#2a2f45] rounded-full" />
    </div>
    <div className="w-16 h-24 bg-[#1e2540] border border-[#3e4370] rounded-xl shadow-2xl flex flex-col p-3 gap-3 z-10 scale-110">
      <div className="w-full h-2.5 bg-[#7de3ff]/40 rounded-full" />
      <div className="mt-auto w-full h-8 bg-[#7de3ff]/20 rounded-lg flex items-center justify-center">
          <Ticket className="w-4 h-4 text-[#7de3ff]" />
      </div>
    </div>
  </div>
);

const LevelsIllustration = () => (
  <div className="relative w-32 h-32 flex items-center justify-center">
    <svg viewBox="0 0 100 100" className="w-full h-full transform -rotate-90">
      <circle cx="50" cy="50" r="42" fill="none" stroke="#1a1f35" strokeWidth="8" />
      <circle cx="50" cy="50" r="42" fill="none" stroke="url(#astra-grad-detail-comp)" strokeWidth="8" strokeDasharray="210 264" strokeLinecap="round" />
      <defs>
        <linearGradient id="astra-grad-detail-comp" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#4b46c8" />
          <stop offset="100%" stopColor="#7de3ff" />
        </linearGradient>
      </defs>
    </svg>
    <div className="absolute inset-0 flex flex-col items-center justify-center transform rotate-90">
      <Trophy className="w-10 h-10 text-white mb-1" />
      <span className="text-[11px] font-bold text-[#7de3ff]">LEVEL 42</span>
    </div>
  </div>
);

const EconomyIllustration = () => (
  <div className="relative">
    {[0, 1, 2].map((i) => (
      <div 
        key={i}
        className="absolute bg-[#1a1f35] border border-[#7de3ff]/30 rounded-full w-16 h-16 flex items-center justify-center shadow-xl"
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
);

const BackupsIllustration = () => (
  <div className="relative">
    <Database className="w-20 h-20 text-[#4b46c8]" />
    <div className="absolute inset-0 flex items-center justify-center">
      <div className="w-12 h-1.5 bg-[#7de3ff]/60 rounded-full animate-pulse" />
    </div>
  </div>
);

const AutomationIllustration = () => (
  <div className="relative">
    <Zap className="w-20 h-20 text-[#7de3ff]" />
  </div>
);

const DashboardIllustration = () => (
  <div className="relative w-28 h-20 bg-[#1a1f35] border border-[#2a2f45] rounded-xl shadow-2xl p-2 overflow-hidden">
    <div className="flex gap-1 mb-2">
      <div className="w-1.5 h-1.5 bg-red-500 rounded-full" />
      <div className="w-1.5 h-1.5 bg-amber-500 rounded-full" />
      <div className="w-1.5 h-1.5 bg-green-500 rounded-full" />
    </div>
    <div className="grid grid-cols-2 gap-2">
      <div className="h-8 col-span-2 bg-[#2a2f45] rounded flex items-center justify-center">
        <LayoutDashboard className="w-4 h-4 text-[#7de3ff]" />
      </div>
    </div>
  </div>
);

const getIllustration = (type?: string) => {
  switch (type) {
    case 'moderation': return <IllustrationContainer><ModerationIllustration /></IllustrationContainer>;
    case 'tickets': return <IllustrationContainer color="cyan"><TicketsIllustration /></IllustrationContainer>;
    case 'levels': return <IllustrationContainer><LevelsIllustration /></IllustrationContainer>;
    case 'economy': return <IllustrationContainer color="cyan"><EconomyIllustration /></IllustrationContainer>;
    case 'backups': return <IllustrationContainer><BackupsIllustration /></IllustrationContainer>;
    case 'automation': return <IllustrationContainer color="cyan"><AutomationIllustration /></IllustrationContainer>;
    case 'dashboard': return <IllustrationContainer><DashboardIllustration /></IllustrationContainer>;
    default: return (
      <IllustrationContainer>
        <Sparkles className="w-20 h-20 text-[#4b46c8]/40" />
      </IllustrationContainer>
    );
  }
};

const CategoryBadge = ({ category }: { category: UpdateCategory }) => {
  return (
    <span className="px-3 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase border bg-[#4b46c8]/10 text-[#7de3ff] border-[#4b46c8]/20 inline-flex items-center gap-1.5">
      <Sparkles className="w-2.5 h-2.5" />
      {category}
    </span>
  );
};

export const UpdateDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const entry = useMemo(() => updatesContent.find(u => u.id === id), [id]);

  if (!entry) {
    return <Navigate to="/updates" replace />;
  }

  const recommendations = useMemo(() => 
    updatesContent.filter(u => u.id !== entry.id).sort(() => 0.5 - Math.random()).slice(0, 2),
    [entry.id]
  );

  return (
    <div className="min-h-screen bg-[#070912] text-white">
      <SharedNavbar activeRoute="/updates" />

      {/* Background Glows */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute top-[10%] left-[-10%] w-[50%] h-[50%] bg-[#4b46c8]/5 blur-[120px] rounded-full" />
        <div className="absolute bottom-[20%] right-[-10%] w-[40%] h-[40%] bg-[#7de3ff]/5 blur-[100px] rounded-full" />
      </div>

      <main className="relative z-10 max-w-[800px] mx-auto px-4 py-12 sm:px-6 lg:px-8">
        
        {/* Back Link */}
        <Link 
            to="/updates" 
            className="inline-flex items-center gap-2 text-[#8f97b6] hover:text-white text-sm transition-colors mb-10 group"
        >
            <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-1" />
            Zurück zur Übersicht
        </Link>

        {/* Hero Section */}
        <div className="mb-12">
            {getIllustration(entry.illustration)}
            
            <div className="mt-8">
                <CategoryBadge category={entry.category} />
                <h1 className="text-3xl md:text-5xl font-bold text-white mt-4 mb-6 tracking-tight leading-tight">
                    {entry.detailHeadline}
                </h1>
                <p className="text-lg text-[#b4bbd6] leading-relaxed">
                    {entry.detailIntro}
                </p>
            </div>
        </div>

        {/* Content Sections */}
        <div className="space-y-10 mb-16">
            {entry.sections.map((section, idx) => (
                <section key={idx} className="prose prose-invert max-w-none">
                    <h2 className="text-xl md:text-2xl font-bold text-white mb-4 flex items-center gap-3">
                        <span className="flex items-center justify-center w-6 h-6 rounded bg-[#4b46c8]/20 text-[#7de3ff] text-xs">
                            {idx + 1}
                        </span>
                        {section.title}
                    </h2>
                    <p className="text-base text-[#9fa8c8] leading-relaxed">
                        {section.content}
                    </p>
                </section>
            ))}
        </div>

        {/* Highlights */}
        <div className="mb-16 p-8 bg-[#11182b]/30 border border-[#2a2f45] rounded-2xl">
            <h3 className="text-xs font-bold text-white mb-6 uppercase tracking-widest flex items-center gap-2">
                <div className="w-6 h-0.5 bg-[#4b46c8] rounded-full" />
                Key Features
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {entry.highlights.map((highlight, idx) => (
                    <div key={idx} className="flex items-center gap-3 text-sm text-[#d7ddf2]">
                        <CheckCircle2 className="w-4 h-4 text-[#7de3ff] flex-shrink-0" />
                        <span>{highlight}</span>
                    </div>
                ))}
            </div>
        </div>

        {/* Closing Sentence */}
        <div className="text-center mb-24 italic text-lg text-[#7de3ff]/80 font-medium">
            „{entry.closingSentence}“
        </div>

        {/* Recommendations */}
        <div className="border-t border-[#2a2f45] pt-16">
            <h3 className="text-lg font-bold text-white mb-8">Mehr entdecken</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {recommendations.map(rec => (
                    <Link 
                        key={rec.id} 
                        to={`/updates/${rec.id}`}
                        className="group bg-[#11182b]/50 border border-[#2a2f45] rounded-xl p-5 transition-all hover:border-[#4b46c8]/40"
                    >
                        <span className="text-[9px] font-bold text-[#4b46c8] uppercase tracking-widest block mb-2">
                            {rec.category}
                        </span>
                        <h4 className="text-base font-bold text-white mb-2 group-hover:text-[#7de3ff] transition-colors">
                            {rec.title}
                        </h4>
                        <ChevronRight className="w-3 h-3 text-[#4b46c8] group-hover:translate-x-1 transition-transform" />
                    </Link>
                ))}
            </div>
        </div>
      </main>
    </div>
  );
};
