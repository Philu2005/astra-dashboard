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
  CheckCircle2,
  Calendar,
  Clock,
  User
} from 'lucide-react';
import { UpdateCategory } from '@/types/updates';

const IllustrationContainer = ({ children, color = 'purple' }: { children: React.ReactNode; color?: 'purple' | 'cyan' }) => (
  <div className={cn(
    "relative w-full h-[250px] md:h-[350px] flex items-center justify-center overflow-hidden rounded-2xl bg-[#0f1220] border border-[#2a2f45]/50 shadow-2xl",
    color === 'purple' ? "shadow-[inset_0_0_100px_rgba(75,70,200,0.2)]" : "shadow-[inset_0_0_100px_rgba(125,227,255,0.15)]"
  )}>
    <div className={cn(
      "absolute inset-0 opacity-20",
      color === 'purple' 
        ? "bg-[radial-gradient(circle_at_50%_50%,rgba(75,70,200,0.4)_0%,transparent_70%)]" 
        : "bg-[radial-gradient(circle_at_50%_50%,rgba(125,227,255,0.3)_0%,transparent_70%)]"
    )} />
    <div className="relative z-10 scale-125 md:scale-[1.75]">
        {children}
    </div>
    {/* Decorative Elements */}
    <div className="absolute top-6 left-6 flex gap-2">
        <div className="w-3 h-3 rounded-full bg-red-500/20 border border-red-500/30" />
        <div className="w-3 h-3 rounded-full bg-amber-500/20 border border-amber-500/30" />
        <div className="w-3 h-3 rounded-full bg-green-500/20 border border-green-500/30" />
    </div>
  </div>
);

const ModerationIllustration = () => (
  <div className="relative">
    <div className="absolute -inset-12 bg-[#4b46c8]/30 blur-3xl rounded-full" />
    <Shield className="w-24 h-24 text-[#4b46c8] relative z-10 drop-shadow-[0_0_20px_rgba(75,70,200,0.6)]" />
  </div>
);

const TicketsIllustration = () => (
  <div className="relative flex gap-6">
    <div className="w-20 h-32 bg-[#1a1f35] border border-[#2a2f45] rounded-2xl shadow-xl flex flex-col p-4 gap-4 transform -rotate-12">
      <div className="w-full h-3 bg-[#4b46c8]/40 rounded-full" />
      <div className="w-2/3 h-3 bg-[#2a2f45] rounded-full" />
      <div className="w-full h-3 bg-[#2a2f45] rounded-full" />
    </div>
    <div className="w-20 h-32 bg-[#1e2540] border border-[#3e4370] rounded-2xl shadow-2xl flex flex-col p-4 gap-4 z-10 scale-110">
      <div className="w-full h-3 bg-[#7de3ff]/40 rounded-full" />
      <div className="mt-auto w-full h-10 bg-gradient-to-br from-[#7de3ff]/30 to-[#7de3ff]/10 rounded-xl flex items-center justify-center border border-[#7de3ff]/20">
          <Ticket className="w-6 h-6 text-[#7de3ff]" />
      </div>
    </div>
  </div>
);

const LevelsIllustration = () => (
  <div className="relative w-40 h-40 flex items-center justify-center">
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
      <Trophy className="w-12 h-12 text-white mb-2 drop-shadow-[0_0_15px_rgba(255,255,255,0.3)]" />
      <div className="px-3 py-1 bg-[#4b46c8]/20 border border-[#4b46c8]/30 rounded text-[12px] font-black text-[#7de3ff]">LVL 99</div>
    </div>
  </div>
);

const EconomyIllustration = () => (
  <div className="relative">
    {[0, 1, 2].map((i) => (
      <div 
        key={i}
        className="absolute bg-gradient-to-br from-[#1a1f35] to-[#0f1220] border border-[#7de3ff]/30 rounded-full w-20 h-20 flex items-center justify-center shadow-2xl"
        style={{ 
          left: `${i * 25 - 25}px`, 
          top: `${i * 15 - 15}px`,
          zIndex: 10 - i,
          transform: `scale(${1 - i * 0.1}) rotate(${i * 10}deg)`
        }}
      >
        <Coins className={cn("w-10 h-10", i === 0 ? "text-[#7de3ff]" : "text-[#7de3ff]/40")} />
      </div>
    ))}
  </div>
);

const BackupsIllustration = () => (
  <div className="relative">
    <Database className="w-24 h-24 text-[#4b46c8] drop-shadow-[0_0_20px_rgba(75,70,200,0.4)]" />
    <div className="absolute inset-0 flex items-center justify-center">
      <div className="w-14 h-2 bg-[#7de3ff]/60 rounded-full animate-pulse shadow-[0_0_10px_rgba(125,227,255,0.8)]" />
    </div>
  </div>
);

const AutomationIllustration = () => (
  <div className="relative">
    <div className="p-8 bg-[#1a1f35]/50 border border-[#7de3ff]/20 rounded-[2.5rem] backdrop-blur-sm">
        <Zap className="w-24 h-24 text-[#7de3ff] drop-shadow-[0_0_20px_rgba(125,227,255,0.6)]" />
    </div>
  </div>
);

const DashboardIllustration = () => (
  <div className="relative w-48 h-32 bg-[#1a1f35] border border-[#2a2f45] rounded-2xl shadow-2xl p-3 overflow-hidden">
    <div className="flex gap-2 mb-3 border-b border-[#2a2f45] pb-2">
      <div className="w-2 h-2 bg-red-500 rounded-full" />
      <div className="w-2 h-2 bg-amber-500 rounded-full" />
      <div className="w-2 h-2 bg-green-500 rounded-full" />
    </div>
    <div className="grid grid-cols-3 gap-3">
      <div className="h-12 col-span-2 bg-[#2a2f45] rounded-xl flex items-center justify-center">
        <LayoutDashboard className="w-6 h-6 text-[#7de3ff]" />
      </div>
      <div className="space-y-2">
          <div className="h-5 bg-[#2a2f45] rounded-lg" />
          <div className="h-5 bg-[#2a2f45] rounded-lg" />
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
        
        {/* Breadcrumbs */}
        <nav className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-[#5e6684] mb-8">
            <Link to="/" className="hover:text-white transition-colors">Astra</Link>
            <ChevronRight className="w-3 h-3" />
            <Link to="/updates" className="hover:text-white transition-colors">Updates</Link>
            <ChevronRight className="w-3 h-3" />
            <span className="text-[#4b46c8] truncate">{entry.title}</span>
        </nav>

        {/* Back Link */}
        <Link 
            to="/updates" 
            className="inline-flex items-center gap-2 text-[#8f97b6] hover:text-[#7de3ff] text-sm font-medium transition-colors mb-10 group"
        >
            <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
            Zurück zur Übersicht
        </Link>

        {/* Hero Section */}
        <div className="mb-16">
            {getIllustration(entry.illustration)}
            
            <div className="mt-12">
                <div className="flex flex-wrap items-center gap-4 mb-6">
                    <CategoryBadge category={entry.category} />
                    <div className="flex items-center gap-1.5 text-xs text-[#5e6684] font-medium">
                        <Calendar className="w-3.5 h-3.5" />
                        {entry.date}
                    </div>
                    {entry.readTime && (
                        <div className="flex items-center gap-1.5 text-xs text-[#5e6684] font-medium">
                            <Clock className="w-3.5 h-3.5" />
                            {entry.readTime}
                        </div>
                    )}
                </div>
                
                <h1 className="text-4xl md:text-6xl font-black text-white mt-4 mb-8 tracking-tight leading-[1.1]">
                    {entry.detailHeadline}
                </h1>

                {entry.author && (
                    <div className="flex items-center gap-4 mb-10 p-4 bg-[#11182b]/30 border border-[#2a2f45] rounded-2xl w-fit">
                        <div className="w-12 h-12 rounded-full bg-[#4b46c8]/20 border border-[#4b46c8]/30 flex items-center justify-center">
                            <User className="w-6 h-6 text-[#7de3ff]" />
                        </div>
                        <div>
                            <div className="text-sm font-bold text-white">{entry.author.name}</div>
                            <div className="text-[11px] font-medium text-[#5e6684] uppercase tracking-wider">{entry.author.role}</div>
                        </div>
                    </div>
                )}

                <p className="text-xl md:text-2xl text-[#b4bbd6] leading-relaxed font-medium">
                    {entry.detailIntro}
                </p>
            </div>
        </div>

        {/* Content Sections */}
        <div className="space-y-16 mb-20">
            {entry.sections.map((section, idx) => (
                <section key={idx} className="relative">
                    <div className="absolute -left-6 md:-left-12 top-0 bottom-0 w-px bg-gradient-to-b from-[#4b46c8]/50 to-transparent hidden md:block" />
                    
                    <h2 className="text-2xl md:text-3xl font-bold text-white mb-6 flex items-center gap-4">
                        <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-[#4b46c8] text-white text-sm font-black shadow-[0_0_15px_rgba(75,70,200,0.5)]">
                            {idx + 1}
                        </span>
                        {section.title}
                    </h2>
                    
                    <div className="text-lg text-[#9fa8c8] leading-relaxed space-y-6">
                        <p>{section.content}</p>
                        
                        {section.list && (
                            <ul className="space-y-3 mt-6">
                                {section.list.map((item, lidx) => (
                                    <li key={lidx} className="flex items-start gap-3">
                                        <div className="mt-2 w-1.5 h-1.5 rounded-full bg-[#7de3ff] shadow-[0_0_8px_rgba(125,227,255,0.6)] flex-shrink-0" />
                                        <span className="text-[#d7ddf2]">{item}</span>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </section>
            ))}
        </div>

        {/* Key Takeaways / Highlights */}
        <div className="mb-20 relative p-1 md:p-px bg-gradient-to-br from-[#4b46c8]/40 via-[#2a2f45] to-[#7de3ff]/20 rounded-3xl overflow-hidden shadow-2xl">
            <div className="bg-[#0f1220] rounded-[calc(1.5rem-1px)] p-8 md:p-12">
                <h3 className="text-sm font-black text-white mb-10 uppercase tracking-[0.2em] flex items-center gap-3">
                    <Sparkles className="w-5 h-5 text-[#7de3ff]" />
                    Highlights auf einen Blick
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-12 gap-y-6">
                    {entry.highlights.map((highlight, idx) => (
                        <div key={idx} className="flex items-start gap-4 group">
                            <div className="mt-1 flex items-center justify-center w-6 h-6 rounded-full bg-[#7de3ff]/10 border border-[#7de3ff]/20 text-[#7de3ff] group-hover:bg-[#7de3ff] group-hover:text-[#070912] transition-all">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                            </div>
                            <span className="text-base md:text-lg text-[#d7ddf2] font-medium leading-tight">{highlight}</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>

        {/* Closing Quote */}
        <div className="relative mb-24 px-8 py-12 text-center">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-12 h-1 bg-[#4b46c8] rounded-full" />
            <blockquote className="text-2xl md:text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-white to-[#b4bbd6] leading-relaxed italic">
                „{entry.closingSentence}“
            </blockquote>
            <div className="mt-6 text-[#5e6684] font-bold uppercase tracking-widest text-xs">— Astra Development Team</div>
        </div>

        {/* Recommendations */}
        <div className="border-t border-[#2a2f45] pt-16">
            <div className="flex items-center justify-between mb-10">
                <h3 className="text-2xl font-bold text-white">Das könnte dich auch interessieren</h3>
                <Link to="/updates" className="text-sm font-bold text-[#4b46c8] hover:text-[#7de3ff] transition-colors">Alle Beiträge</Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                {recommendations.map(rec => (
                    <Link 
                        key={rec.id} 
                        to={`/updates/${rec.id}`}
                        className="group relative bg-[#11182b]/50 border border-[#2a2f45] rounded-2xl p-6 transition-all duration-300 hover:border-[#4b46c8]/40 hover:-translate-y-1 shadow-xl"
                    >
                        <div className="flex items-center justify-between mb-4">
                            <span className="text-[10px] font-black text-[#4b46c8] uppercase tracking-[0.15em]">
                                {rec.category}
                            </span>
                            <span className="text-[10px] text-[#5e6684] font-medium">{rec.date}</span>
                        </div>
                        <h4 className="text-xl font-bold text-white mb-4 group-hover:text-[#7de3ff] transition-colors leading-snug">
                            {rec.title}
                        </h4>
                        <div className="flex items-center text-xs font-bold text-[#4b46c8] group-hover:text-[#7de3ff] transition-colors">
                            Jetzt lesen
                            <ChevronRight className="ml-1 w-4 h-4 transition-transform group-hover:translate-x-1" />
                        </div>
                    </Link>
                ))}
            </div>
        </div>
      </main>
    </div>
  );
};
