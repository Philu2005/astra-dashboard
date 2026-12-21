import React, { useMemo, useState, useEffect } from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import { SharedNavbar } from '@/components/SharedNavbar';
import type { UpdateCategory } from '@/data/updates/types';
import { fetchUpdate, fetchAllUpdates } from '@/services/updates-api';
import type { UpdateEntry } from '@/data/updates/types';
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
  ChevronDown,
  ShieldCheck,
  Users,
  Zap,
  Coins,
  History,
  Gamepad2,
  Package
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

const ModerationDetailBanner = () => (
  <BannerBase className="bg-[#0a0510]">
    <div className="relative z-10 flex flex-col justify-center px-4 sm:px-8 md:px-14 w-2/5">
      <div className="absolute inset-0 bg-gradient-to-r from-red-500/10 to-transparent" />
      <div className="relative">
        <div className="text-[8px] sm:text-[10px] font-bold text-red-400 uppercase tracking-[0.2em] mb-1.5 sm:mb-3">Security</div>
        <div className="text-lg sm:text-2xl md:text-4xl font-black text-white leading-[1.1]">
          Moderation<br />&amp; <span className="text-red-400">Schutz</span>
        </div>
      </div>
    </div>
    <div className="relative w-3/5 flex items-center justify-center">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_60%_50%,rgba(239,68,68,0.08)_0%,transparent_70%)]" />
      <div className="relative w-32 h-22 sm:w-48 sm:h-32 md:w-64 md:h-44 bg-[#110c1d] border border-red-500/20 rounded-xl shadow-2xl p-4 sm:p-6 flex flex-col justify-center gap-3">
        <div className="flex items-center gap-3 px-3 py-2 bg-red-500/5 border border-red-500/10 rounded-lg">
          <ShieldCheck className="w-6 h-6 text-red-400" />
          <div className="h-2 flex-1 bg-red-500/20 rounded-full" />
        </div>
        <div className="flex gap-2">
          <div className="h-8 flex-1 bg-red-500/5 border border-red-500/10 rounded-lg flex items-center justify-center">
             <div className="w-6 h-1.5 bg-red-500/20 rounded-full" />
          </div>
          <div className="h-8 flex-1 bg-red-500/5 border border-red-500/10 rounded-lg flex items-center justify-center">
             <div className="w-4 h-1.5 bg-red-500/20 rounded-full" />
          </div>
        </div>
      </div>
    </div>
  </BannerBase>
);

const FeaturesDetailBanner = () => (
  <BannerBase className="bg-[#050a10]">
    <div className="relative z-10 flex flex-col justify-center px-4 sm:px-8 md:px-14 w-2/5">
      <div className="absolute inset-0 bg-gradient-to-r from-amber-500/10 to-transparent" />
      <div className="relative">
        <div className="text-[8px] sm:text-[10px] font-bold text-amber-400 uppercase tracking-[0.2em] mb-1.5 sm:mb-3">New</div>
        <div className="text-lg sm:text-2xl md:text-4xl font-black text-white leading-[1.1]">
          Neue<br />Funktionen<br /><span className="text-amber-400">&amp; Power</span>
        </div>
      </div>
    </div>
    <div className="relative w-3/5 flex items-center justify-center">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_60%_50%,rgba(245,158,11,0.08)_0%,transparent_70%)]" />
      <div className="relative">
        <div className="w-32 h-32 bg-amber-500/5 border border-amber-500/20 rounded-3xl flex items-center justify-center rotate-12 shadow-2xl">
          <Zap className="w-14 h-14 text-amber-400 fill-amber-400/20" />
        </div>
        <div className="absolute -top-4 -right-4 w-16 h-16 bg-[#111827] border border-amber-500/20 rounded-2xl flex items-center justify-center -rotate-12 shadow-xl">
          <Sparkles className="w-8 h-8 text-amber-300" />
        </div>
      </div>
    </div>
  </BannerBase>
);

const CommunityDetailBanner = () => (
  <BannerBase className="bg-[#0a1005]">
    <div className="relative z-10 flex flex-col justify-center px-4 sm:px-8 md:px-14 w-2/5">
      <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/10 to-transparent" />
      <div className="relative">
        <div className="text-[8px] sm:text-[10px] font-bold text-emerald-400 uppercase tracking-[0.2em] mb-1.5 sm:mb-3">People</div>
        <div className="text-lg sm:text-2xl md:text-4xl font-black text-white leading-[1.1]">
          Community<br />&amp; <span className="text-emerald-400">Interaktion</span>
        </div>
      </div>
    </div>
    <div className="relative w-3/5 flex items-center justify-center">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_60%_50%,rgba(16,185,129,0.08)_0%,transparent_70%)]" />
      <div className="flex -space-x-6">
        {[1, 2, 3].map(i => (
          <div key={i} className="w-20 h-20 rounded-full bg-[#111827] border-4 border-[#070912] flex items-center justify-center shadow-2xl">
            <Users className="w-10 h-10 text-emerald-400/60" />
          </div>
        ))}
      </div>
    </div>
  </BannerBase>
);

const EconomyDetailBanner = () => (
  <BannerBase className="bg-[#100e05]">
    <div className="relative z-10 flex flex-col justify-center px-4 sm:px-8 md:px-14 w-2/5">
      <div className="absolute inset-0 bg-gradient-to-r from-yellow-500/10 to-transparent" />
      <div className="relative">
        <div className="text-[8px] sm:text-[10px] font-bold text-yellow-500 uppercase tracking-[0.2em] mb-1.5 sm:mb-3">Finance</div>
        <div className="text-lg sm:text-2xl md:text-4xl font-black text-white leading-[1.1]">
          Economy<br />&amp; <span className="text-yellow-500">System</span>
        </div>
      </div>
    </div>
    <div className="relative w-3/5 flex items-center justify-center">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_60%_50%,rgba(234,179,8,0.08)_0%,transparent_70%)]" />
      <div className="relative w-48 h-32 bg-[#1a1811] border border-yellow-500/20 rounded-2xl shadow-2xl p-6 flex items-center justify-center">
        <div className="grid grid-cols-4 gap-3">
          {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
            <div key={i} className="w-8 h-8 rounded-full bg-yellow-500/10 border border-yellow-500/20 flex items-center justify-center">
              <Coins className="w-4 h-4 text-yellow-500" />
            </div>
          ))}
        </div>
      </div>
    </div>
  </BannerBase>
);

const AutomationDetailBanner = () => (
  <BannerBase className="bg-[#050e10]">
    <div className="relative z-10 flex flex-col justify-center px-4 sm:px-8 md:px-14 w-2/5">
      <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/10 to-transparent" />
      <div className="relative">
        <div className="text-[8px] sm:text-[10px] font-bold text-cyan-400 uppercase tracking-[0.2em] mb-1.5 sm:mb-3">Robot</div>
        <div className="text-lg sm:text-2xl md:text-4xl font-black text-white leading-[1.1]">
          Automation<br /><span className="text-cyan-400">pur</span>
        </div>
      </div>
    </div>
    <div className="relative w-3/5 flex items-center justify-center">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_60%_50%,rgba(6,182,212,0.08)_0%,transparent_70%)]" />
      <div className="relative w-56 h-28 bg-[#111827] border border-cyan-500/20 rounded-2xl overflow-hidden flex items-center px-8 gap-8">
        <div className="w-16 h-16 rounded-full border-4 border-dashed border-cyan-500/30 animate-spin" />
        <div className="flex-1 space-y-3">
          <div className="h-2 w-full bg-cyan-500/20 rounded-full" />
          <div className="h-2 w-2/3 bg-cyan-500/10 rounded-full" />
          <div className="h-2 w-4/5 bg-cyan-500/10 rounded-full" />
        </div>
      </div>
    </div>
  </BannerBase>
);

const TicketsDetailBanner = () => (
  <BannerBase className="bg-[#0e0510]">
    <div className="relative z-10 flex flex-col justify-center px-4 sm:px-8 md:px-14 w-2/5">
      <div className="absolute inset-0 bg-gradient-to-r from-purple-500/10 to-transparent" />
      <div className="relative">
        <div className="text-[8px] sm:text-[10px] font-bold text-purple-400 uppercase tracking-[0.2em] mb-1.5 sm:mb-3">Support</div>
        <div className="text-lg sm:text-2xl md:text-4xl font-black text-white leading-[1.1]">
          Ticket-<br /><span className="text-purple-400">System</span>
        </div>
      </div>
    </div>
    <div className="relative w-3/5 flex items-center justify-center">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_60%_50%,rgba(168,85,247,0.08)_0%,transparent_70%)]" />
      <div className="relative w-40 h-40 bg-purple-500/5 border border-purple-500/20 rounded-[2.5rem] flex items-center justify-center">
        <Ticket className="w-20 h-20 text-purple-400 -rotate-12" />
        <div className="absolute -bottom-3 -right-3 bg-[#111827] border border-purple-500/20 px-4 py-1.5 rounded-full shadow-2xl">
          <span className="text-xs font-black text-purple-400">TICKET #0001</span>
        </div>
      </div>
    </div>
  </BannerBase>
);

const BackupsDetailBanner = () => (
  <BannerBase className="bg-[#05100e]">
    <div className="relative z-10 flex flex-col justify-center px-4 sm:px-8 md:px-14 w-2/5">
      <div className="absolute inset-0 bg-gradient-to-r from-teal-500/10 to-transparent" />
      <div className="relative">
        <div className="text-[8px] sm:text-[10px] font-bold text-teal-400 uppercase tracking-[0.2em] mb-1.5 sm:mb-3">Storage</div>
        <div className="text-lg sm:text-2xl md:text-4xl font-black text-white leading-[1.1]">
          Backups<br />&amp; <span className="text-teal-400">Safety</span>
        </div>
      </div>
    </div>
    <div className="relative w-3/5 flex items-center justify-center">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_60%_50%,rgba(20,184,166,0.08)_0%,transparent_70%)]" />
      <div className="relative w-48 h-32 bg-[#0d1816] border border-teal-500/20 rounded-2xl shadow-2xl p-6 flex flex-col gap-4">
        <div className="flex items-center gap-3">
          <History className="w-6 h-6 text-teal-400" />
          <div className="h-2 flex-1 bg-teal-500/20 rounded-full" />
        </div>
        <div className="flex-1 border border-teal-500/10 rounded-xl bg-teal-500/5 flex items-center justify-center">
          <div className="text-xs font-mono text-teal-400/60 tracking-wider">RESTORE_POINT_A1_STABLE</div>
        </div>
      </div>
    </div>
  </BannerBase>
);

const GamesDetailBanner = () => (
  <BannerBase className="bg-[#100505]">
    <div className="relative z-10 flex flex-col justify-center px-4 sm:px-8 md:px-14 w-2/5">
      <div className="absolute inset-0 bg-gradient-to-r from-rose-500/10 to-transparent" />
      <div className="relative">
        <div className="text-[8px] sm:text-[10px] font-bold text-rose-400 uppercase tracking-[0.2em] mb-1.5 sm:mb-3">Gaming</div>
        <div className="text-lg sm:text-2xl md:text-4xl font-black text-white leading-[1.1]">
          Spiele<br />&amp; <span className="text-rose-400">Fun</span>
        </div>
      </div>
    </div>
    <div className="relative w-3/5 flex items-center justify-center">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_60%_50%,rgba(244,63,94,0.08)_0%,transparent_70%)]" />
      <div className="relative w-40 h-40 flex items-center justify-center">
        <Gamepad2 className="w-24 h-24 text-rose-400 animate-bounce" />
        <div className="absolute inset-0 bg-rose-500/10 blur-3xl rounded-full" />
      </div>
    </div>
  </BannerBase>
);

const UpdateIllustrationDetailBanner = () => (
  <BannerBase className="bg-[#050510]">
    <div className="relative z-10 flex flex-col justify-center px-4 sm:px-8 md:px-14 w-2/5">
      <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 to-transparent" />
      <div className="relative">
        <div className="text-[8px] sm:text-[10px] font-bold text-blue-400 uppercase tracking-[0.2em] mb-1.5 sm:mb-3">Core</div>
        <div className="text-lg sm:text-2xl md:text-4xl font-black text-white leading-[1.1]">
          System<br /><span className="text-blue-400">Updates</span>
        </div>
      </div>
    </div>
    <div className="relative w-3/5 flex items-center justify-center">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_60%_50%,rgba(59,130,246,0.08)_0%,transparent_70%)]" />
      <div className="relative w-40 h-40 flex items-center justify-center">
        <Package className="w-20 h-20 text-blue-400" />
        <div className="absolute top-4 right-4 w-10 h-10 bg-blue-500 rounded-full border-4 border-[#070912] flex items-center justify-center shadow-xl">
          <div className="w-3 h-3 bg-white rounded-full animate-ping" />
        </div>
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
    case 'moderation': return <ModerationDetailBanner />;
    case 'features': return <FeaturesDetailBanner />;
    case 'community': return <CommunityDetailBanner />;
    case 'economy': return <EconomyDetailBanner />;
    case 'automation': return <AutomationDetailBanner />;
    case 'ticketsystem': return <TicketsDetailBanner />;
    case 'backups': return <BackupsDetailBanner />;
    case 'spiele': return <GamesDetailBanner />;
    case 'update': return <UpdateIllustrationDetailBanner />;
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
  const [entry, setEntry] = useState<UpdateEntry | null | undefined>(undefined);
  const [recommendations, setRecommendations] = useState<UpdateEntry[]>([]);

  useEffect(() => {
    if (!id) return;
    fetchUpdate(id).then(setEntry).catch(() => setEntry(null));
    fetchAllUpdates().then(all => {
      setRecommendations(all.filter(u => u.id !== id).slice(0, 2));
    }).catch(console.error);
  }, [id]);

  if (entry === undefined) {
    return <div className="min-h-screen bg-[#070912]" />;
  }

  if (!entry) {
    return <Navigate to="/updates" replace />;
  }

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
