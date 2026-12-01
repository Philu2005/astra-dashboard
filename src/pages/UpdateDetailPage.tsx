import React, { useMemo } from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import { SharedNavbar } from '@/components/SharedNavbar';
import { updatesContent } from '@/data/updates';
import type { UpdateCategory } from '@/data/updates';
import { cn } from '@/lib/utils';
import { 
  ArrowLeft, 
  ChevronRight, 
  Sparkles, 
  Shield, 
  Ticket, 
  LayoutDashboard, 
  FileText,
  Activity,
  CheckCircle2,
  Calendar,
  Clock,
  Menu,
  Settings,
  ToggleRight,
  ChevronDown
} from 'lucide-react';
import { UpdatesSidebar } from '@/components/updates/UpdatesSidebar';

// --- Detail Banner Illustrations ---

const BannerBase = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <div className={cn("relative w-full h-[160px] sm:h-[220px] md:h-[320px] flex items-stretch overflow-hidden bg-[#0a0e1a] rounded-t-xl sm:rounded-t-2xl", className)}>
    <div className="absolute inset-0 opacity-[0.03]" style={{
      backgroundImage: 'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)',
      backgroundSize: '40px 40px'
    }} />
    {children}
  </div>
);

const DashboardDetailBanner = () => (
  <BannerBase>
    <div className="relative z-10 flex flex-col justify-center px-4 sm:px-8 md:px-14 w-2/5">
      <div className="absolute inset-0 bg-gradient-to-r from-[#4b46c8]/10 to-transparent" />
      <div className="relative">
        <div className="text-[8px] sm:text-[10px] font-bold text-[#7de3ff] uppercase tracking-[0.2em] mb-1.5 sm:mb-3">Astra Dashboard</div>
        <div className="text-lg sm:text-2xl md:text-4xl font-black text-white leading-[1.1]">
          Server<br />verwaltung<br /><span className="text-[#7de3ff]">neu gedacht</span>
        </div>
      </div>
    </div>
    <div className="relative w-3/5 flex items-center justify-center">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_50%,rgba(75,70,200,0.15)_0%,transparent_70%)]" />
      <div className="relative w-full h-full flex items-center justify-center p-6">
        <div className="relative bg-[#111827] border border-[#1e2740] rounded-xl shadow-2xl overflow-hidden w-36 h-24 sm:w-56 sm:h-40 md:w-72 md:h-48">
          <div className="flex items-center gap-1.5 px-3 py-2 border-b border-[#1e2740]">
            <div className="w-2 h-2 rounded-full bg-red-500/60" />
            <div className="w-2 h-2 rounded-full bg-amber-500/60" />
            <div className="w-2 h-2 rounded-full bg-green-500/60" />
            <div className="ml-auto w-10 h-1.5 bg-[#1e2740] rounded-full" />
          </div>
          <div className="p-3 grid grid-cols-4 gap-2">
            <div className="col-span-1 space-y-1.5">
              <div className="h-2.5 bg-[#4b46c8]/30 rounded" />
              <div className="h-2.5 bg-[#1e2740] rounded" />
              <div className="h-2.5 bg-[#1e2740] rounded" />
              <div className="h-2.5 bg-[#7de3ff]/20 rounded" />
              <div className="h-2.5 bg-[#1e2740] rounded" />
            </div>
            <div className="col-span-3 space-y-2">
              <div className="h-8 bg-gradient-to-r from-[#4b46c8]/20 to-[#7de3ff]/10 rounded-lg border border-[#4b46c8]/10 flex items-center px-3">
                <LayoutDashboard className="w-4 h-4 text-[#7de3ff]" />
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                <div className="h-5 bg-[#1e2740] rounded" />
                <div className="h-5 bg-[#1e2740] rounded" />
                <div className="h-5 bg-[#1e2740] rounded" />
              </div>
              <div className="h-4 bg-[#0f1220] rounded border border-[#1e2740]" />
            </div>
          </div>
        </div>
        <div className="absolute w-16 h-12 sm:w-28 sm:h-20 md:w-36 md:h-24 right-0 top-1 sm:right-2 sm:top-4 md:right-6 md:top-6 bg-[#111827]/90 border border-[#4b46c8]/20 rounded-lg shadow-[0_0_30px_rgba(75,70,200,0.15)] backdrop-blur-sm p-1.5 sm:p-3 space-y-1 sm:space-y-1.5">
          <div className="flex items-center gap-1.5">
            <Shield className="w-3 h-3 text-[#4b46c8]" />
            <div className="h-1.5 flex-1 bg-[#4b46c8]/30 rounded-full" />
          </div>
          <div className="h-1.5 w-3/4 bg-[#1e2740] rounded-full" />
          <div className="h-1.5 w-1/2 bg-[#1e2740] rounded-full" />
        </div>
        <div className="absolute w-20 h-10 sm:w-32 sm:h-16 md:w-40 md:h-18 left-0 bottom-1 sm:left-2 sm:bottom-4 md:left-6 md:bottom-6 bg-[#111827]/90 border border-[#7de3ff]/15 rounded-lg shadow-[0_0_20px_rgba(125,227,255,0.1)] backdrop-blur-sm p-1.5 sm:p-3 flex items-center gap-1.5 sm:gap-3">
          <Ticket className="w-4 h-4 text-[#7de3ff]" />
          <div className="flex-1 space-y-1.5">
            <div className="h-1.5 bg-[#7de3ff]/20 rounded-full" />
            <div className="h-1.5 w-2/3 bg-[#1e2740] rounded-full" />
          </div>
        </div>
      </div>
      <div className="absolute bottom-0 right-0 w-40 h-40 bg-[#4b46c8]/10 blur-[60px] rounded-full" />
    </div>
  </BannerBase>
);

const DocumentationDetailBanner = () => (
  <BannerBase>
    <div className="relative z-10 flex flex-col justify-center px-4 sm:px-8 md:px-14 w-2/5">
      <div className="absolute inset-0 bg-gradient-to-r from-[#7de3ff]/5 to-transparent" />
      <div className="relative">
        <div className="text-[8px] sm:text-[10px] font-bold text-[#7de3ff] uppercase tracking-[0.2em] mb-1.5 sm:mb-3">Docs</div>
        <div className="text-lg sm:text-2xl md:text-4xl font-black text-white leading-[1.1]">
          Anleitungen<br />&amp; <span className="text-[#7de3ff]">Referenz</span>
        </div>
      </div>
    </div>
    <div className="relative w-3/5 flex items-center justify-center">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_60%_50%,rgba(125,227,255,0.08)_0%,transparent_70%)]" />
      <div className="relative w-32 h-22 sm:w-48 sm:h-32 md:w-60 md:h-40 bg-[#111827] border border-[#1e2740] rounded-xl shadow-2xl overflow-hidden">
        <div className="flex items-center gap-1.5 px-3 py-2 border-b border-[#1e2740]">
          <FileText className="w-3 h-3 text-[#7de3ff]" />
          <div className="h-1.5 w-16 bg-[#1e2740] rounded-full" />
        </div>
        <div className="p-3 flex gap-3">
          <div className="w-12 space-y-1.5">
            <div className="h-1.5 bg-[#7de3ff]/20 rounded-full" />
            <div className="h-1.5 bg-[#1e2740] rounded-full" />
            <div className="h-1.5 bg-[#1e2740] rounded-full" />
            <div className="h-1.5 bg-[#4b46c8]/20 rounded-full" />
            <div className="h-1.5 bg-[#1e2740] rounded-full" />
          </div>
          <div className="flex-1 space-y-1.5">
            <div className="h-1.5 bg-[#1e2740] rounded-full" />
            <div className="h-1.5 w-4/5 bg-[#1e2740] rounded-full" />
            <div className="h-1.5 w-3/5 bg-[#1e2740] rounded-full" />
            <div className="h-3 bg-[#0f1220] rounded border border-[#7de3ff]/10 mt-2" />
            <div className="h-1.5 bg-[#1e2740] rounded-full" />
            <div className="h-1.5 w-2/3 bg-[#1e2740] rounded-full" />
          </div>
        </div>
      </div>
      <div className="absolute right-4 top-6 w-20 h-14 bg-[#111827]/80 border border-[#7de3ff]/10 rounded-lg p-2 backdrop-blur-sm space-y-1">
        <div className="h-1.5 w-full bg-[#7de3ff]/15 rounded-full" />
        <div className="h-1.5 w-2/3 bg-[#1e2740] rounded-full" />
        <div className="h-1.5 w-4/5 bg-[#1e2740] rounded-full" />
      </div>
    </div>
  </BannerBase>
);

const StatusDetailBanner = () => (
  <BannerBase>
    <div className="relative z-10 flex flex-col justify-center px-4 sm:px-8 md:px-14 w-2/5">
      <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/5 to-transparent" />
      <div className="relative">
        <div className="text-[8px] sm:text-[10px] font-bold text-emerald-400 uppercase tracking-[0.2em] mb-1.5 sm:mb-3">Status</div>
        <div className="text-lg sm:text-2xl md:text-4xl font-black text-white leading-[1.1]">
          System<br /><span className="text-emerald-400">Übersicht</span>
        </div>
      </div>
    </div>
    <div className="relative w-3/5 flex items-center justify-center">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_60%_50%,rgba(16,185,129,0.06)_0%,transparent_70%)]" />
      <div className="relative w-32 h-22 sm:w-48 sm:h-32 md:w-60 md:h-40 bg-[#111827] border border-[#1e2740] rounded-xl shadow-2xl p-2 sm:p-4 space-y-1.5 sm:space-y-3">
        {['Astra Bot', 'Dashboard', 'Website'].map((service, i) => (
          <div key={i} className="flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.6)]" />
            <div className="text-[9px] text-[#8f97b6] font-medium w-16">{service}</div>
            <div className="h-1.5 flex-1 bg-[#1e2740] rounded-full" />
            <div className="text-[8px] text-emerald-400/70 font-mono">OK</div>
          </div>
        ))}
        <div className="flex gap-1 pt-1">
          {Array.from({ length: 16 }).map((_, i) => (
            <div key={i} className="flex-1 h-3 bg-emerald-500/20 rounded-sm" />
          ))}
        </div>
      </div>
      <div className="absolute right-6 bottom-8 flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/20 rounded-full">
        <Activity className="w-3 h-3 text-emerald-400" />
        <span className="text-[9px] text-emerald-400 font-bold">ALL SYSTEMS ONLINE</span>
      </div>
    </div>
  </BannerBase>
);

const DashboardNavigationDetailBanner = () => (
  <BannerBase>
    <div className="relative z-10 flex flex-col justify-center px-4 sm:px-8 md:px-14 w-2/5">
      <div className="absolute inset-0 bg-gradient-to-r from-[#4b46c8]/10 to-transparent" />
      <div className="relative">
        <div className="text-[8px] sm:text-[10px] font-bold text-[#7de3ff] uppercase tracking-[0.2em] mb-1.5 sm:mb-3">Navigation</div>
        <div className="text-lg sm:text-2xl md:text-4xl font-black text-white leading-[1.1]">
          Mehr<br />Übersicht<br /><span className="text-[#7de3ff]">weniger Suchen</span>
        </div>
      </div>
    </div>
    <div className="relative w-3/5 flex items-center justify-center">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_60%_50%,rgba(75,70,200,0.1)_0%,transparent_70%)]" />
      <div className="relative w-32 h-22 sm:w-48 sm:h-32 md:w-60 md:h-40 bg-[#111827] border border-[#1e2740] rounded-xl shadow-2xl overflow-hidden">
        <div className="flex items-center gap-1.5 px-3 py-2 border-b border-[#1e2740]">
          <Menu className="w-3 h-3 text-[#7de3ff]" />
          <div className="h-1.5 w-12 bg-[#1e2740] rounded-full" />
        </div>
        <div className="p-2 sm:p-3 flex gap-2 sm:gap-3">
          <div className="w-12 sm:w-16 space-y-1.5 sm:space-y-2">
            <div className="h-2.5 sm:h-3 bg-[#4b46c8]/30 rounded flex items-center px-1.5"><Shield className="w-2 h-2 text-[#4b46c8]" /></div>
            <div className="h-2.5 sm:h-3 bg-[#1e2740] rounded flex items-center px-1.5"><Ticket className="w-2 h-2 text-[#5e6684]" /></div>
            <div className="h-2.5 sm:h-3 bg-[#1e2740] rounded flex items-center px-1.5"><Settings className="w-2 h-2 text-[#5e6684]" /></div>
            <div className="h-2.5 sm:h-3 bg-[#1e2740] rounded flex items-center px-1.5"><LayoutDashboard className="w-2 h-2 text-[#5e6684]" /></div>
          </div>
          <div className="flex-1 space-y-1.5">
            <div className="h-2 bg-[#4b46c8]/15 rounded-full" />
            <div className="h-1.5 w-4/5 bg-[#1e2740] rounded-full" />
            <div className="h-1.5 w-3/5 bg-[#1e2740] rounded-full" />
            <div className="h-1.5 w-2/3 bg-[#1e2740] rounded-full" />
            <div className="h-1.5 w-1/2 bg-[#1e2740] rounded-full" />
          </div>
        </div>
      </div>
      <div className="absolute right-2 top-2 sm:right-4 sm:top-4 md:right-6 md:top-6 w-16 h-14 sm:w-24 sm:h-20 bg-[#111827]/80 border border-[#4b46c8]/15 rounded-lg p-2 sm:p-3 backdrop-blur-sm space-y-1.5">
        <div className="h-2 bg-[#4b46c8]/20 rounded-full" />
        <div className="h-1.5 w-3/4 bg-[#1e2740] rounded-full" />
        <div className="h-1.5 w-1/2 bg-[#1e2740] rounded-full" />
      </div>
    </div>
  </BannerBase>
);

const DashboardControlsDetailBanner = () => (
  <BannerBase>
    <div className="relative z-10 flex flex-col justify-center px-4 sm:px-8 md:px-14 w-2/5">
      <div className="absolute inset-0 bg-gradient-to-r from-[#4b46c8]/10 to-transparent" />
      <div className="relative">
        <div className="text-[8px] sm:text-[10px] font-bold text-[#7de3ff] uppercase tracking-[0.2em] mb-1.5 sm:mb-3">Controls</div>
        <div className="text-lg sm:text-2xl md:text-4xl font-black text-white leading-[1.1]">
          Bedien-<br />elemente<br /><span className="text-[#7de3ff]">neu gestaltet</span>
        </div>
      </div>
    </div>
    <div className="relative w-3/5 flex items-center justify-center">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_60%_50%,rgba(75,70,200,0.1)_0%,transparent_70%)]" />
      <div className="relative w-32 h-22 sm:w-48 sm:h-32 md:w-60 md:h-40 bg-[#111827] border border-[#1e2740] rounded-xl shadow-2xl p-3 sm:p-5 space-y-2 sm:space-y-3">
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="flex-1 h-4 sm:h-5 bg-[#0f1220] rounded border border-[#1e2740] flex items-center px-2 justify-between">
            <div className="h-1.5 w-10 bg-[#1e2740] rounded-full" />
            <ChevronDown className="w-2.5 h-2.5 text-[#5e6684]" />
          </div>
        </div>
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="w-7 sm:w-8 h-3.5 sm:h-4 bg-[#4b46c8] rounded-full relative"><div className="absolute right-0.5 top-0.5 w-2.5 h-2.5 sm:w-3 sm:h-3 bg-white rounded-full" /></div>
          <div className="h-1.5 flex-1 bg-[#1e2740] rounded-full" />
        </div>
        <div className="flex gap-1.5">
          <div className="px-2 py-1 bg-[#4b46c8]/20 border border-[#4b46c8]/30 rounded-full"><div className="h-1.5 w-6 bg-[#7de3ff]/40 rounded-full" /></div>
          <div className="px-2 py-1 bg-[#4b46c8]/20 border border-[#4b46c8]/30 rounded-full"><div className="h-1.5 w-4 bg-[#7de3ff]/40 rounded-full" /></div>
          <div className="px-2 py-1 bg-[#4b46c8]/20 border border-[#4b46c8]/30 rounded-full"><div className="h-1.5 w-5 bg-[#7de3ff]/40 rounded-full" /></div>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex-1 h-4 sm:h-5 bg-[#0f1220] rounded border border-[#1e2740] flex items-center px-2 justify-between">
            <div className="h-1.5 w-8 bg-[#1e2740] rounded-full" />
            <ChevronDown className="w-2.5 h-2.5 text-[#5e6684]" />
          </div>
        </div>
      </div>
      <div className="absolute right-2 bottom-2 sm:right-6 sm:bottom-6 flex items-center gap-2 px-3 py-1.5 bg-[#111827]/80 border border-[#4b46c8]/15 rounded-lg backdrop-blur-sm">
        <ToggleRight className="w-4 h-4 text-[#4b46c8]" />
        <div className="h-1.5 w-8 bg-[#1e2740] rounded-full" />
      </div>
    </div>
  </BannerBase>
);

const getDetailIllustration = (type: string) => {
  switch (type) {
    case 'dashboard': return <DashboardDetailBanner />;
    case 'documentation': return <DocumentationDetailBanner />;
    case 'status': return <StatusDetailBanner />;
    case 'dashboard-navigation': return <DashboardNavigationDetailBanner />;
    case 'dashboard-controls': return <DashboardControlsDetailBanner />;
    default: return <DashboardDetailBanner />;
  }
};

const CategoryBadge = ({ category }: { category: UpdateCategory }) => (
  <span className="px-3 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase border bg-[#4b46c8]/10 text-[#7de3ff] border-[#4b46c8]/20 inline-flex items-center gap-1.5">
    <Sparkles className="w-2.5 h-2.5" />
    {category}
  </span>
);

export const UpdateDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const entry = useMemo(() => updatesContent.find(u => u.id === id), [id]);

  if (!entry) {
    return <Navigate to="/updates" replace />;
  }

  const recommendations = useMemo(() => 
    updatesContent.filter(u => u.id !== entry.id).slice(0, 2),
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

      <main className="relative z-10 max-w-[1200px] mx-auto px-4 py-6 sm:py-12 sm:px-6 lg:px-8">
        
        {/* Back Link */}
        <Link 
          to="/updates" 
          className="inline-flex items-center gap-2 text-[#8f97b6] hover:text-[#7de3ff] text-sm font-medium transition-colors mb-4 sm:mb-8 group"
        >
          <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
          Zurück zur Übersicht
        </Link>

        {/* Grid: Article + Sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-6 sm:gap-10">

        {/* Left: Article + Recommendations */}
        <div>

        {/* === SINGLE CONTENT CARD === */}
        <article className="bg-[#11182b]/60 border border-[#2a2f45] rounded-xl sm:rounded-2xl overflow-hidden shadow-2xl shadow-black/20">
          
          {/* Banner inside card */}
          {getDetailIllustration(entry.illustration)}

          {/* Article content */}
          <div className="p-5 sm:p-8 md:p-12 lg:p-16">
            
            {/* Meta */}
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

            {/* Headline */}
            <h1 className="text-2xl sm:text-3xl md:text-5xl font-black text-white mb-5 sm:mb-8 tracking-tight leading-[1.1]">
              {entry.detailHeadline}
            </h1>

            {/* Intro */}
            <p className="text-base sm:text-lg md:text-xl text-[#b4bbd6] leading-relaxed mb-8 sm:mb-12 font-medium">
              {entry.detailIntro}
            </p>

            {/* Divider */}
            <div className="w-16 h-px bg-gradient-to-r from-[#4b46c8] to-[#7de3ff] mb-8 sm:mb-12" />

            {/* Content Sections */}
            <div className="space-y-8 sm:space-y-12">
              {entry.sections.map((section, idx) => (
                <section key={idx}>
                  <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-white mb-3 sm:mb-4 flex items-center gap-2 sm:gap-3">
                    <span className="flex items-center justify-center w-7 h-7 rounded-lg bg-[#4b46c8] text-white text-xs font-black shadow-[0_0_12px_rgba(75,70,200,0.4)]">
                      {idx + 1}
                    </span>
                    {section.title}
                  </h2>
                  
                  <div className="text-[#9fa8c8] text-sm sm:text-base md:text-lg leading-relaxed space-y-3 sm:space-y-4 pl-0 sm:pl-10">
                    <p>{section.content}</p>
                    
                    {section.list && (
                      <ul className="space-y-2.5 mt-4">
                        {section.list.map((item, lidx) => (
                          <li key={lidx} className="flex items-start gap-3">
                            <div className="mt-2 w-1.5 h-1.5 rounded-full bg-[#7de3ff] shadow-[0_0_6px_rgba(125,227,255,0.5)] flex-shrink-0" />
                            <span className="text-[#d7ddf2]">{item}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </section>
              ))}
            </div>

            {/* Highlights */}
            <div className="mt-10 sm:mt-16 p-4 sm:p-6 md:p-8 bg-[#0a0e1a] border border-[#2a2f45] rounded-xl">
              <h3 className="text-sm font-black text-white mb-5 sm:mb-8 uppercase tracking-[0.15em] flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#7de3ff]" />
                Highlights auf einen Blick
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
                {entry.highlights.map((highlight, idx) => (
                  <div key={idx} className="flex items-start gap-3 group">
                    <div className="mt-0.5 flex items-center justify-center w-5 h-5 rounded-full bg-[#7de3ff]/10 border border-[#7de3ff]/20 text-[#7de3ff] group-hover:bg-[#7de3ff] group-hover:text-[#070912] transition-all flex-shrink-0">
                      <CheckCircle2 className="w-3 h-3" />
                    </div>
                    <span className="text-sm md:text-base text-[#d7ddf2] font-medium leading-snug">{highlight}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Closing */}
            <div className="mt-8 sm:mt-12 pt-6 sm:pt-8 border-t border-[#2a2f45]">
              <p className="text-base sm:text-lg md:text-xl text-[#b4bbd6] italic leading-relaxed">
                „{entry.closingSentence}"
              </p>
              <div className="mt-3 text-[#5e6684] font-bold uppercase tracking-widest text-xs">— Astra Developer</div>
            </div>

          </div>
        </article>

        {/* Recommendations – outside the card */}
        {recommendations.length > 0 && (
          <div className="mt-10 sm:mt-16">
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-lg sm:text-xl font-bold text-white">Das könnte dich auch interessieren</h3>
              <Link to="/updates" className="text-sm font-bold text-[#4b46c8] hover:text-[#7de3ff] transition-colors">Alle Beiträge</Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {recommendations.map(rec => (
                <Link 
                  key={rec.id} 
                  to={`/updates/${rec.id}`}
                  className="group relative bg-[#11182b]/50 border border-[#2a2f45] rounded-xl p-6 transition-all duration-300 hover:border-[#4b46c8]/40 hover:-translate-y-1"
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[10px] font-black text-[#4b46c8] uppercase tracking-[0.15em]">
                      {rec.category}
                    </span>
                    <span className="text-[10px] text-[#5e6684] font-medium">{rec.date}</span>
                  </div>
                  <h4 className="text-lg font-bold text-white mb-3 group-hover:text-[#7de3ff] transition-colors leading-snug">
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
        )}

        </div>{/* End left column */}

        {/* Sidebar – right on desktop */}
        <UpdatesSidebar />

        </div>{/* End grid */}
      </main>
    </div>
  );
};
