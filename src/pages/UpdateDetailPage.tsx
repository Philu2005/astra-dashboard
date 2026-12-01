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
  Bell, 
  Zap, 
  LayoutDashboard, 
  CheckCircle2,
  ExternalLink
} from 'lucide-react';
import { AstraLogo } from '@/components/AstraLogo';
import { UpdateCategory } from '@/types/updates';

const IllustrationContainer = ({ children, color = 'purple' }: { children: React.ReactNode; color?: 'purple' | 'cyan' }) => (
  <div className={cn(
    "relative w-full h-[300px] md:h-[400px] flex items-center justify-center overflow-hidden rounded-3xl bg-[#0f1220] border border-[#2a2f45]/50 shadow-2xl",
    color === 'purple' ? "shadow-[inset_0_0_100px_rgba(75,70,200,0.2)]" : "shadow-[inset_0_0_100px_rgba(125,227,255,0.15)]"
  )}>
    <div className={cn(
      "absolute inset-0 opacity-30",
      color === 'purple' 
        ? "bg-[radial-gradient(circle_at_50%_50%,rgba(75,70,200,0.5)_0%,transparent_70%)]" 
        : "bg-[radial-gradient(circle_at_50%_50%,rgba(125,227,255,0.4)_0%,transparent_70%)]"
    )} />
    <div className="relative z-10 scale-125 md:scale-[1.8]">
        {children}
    </div>
  </div>
);

const ModerationIllustration = () => (
  <div className="relative">
    <div className="absolute -inset-8 bg-[#4b46c8]/30 blur-2xl rounded-full" />
    <Shield className="w-24 h-24 text-[#4b46c8] relative z-10" />
    <div className="absolute top-0 right-0 w-8 h-8 bg-[#7de3ff] rounded-full flex items-center justify-center shadow-lg transform translate-x-1/2 -translate-y-1/2">
      <div className="w-3 h-3 bg-[#070912] rounded-full" />
    </div>
  </div>
);

const TicketsIllustration = () => (
  <div className="relative flex gap-3">
    <div className="w-20 h-28 bg-[#1a1f35] border border-[#2a2f45] rounded-xl shadow-xl flex flex-col p-3 gap-3 transform -rotate-12">
      <div className="w-full h-3 bg-[#4b46c8]/40 rounded-full" />
      <div className="w-2/3 h-3 bg-[#2a2f45] rounded-full" />
      <div className="mt-auto w-full h-8 bg-[#4b46c8]/20 rounded-lg" />
    </div>
    <div className="w-20 h-28 bg-[#1e2540] border border-[#3e4370] rounded-xl shadow-2xl flex flex-col p-3 gap-3 z-10 scale-110">
      <div className="w-full h-3 bg-[#7de3ff]/40 rounded-full" />
      <div className="w-3/4 h-3 bg-[#3e4370] rounded-full" />
      <div className="mt-auto w-full h-8 bg-[#7de3ff]/20 rounded-lg flex items-center justify-center">
          <Ticket className="w-5 h-5 text-[#7de3ff]" />
      </div>
    </div>
  </div>
);

const LevelsIllustration = () => (
  <div className="relative w-40 h-40 flex items-center justify-center">
    <svg viewBox="0 0 100 100" className="w-full h-full transform -rotate-90">
      <circle cx="50" cy="50" r="42" fill="none" stroke="#1a1f35" strokeWidth="8" />
      <circle cx="50" cy="50" r="42" fill="none" stroke="url(#astra-grad-detail)" strokeWidth="8" strokeDasharray="210 264" strokeLinecap="round" />
      <defs>
        <linearGradient id="astra-grad-detail" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#4b46c8" />
          <stop offset="100%" stopColor="#7de3ff" />
        </linearGradient>
      </defs>
    </svg>
    <div className="absolute inset-0 flex flex-col items-center justify-center transform rotate-90">
      <Trophy className="w-12 h-12 text-white mb-1" />
      <span className="text-sm font-bold text-[#7de3ff]">LEVEL 42</span>
    </div>
  </div>
);

const EconomyIllustration = () => (
  <div className="relative">
    {[0, 1, 2].map((i) => (
      <div 
        key={i}
        className="absolute bg-[#1a1f35] border border-[#7de3ff]/30 rounded-full w-20 h-20 flex items-center justify-center shadow-xl"
        style={{ 
          left: `${i * 25 - 25}px`, 
          top: `${i * 12 - 12}px`,
          zIndex: 10 - i,
          transform: `scale(${1 - i * 0.1})`
        }}
      >
        <Coins className={cn("w-10 h-10", i === 0 ? "text-[#7de3ff]" : "text-[#7de3ff]/40")} />
      </div>
    ))}
  </div>
);

const BackupsIllustration = () => (
  <div className="relative">
    <Database className="w-24 h-24 text-[#4b46c8]" />
    <div className="absolute inset-0 flex items-center justify-center">
      <div className="w-14 h-1.5 bg-[#7de3ff]/60 rounded-full animate-pulse" />
    </div>
    <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 w-28 h-10 bg-[#4b46c8]/20 blur-2xl rounded-full" />
  </div>
);

const AutomationIllustration = () => (
  <div className="relative">
    <div className="absolute -inset-10 bg-[#7de3ff]/10 blur-3xl rounded-full" />
    <Zap className="w-24 h-24 text-[#7de3ff]" />
    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 border-2 border-dashed border-[#4b46c8]/30 rounded-full animate-[spin_10s_linear_infinite]" />
  </div>
);

const DashboardIllustration = () => (
  <div className="relative w-32 h-24 bg-[#1a1f35] border border-[#2a2f45] rounded-xl shadow-2xl p-2 overflow-hidden">
    <div className="flex gap-1 mb-2">
      <div className="w-2 h-2 bg-red-500 rounded-full" />
      <div className="w-2 h-2 bg-amber-500 rounded-full" />
      <div className="w-2 h-2 bg-green-500 rounded-full" />
    </div>
    <div className="grid grid-cols-2 gap-2">
      <div className="h-4 bg-[#4b46c8]/40 rounded" />
      <div className="h-4 bg-[#7de3ff]/20 rounded" />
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
        <Sparkles className="w-24 h-24 text-[#4b46c8]/40" />
      </IllustrationContainer>
    );
  }
};

const CategoryBadge = ({ category }: { category: UpdateCategory }) => {
  const styles: Partial<Record<UpdateCategory, string>> = {
    'Moderation': 'bg-red-500/10 text-red-400 border-red-500/20',
    'Ticketsystem': 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
    'Community': 'bg-green-500/10 text-green-400 border-green-500/20',
    'Economy': 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    'Backups': 'bg-purple-500/10 text-purple-400 border-purple-500/20',
    'Automation': 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    'Dashboard': 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
  };

  return (
    <span className={cn("px-4 py-1.5 rounded-full text-[0.8rem] font-bold tracking-wider uppercase border inline-flex items-center gap-2", styles[category] || 'bg-[#4b46c8]/10 text-[#7de3ff] border-[#4b46c8]/20')}>
      <Sparkles className="w-3 h-3" />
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

      <main className="relative z-10 max-w-[1000px] mx-auto px-4 py-12 sm:px-6 lg:px-8">
        
        {/* Back Link */}
        <Link 
            to="/updates" 
            className="inline-flex items-center gap-2 text-[#8f97b6] hover:text-white transition-colors mb-12 group"
        >
            <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
            Zurück zu allen Updates
        </Link>

        {/* Hero Section */}
        <div className="mb-16">
            {getIllustration(entry.illustration)}
            
            <div className="mt-12">
                <CategoryBadge category={entry.category} />
                <h1 className="text-4xl md:text-6xl font-extrabold text-white mt-6 mb-8 tracking-tight leading-tight">
                    {entry.detailHeadline}
                </h1>
                <p className="text-xl md:text-2xl text-[#b4bbd6] leading-relaxed font-medium">
                    {entry.detailIntro}
                </p>
            </div>
        </div>

        {/* Content Sections */}
        <div className="grid grid-cols-1 gap-12 mb-20">
            {entry.sections.map((section, idx) => (
                <section key={idx} className="bg-[#11182b]/30 border border-[#2a2f45]/50 rounded-[2rem] p-8 md:p-12 transition-all hover:border-[#4b46c8]/30">
                    <h2 className="text-2xl md:text-3xl font-bold text-white mb-6 flex items-center gap-4">
                        <span className="flex items-center justify-center w-8 h-8 rounded-full bg-[#4b46c8]/20 text-[#7de3ff] text-sm">
                            {idx + 1}
                        </span>
                        {section.title}
                    </h2>
                    <p className="text-lg text-[#9fa8c8] leading-relaxed">
                        {section.content}
                    </p>
                </section>
            ))}
        </div>

        {/* Highlights */}
        <div className="mb-20">
            <h3 className="text-xl font-bold text-white mb-8 uppercase tracking-widest flex items-center gap-3">
                <div className="w-8 h-1 bg-[#4b46c8] rounded-full" />
                Highlights
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {entry.highlights.map((highlight, idx) => (
                    <div key={idx} className="flex items-center gap-4 p-5 bg-[#11182b]/50 border border-[#2a2f45] rounded-2xl group hover:border-[#4b46c8]/50 transition-all">
                        <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-[#4b46c8]/10 flex items-center justify-center text-[#7de3ff] group-hover:scale-110 transition-transform">
                            <CheckCircle2 className="w-5 h-5" />
                        </div>
                        <span className="text-lg font-semibold text-[#d7ddf2] group-hover:text-white transition-colors">
                            {highlight}
                        </span>
                    </div>
                ))}
            </div>
        </div>

        {/* Closing Sentence */}
        <div className="relative mb-32 p-1 bg-gradient-to-r from-[#4b46c8] to-[#7de3ff] rounded-3xl overflow-hidden shadow-2xl">
            <div className="bg-[#0f1220] rounded-[calc(1.5rem-1px)] p-10 md:p-14 text-center">
                <p className="text-2xl md:text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-white to-[#b4bbd6]">
                    „{entry.closingSentence}“
                </p>
            </div>
            <div className="absolute -top-10 -right-10 w-40 h-40 bg-[#7de3ff]/20 blur-3xl rounded-full" />
            <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-[#4b46c8]/20 blur-3xl rounded-full" />
        </div>

        {/* Recommendations */}
        <div className="border-t border-[#2a2f45] pt-20">
            <h3 className="text-2xl font-bold text-white mb-10">Weitere Astra-Beiträge</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {recommendations.map(rec => (
                    <Link 
                        key={rec.id} 
                        to={`/updates/${rec.id}`}
                        className="group bg-[#11182b]/50 border border-[#2a2f45] rounded-2xl p-6 transition-all hover:border-[#4b46c8]/50 hover:shadow-xl"
                    >
                        <div className="flex items-center justify-between mb-4">
                            <span className="text-[0.7rem] font-bold text-[#7de3ff] uppercase tracking-widest">
                                {rec.category}
                            </span>
                            <ChevronRight className="w-4 h-4 text-[#4b46c8] group-hover:translate-x-1 transition-transform" />
                        </div>
                        <h4 className="text-xl font-bold text-white mb-3 group-hover:text-[#7de3ff] transition-colors">
                            {rec.title}
                        </h4>
                        <p className="text-sm text-[#8f97b6] line-clamp-2">
                            {rec.description}
                        </p>
                    </Link>
                ))}
            </div>
        </div>

        {/* CTA */}
        <div className="mt-32 text-center">
            <div className="inline-block p-1 rounded-2xl bg-gradient-to-br from-[#4b46c8]/20 to-transparent mb-8">
                <div className="bg-[#11182b] rounded-xl p-8 md:p-12 border border-[#4b46c8]/20">
                    <h2 className="text-3xl font-bold text-white mb-6">Bereit für deinen Server?</h2>
                    <p className="text-[#8f97b6] mb-10 max-w-md mx-auto">
                        Nutze alle vorgestellten Funktionen und viele weitere direkt auf deinem eigenen Discord-Server.
                    </p>
                    <div className="flex flex-wrap justify-center gap-4">
                        <a href="/support" className="inline-flex items-center justify-center gap-2.5 rounded-xl bg-[#4b46c8] px-8 py-4 text-base font-bold text-white shadow-lg transition-all hover:bg-[#5f5ad6] hover:-translate-y-1">
                            Astra jetzt einladen
                            <ExternalLink className="w-5 h-5" />
                        </a>
                    </div>
                </div>
            </div>
        </div>

      </main>

      {/* Footer */}
      <footer className="mt-20 border-t border-layout-divider py-12 bg-[#090d1a]/50 backdrop-blur-md">
        <div className="max-w-[1000px] mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-8">
            <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-[#4b46c8] rounded-xl flex items-center justify-center">
                    <AstraLogo size={32} fill />
                </div>
                <div>
                    <p className="font-bold text-xl leading-none">Astra</p>
                    <p className="text-[#8f97b6] text-xs">Modern Discord Management</p>
                </div>
            </div>
            <p className="text-[#5d648b] text-sm">© 2026 Astra. Made with ❤️ for Communities.</p>
        </div>
      </footer>
    </div>
  );
};
