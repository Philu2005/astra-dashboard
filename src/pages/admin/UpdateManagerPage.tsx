import React, { useState, useEffect } from 'react';
import {
  Plus,
  Trash2,
  Save,
  Layout,
  FileText,
  Type,
  Eye,
  Sparkles,
  List,
  Edit2,
  AlertCircle,
  CheckCircle2,
  ChevronRight,
  Search,
  ArrowLeft,
  Tag,
  ArrowRight,
  Shield,
  Clock,
  Calendar,
  ShieldCheck,
  Zap,
  Users,
  Coins,
  History,
  Gamepad2,
  Package,
  ChevronDown,
  LayoutDashboard,
  Activity,
  Ticket,
  Star,
  X,
  Info
} from 'lucide-react';
import { apiClient } from '@/lib/api-client';
import { cn } from '@/lib/utils';
import { invalidateUpdatesCache } from '@/services/updates-api';
import { Link } from 'react-router-dom';

// --- Types ---
interface UpdateSection {
  title: string;
  content: string;
  list: string[];
}

interface UpdateFormData {
  id: string;
  title: string;
  description: string;
  category: string;
  illustration: string;
  tags: string;
  detailHeadline: string;
  detailIntro: string;
  sections: UpdateSection[];
  highlights: string;
  closingSentence: string;
  scheduledDate?: string;
  scheduledTime?: string;
  date?: string;
  isFeatured?: boolean;
}

interface UpdateListItem {
  id: string;
  title: string;
  date: string;
  isFeatured?: boolean;
}

// API-/JSON-Daten können aus älteren Updates null oder fehlende Listen enthalten.
// Im Frontend wird list deshalb konsequent als string[] normalisiert.
const normalizeSections = (value: unknown): UpdateSection[] => {
  if (!Array.isArray(value) || value.length === 0) {
    return [{ title: 'Was ist neu?', content: '', list: [] }];
  }

  return value.map((section: unknown) => {
    const item = section && typeof section === 'object'
        ? section as Record<string, unknown>
        : {};

    return {
      title: typeof item.title === 'string' ? item.title : '',
      content: typeof item.content === 'string' ? item.content : '',
      list: Array.isArray(item.list)
          ? item.list.filter((entry): entry is string => typeof entry === 'string')
          : []
    };
  });
};

const CATEGORIES = [
  'Dashboard', 'Features', 'Moderation', 'Community', 'Improvements',
  'Automation', 'Ticketsystem', 'Backups', 'Economy', 'Update', 'Status', 'Spiele'
];

const ILLUSTRATIONS = [
  'dashboard', 'documentation', 'status', 'dashboard-navigation', 'dashboard-controls',
  'moderation', 'features', 'community', 'economy', 'automation', 'ticketsystem', 'backups', 'spiele', 'update'
];

export const UpdateManagerPage = () => {
  const [view, setView] = useState<'list' | 'edit'>('list');
  const [updates, setUpdates] = useState<UpdateListItem[]>([]);
  const [formData, setFormData] = useState<UpdateFormData>({
    id: '',
    title: '',
    description: '',
    category: 'Features',
    illustration: 'dashboard',
    tags: 'Update, Neu',
    detailHeadline: '',
    detailIntro: '',
    sections: [
      { title: 'Was ist neu?', content: '', list: [] }
    ],
    highlights: '',
    closingSentence: 'Viel Spaß mit dem neuen Update!',
    scheduledDate: '',
    scheduledTime: '',
    date: '',
    isFeatured: false
  });

  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error', message: string } | null>(null);
  const [activeTab, setActiveTab] = useState<'edit' | 'preview'>('edit');
  const [searchQuery, setSearchQuery] = useState('');
  const [isEditMode, setIsEditMode] = useState(false);

  // Auto-resize all textareas when form data changes (e.g. after loading an update)
  useEffect(() => {
    const textareas = document.querySelectorAll<HTMLTextAreaElement>('textarea[data-autogrow]');
    textareas.forEach(ta => {
      ta.style.height = 'auto';
      ta.style.height = `${ta.scrollHeight}px`;
    });
  }, [formData, activeTab]);

  const fetchUpdates = async () => {
    try {
      const res = await apiClient.get('/admin/updates');
      if (res.ok) {
        const data = await res.json();
        setUpdates(data);
      }
    } catch (err) {
      console.error('Failed to fetch updates:', err);
    }
  };

  useEffect(() => {
    fetchUpdates();
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => {
      const next = { ...prev, [name]: value };

      // Auto-ID generation only if ID is empty and we are typing title
      if (name === 'title' && !prev.id && view === 'edit') {
        next.id = value.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
      }

      return next;
    });

    // Auto-resize for textareas
    if (e.target.tagName === 'TEXTAREA') {
      const target = e.target as HTMLTextAreaElement;
      target.style.height = 'inherit';
      target.style.height = `${target.scrollHeight}px`;
    }
  };

  const handleHighlightChange = (index: number, value: string) => {
    const highlightsArray = formData.highlights.split('\n');
    highlightsArray[index] = value;
    setFormData(prev => ({ ...prev, highlights: highlightsArray.join('\n') }));
  };

  const addHighlight = () => {
    const highlightsArray = formData.highlights ? formData.highlights.split('\n') : [];
    highlightsArray.push('');
    setFormData(prev => ({ ...prev, highlights: highlightsArray.join('\n') }));
  };

  const removeHighlight = (index: number) => {
    const highlightsArray = formData.highlights.split('\n');
    highlightsArray.splice(index, 1);
    setFormData(prev => ({ ...prev, highlights: highlightsArray.join('\n') }));
  };

  const handleSectionChange = (index: number, field: keyof UpdateSection, value: string) => {
    const newSections = [...formData.sections];
    if (field === 'list') {
      newSections[index][field] = value.split('\n').filter(i => i.trim() !== '');
    } else {
      (newSections[index] as any)[field] = value;
    }
    setFormData(prev => ({ ...prev, sections: newSections }));
  };

  const addSection = () => {
    setFormData(prev => ({
      ...prev,
      sections: [...prev.sections, { title: '', content: '', list: [] }]
    }));
  };

  const removeSection = (index: number) => {
    if (formData.sections.length <= 1) return;
    setFormData(prev => ({
      ...prev,
      sections: prev.sections.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setStatus(null);

    try {
      const scheduledIso = formData.scheduledDate && formData.scheduledTime
          ? `${formData.scheduledDate}T${formData.scheduledTime}:00`
          : undefined;

      const payload = {
        ...formData,
        tags: formData.tags.split(',').map(t => t.trim()).filter(t => t !== ''),
        highlights: formData.highlights.split('\n').filter(h => h.trim() !== ''),
        sections: normalizeSections(formData.sections).map(section => ({
          ...section,
          list: Array.isArray(section.list) ? section.list : []
        })),
        scheduledDate: scheduledIso,
        date: formData.date || undefined,
        isFeatured: formData.isFeatured
      };

      const res = await apiClient.post('/admin/updates', payload);
      if (res.ok) {
        const data = await res.json();
        invalidateUpdatesCache();
        setStatus({
          type: 'success',
          message: data.message || (isEditMode ? 'Update erfolgreich aktualisiert!' : 'Update erfolgreich veröffentlicht!')
        });
        fetchUpdates();
        setTimeout(() => setView('list'), 1500);
      } else {
        const errorData = await res.json();
        setStatus({ type: 'error', message: errorData.detail || 'Fehler beim Veröffentlichen.' });
      }
    } catch (err) {
      setStatus({ type: 'error', message: 'Netzwerkfehler beim Veröffentlichen.' });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Möchtest du dieses Update wirklich löschen?')) return;

    try {
      const res = await apiClient.delete(`/admin/updates/${id}`);
      if (res.ok) {
        invalidateUpdatesCache();
        setUpdates(prev => prev.filter(u => u.id !== id));
      }
    } catch (err) {
      console.error('Delete failed:', err);
    }
  };

  const handleEdit = async (id: string) => {
    setLoading(true);
    try {
      const res = await apiClient.get(`/admin/updates/${id}`);
      if (res.ok) {
        const data = await res.json();

        let sDate = '';
        let sTime = '';
        if (data.scheduledDate) {
          const dt = new Date(data.scheduledDate);
          sDate = dt.toISOString().split('T')[0];
          sTime = dt.toTimeString().split(':').slice(0, 2).join(':');
        }

        setFormData({
          id: data.id,
          title: data.title || '',
          description: data.description || '',
          category: data.category || 'Features',
          illustration: data.illustration || 'dashboard',
          tags: data.tags?.join(', ') || '',
          detailHeadline: data.detailHeadline || '',
          detailIntro: data.detailIntro || '',
          sections: normalizeSections(data.sections),
          highlights: data.highlights?.join('\n') || '',
          closingSentence: data.closingSentence || 'Viel Spaß mit dem neuen Update!',
          scheduledDate: sDate,
          scheduledTime: sTime,
          date: data.date || '',
          isFeatured: data.isFeatured || false
        });
        setIsEditMode(true);
        setView('edit');
      }
    } catch (err) {
      console.error('Edit fetch failed:', err);
      alert('Fehler beim Laden der Update-Daten.');
    } finally {
      setLoading(false);
    }
  };

  const filteredUpdates = updates.filter(u =>
      u.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // --- Banner-style Illustrations for Preview ---
  const BannerBase = ({ children, className }: { children: React.ReactNode; className?: string }) => (
      <div className={cn("relative w-full h-full min-h-0 flex items-stretch overflow-hidden bg-[#0a0e1a]", className)}>
        <div className="absolute inset-0 opacity-[0.03]" style={{
          backgroundImage: 'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)',
          backgroundSize: '40px 40px'
        }} />
        {children}
      </div>
  );

  const DashboardBanner = () => (
      <BannerBase>
        <div className="relative z-10 flex flex-col justify-center px-3 sm:px-6 w-2/5">
          <div className="absolute inset-0 bg-gradient-to-r from-[#4b46c8]/10 to-transparent" />
          <div className="relative">
            <div className="text-[8px] font-bold text-[#7de3ff] uppercase tracking-[0.2em] mb-1">Astra Dashboard</div>
            <div className="font-black text-white text-xs leading-[1.1]">Server<br />verwaltung<br /><span className="text-[#7de3ff]">neu gedacht</span></div>
          </div>
        </div>
        <div className="relative w-3/5 flex items-center justify-center p-4">
          <LayoutDashboard className="w-9 h-9 sm:w-12 sm:h-12 text-[#4b46c8]/40" />
        </div>
      </BannerBase>
  );

  const DocumentationBanner = () => (
      <BannerBase>
        <div className="relative z-10 flex flex-col justify-center px-3 sm:px-6 w-2/5">
          <div className="absolute inset-0 bg-gradient-to-r from-[#7de3ff]/5 to-transparent" />
          <div className="relative">
            <div className="text-[8px] font-bold text-[#7de3ff] uppercase tracking-[0.2em] mb-1">Docs</div>
            <div className="text-xs font-black text-white leading-[1.1]">Anleitungen<br />&amp; <span className="text-[#7de3ff]">Referenz</span></div>
          </div>
        </div>
        <div className="relative w-3/5 flex items-center justify-center">
          <FileText className="w-9 h-9 sm:w-12 sm:h-12 text-[#7de3ff]/30" />
        </div>
      </BannerBase>
  );

  const StatusBanner = () => (
      <BannerBase>
        <div className="relative z-10 flex flex-col justify-center px-3 sm:px-6 w-2/5">
          <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/5 to-transparent" />
          <div className="relative">
            <div className="text-[8px] font-bold text-emerald-400 uppercase tracking-[0.2em] mb-1">Status</div>
            <div className="text-xs font-black text-white leading-[1.1]">System<br /><span className="text-emerald-400">Übersicht</span></div>
          </div>
        </div>
        <div className="relative w-3/5 flex items-center justify-center">
          <Activity className="w-9 h-9 sm:w-12 sm:h-12 text-emerald-400/30" />
        </div>
      </BannerBase>
  );

  const ModerationBanner = () => (
      <BannerBase className="bg-[#0a0510]">
        <div className="relative z-10 flex flex-col justify-center px-3 sm:px-6 w-2/5">
          <div className="absolute inset-0 bg-gradient-to-r from-red-500/10 to-transparent" />
          <div className="relative text-xs font-black text-white leading-[1.1]">Moderation<br />&amp; <span className="text-red-400">Schutz</span></div>
        </div>
        <div className="relative w-3/5 flex items-center justify-center">
          <ShieldCheck className="w-9 h-9 sm:w-12 sm:h-12 text-red-400/30" />
        </div>
      </BannerBase>
  );

  const FeaturesBanner = () => (
      <BannerBase className="bg-[#050a10]">
        <div className="relative z-10 flex flex-col justify-center px-3 sm:px-6 w-2/5">
          <div className="absolute inset-0 bg-gradient-to-r from-amber-500/10 to-transparent" />
          <div className="relative text-xs font-black text-white leading-[1.1]">Neue<br />Funktionen<br /><span className="text-amber-400">&amp; Power</span></div>
        </div>
        <div className="relative w-3/5 flex items-center justify-center">
          <Zap className="w-9 h-9 sm:w-12 sm:h-12 text-amber-400/30" />
        </div>
      </BannerBase>
  );

  const CommunityBanner = () => (
      <BannerBase className="bg-[#0a1005]">
        <div className="relative z-10 flex flex-col justify-center px-3 sm:px-6 w-2/5">
          <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/10 to-transparent" />
          <div className="relative text-xs font-black text-white leading-[1.1]">Community<br />&amp; <span className="text-emerald-400">Interaktion</span></div>
        </div>
        <div className="relative w-3/5 flex items-center justify-center">
          <Users className="w-9 h-9 sm:w-12 sm:h-12 text-emerald-400/30" />
        </div>
      </BannerBase>
  );

  const EconomyBanner = () => (
      <BannerBase className="bg-[#100e05]">
        <div className="relative z-10 flex flex-col justify-center px-3 sm:px-6 w-2/5">
          <div className="absolute inset-0 bg-gradient-to-r from-yellow-500/10 to-transparent" />
          <div className="relative text-xs font-black text-white leading-[1.1]">Economy<br />&amp; <span className="text-yellow-500">System</span></div>
        </div>
        <div className="relative w-3/5 flex items-center justify-center">
          <Coins className="w-9 h-9 sm:w-12 sm:h-12 text-yellow-500/30" />
        </div>
      </BannerBase>
  );

  const AutomationBanner = () => (
      <BannerBase className="bg-[#050e10]">
        <div className="relative z-10 flex flex-col justify-center px-3 sm:px-6 w-2/5">
          <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/10 to-transparent" />
          <div className="relative text-xs font-black text-white leading-[1.1]">Automation<br /><span className="text-cyan-400">pur</span></div>
        </div>
        <div className="relative w-3/5 flex items-center justify-center">
          <Package className="w-9 h-9 sm:w-12 sm:h-12 text-cyan-400/30" />
        </div>
      </BannerBase>
  );

  const TicketsBanner = () => (
      <BannerBase className="bg-[#0e0510]">
        <div className="relative z-10 flex flex-col justify-center px-3 sm:px-6 w-2/5">
          <div className="absolute inset-0 bg-gradient-to-r from-purple-500/10 to-transparent" />
          <div className="relative text-xs font-black text-white leading-[1.1]">Ticket-<br /><span className="text-purple-400">System</span></div>
        </div>
        <div className="relative w-3/5 flex items-center justify-center">
          <Ticket className="w-9 h-9 sm:w-12 sm:h-12 text-purple-400/30" />
        </div>
      </BannerBase>
  );

  const BackupsBanner = () => (
      <BannerBase className="bg-[#05100e]">
        <div className="relative z-10 flex flex-col justify-center px-3 sm:px-6 w-2/5">
          <div className="absolute inset-0 bg-gradient-to-r from-teal-500/10 to-transparent" />
          <div className="relative text-xs font-black text-white leading-[1.1]">Backups<br />&amp; <span className="text-teal-400">Safety</span></div>
        </div>
        <div className="relative w-3/5 flex items-center justify-center">
          <History className="w-9 h-9 sm:w-12 sm:h-12 text-teal-400/30" />
        </div>
      </BannerBase>
  );

  const GamesBanner = () => (
      <BannerBase className="bg-[#100505]">
        <div className="relative z-10 flex flex-col justify-center px-3 sm:px-6 w-2/5">
          <div className="absolute inset-0 bg-gradient-to-r from-rose-500/10 to-transparent" />
          <div className="relative text-xs font-black text-white leading-[1.1]">Spiele<br />&amp; <span className="text-rose-400">Fun</span></div>
        </div>
        <div className="relative w-3/5 flex items-center justify-center">
          <Gamepad2 className="w-9 h-9 sm:w-12 sm:h-12 text-rose-400/30" />
        </div>
      </BannerBase>
  );

  const UpdateIllustrationBanner = () => (
      <BannerBase className="bg-[#050510]">
        <div className="relative z-10 flex flex-col justify-center px-3 sm:px-6 w-2/5">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 to-transparent" />
          <div className="relative text-xs font-black text-white leading-[1.1]">System<br /><span className="text-blue-400">Updates</span></div>
        </div>
        <div className="relative w-3/5 flex items-center justify-center">
          <Package className="w-9 h-9 sm:w-12 sm:h-12 text-blue-400/30" />
        </div>
      </BannerBase>
  );

  const getIllustration = (type: string) => {
    switch (type) {
      case 'dashboard': return <DashboardBanner />;
      case 'documentation': return <DocumentationBanner />;
      case 'status': return <StatusBanner />;
      case 'moderation': return <ModerationBanner />;
      case 'features': return <FeaturesBanner />;
      case 'community': return <CommunityBanner />;
      case 'economy': return <EconomyBanner />;
      case 'automation': return <AutomationBanner />;
      case 'ticketsystem': return <TicketsBanner />;
      case 'backups': return <BackupsBanner />;
      case 'spiele': return <GamesBanner />;
      case 'update': return <UpdateIllustrationBanner />;
      default: return <DashboardBanner />;
    }
  };

  return (
      <div className="min-h-full text-white">
        <main className="w-full max-w-[1320px] mx-auto py-5 sm:py-8 px-3 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 sm:gap-6 mb-6 sm:mb-10">
            <div>
              <h1 className="text-3xl sm:text-4xl font-black text-white flex items-center gap-3">
                <Sparkles className="text-[#4b46c8] w-8 h-8" />
                Update Manager
              </h1>
              <p className="text-[#8f97b6] mt-2">Verwalte die Update-Beiträge für Astra.</p>
            </div>

            {view === 'list' ? (
                <button
                    onClick={() => {
                      setFormData({
                        id: '', title: '', description: '', category: 'Features', illustration: 'dashboard',
                        tags: 'Update, Neu', detailHeadline: '', detailIntro: '',
                        sections: [{ title: 'Was ist neu?', content: '', list: [] }],
                        highlights: '', closingSentence: 'Viel Spaß mit dem neuen Update!'
                      });
                      setIsEditMode(false);
                      setView('edit');
                    }}
                    className="flex items-center gap-2 px-6 py-3 bg-[#4b46c8] hover:bg-[#5f58d8] text-white rounded-xl font-bold transition-all shadow-lg shadow-[#4b46c8]/20"
                >
                  <Plus className="w-5 h-5" /> Neues Update
                </button>
            ) : (
                <div className="flex items-center gap-3">
                  <button
                      onClick={() => setView('list')}
                      className="flex items-center gap-2 px-4 py-2 text-[#8f97b6] hover:text-white transition-colors"
                  >
                    <ArrowLeft className="w-4 h-4" /> Abbrechen
                  </button>
                  <div className="flex items-center gap-2 bg-[#11182b] p-1 rounded-lg border border-[#2a2f45]">
                    <button
                        onClick={() => setActiveTab('edit')}
                        className={cn(
                            "flex items-center gap-2 px-4 py-2 rounded-md text-sm font-bold transition-all",
                            activeTab === 'edit' ? "bg-[#4b46c8] text-white" : "text-[#5e6684] hover:text-white"
                        )}
                    >
                      <Type className="w-4 h-4" /> Editor
                    </button>
                    <button
                        onClick={() => setActiveTab('preview')}
                        className={cn(
                            "flex items-center gap-2 px-4 py-2 rounded-md text-sm font-bold transition-all",
                            activeTab === 'preview' ? "bg-[#4b46c8] text-white" : "text-[#5e6684] hover:text-white"
                        )}
                    >
                      <Eye className="w-4 h-4" /> Vorschau
                    </button>
                  </div>
                </div>
            )}
          </div>

          {status && (
              <div className={cn(
                  "mb-8 p-4 rounded-xl border flex items-center gap-3",
                  status.type === 'success' ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400" : "bg-red-500/10 border-red-500/20 text-red-400"
              )}>
                {status.type === 'success' ? <CheckCircle2 className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
                <span className="font-medium">{status.message}</span>
              </div>
          )}

          {view === 'list' ? (
              <div className="space-y-6">
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#5e6684]" />
                  <input
                      type="text"
                      placeholder="Updates suchen..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full bg-[#11182b]/60 border border-[#2a2f45] rounded-xl pl-12 pr-4 py-4 text-white focus:border-[#4b46c8] outline-none transition-all"
                  />
                </div>

                <div className="grid gap-4">
                  {filteredUpdates.length > 0 ? (
                      filteredUpdates.map((u) => (
                          <div key={u.id} className="group bg-[#11182b]/40 border border-[#2a2f45] rounded-xl p-5 flex items-center justify-between hover:border-[#4b46c8]/40 transition-all">
                            <div className="flex items-center gap-4">
                              <div className="w-9 h-9 sm:w-12 sm:h-12 bg-[#4b46c8]/10 rounded-lg flex items-center justify-center">
                                <FileText className="w-6 h-6 text-[#4b46c8]" />
                              </div>
                              <div>
                                <h3 className="font-bold text-white group-hover:text-[#7de3ff] transition-colors flex items-center gap-2">
                                  {u.title}
                                  {u.isFeatured && (
                                      <div className="px-1.5 py-0.5 bg-yellow-400/10 border border-yellow-400/20 rounded flex items-center gap-1" title="Hervorgehoben">
                                        <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
                                        <span className="text-[8px] font-black text-yellow-400 uppercase">Hervorgehoben</span>
                                      </div>
                                  )}
                                </h3>
                                <p className="text-xs text-[#5e6684] mt-1 flex items-center gap-2">
                                  ID: <span className="text-[#8f97b6]">{u.id}</span>
                                  {u.date && <>• <span>{u.date}</span></>}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <Link to={`/updates/${u.id}`} target="_blank" className="p-2 text-[#5e6684] hover:text-white hover:bg-white/5 rounded-lg transition-all" title="Ansehen">
                                <Eye className="w-5 h-5" />
                              </Link>
                              <button onClick={() => handleEdit(u.id)} className="p-2 text-[#5e6684] hover:text-white hover:bg-white/5 rounded-lg transition-all" title="Bearbeiten">
                                <Edit2 className="w-5 h-5" />
                              </button>
                              <button onClick={() => handleDelete(u.id)} className="p-2 text-[#5e6684] hover:text-red-400 hover:bg-red-400/5 rounded-lg transition-all" title="Löschen">
                                <Trash2 className="w-5 h-5" />
                              </button>
                            </div>
                          </div>
                      ))
                  ) : (
                      <div className="text-center py-20 bg-[#11182b]/20 rounded-2xl border border-dashed border-[#2a2f45]">
                        <List className="w-9 h-9 sm:w-12 sm:h-12 text-[#2a2f45] mx-auto mb-4" />
                        <p className="text-[#5e6684]">Keine Updates gefunden.</p>
                      </div>
                  )}
                </div>
              </div>
          ) : activeTab === 'preview' ? (
              <div className="w-full max-w-[1040px] mx-auto space-y-5 sm:space-y-8">
                {formData.isFeatured && (
                    <div className="relative bg-[#11182b]/60 border-2 border-yellow-400/30 rounded-2xl overflow-hidden shadow-[0_0_40px_rgba(234,179,8,0.1)]">
                      <div className="absolute inset-0 bg-gradient-to-br from-yellow-400/5 via-transparent to-[#4b46c8]/5 pointer-events-none" />
                      <div className="relative w-full aspect-[16/5] min-h-[150px] sm:min-h-[190px] overflow-hidden">
                        <div className="absolute inset-0">
                          {getIllustration(formData.illustration)}
                        </div>
                      </div>
                      <div className="relative p-4 sm:p-6 lg:p-8">
                        <div className="flex items-center gap-3 mb-3">
                          <span className="px-3 py-1 rounded-full text-[10px] font-bold bg-[#4b46c8] text-white uppercase tracking-widest">Featured</span>
                          <span className="text-xs text-[#5e6684] font-medium">{formData.date || 'Vorschau Datum'}</span>
                        </div>
                        <h2 className="text-2xl sm:text-4xl font-black text-white mb-3 leading-tight">{formData.title || 'Deine Überschrift'}</h2>
                        <p className="text-[#7de3ff]/80 text-sm sm:text-base font-medium mb-2">Die Verwaltung deines Discord-Servers. Neu gedacht.</p>
                        <p className="text-[#9fa8c8] text-sm sm:text-base leading-relaxed mb-5 line-clamp-3">{formData.description || 'Kurzbeschreibung...'}</p>
                        <div className="inline-flex items-center gap-2 text-[#7de3ff] font-bold text-sm">
                          Mehr erfahren
                          <ArrowRight className="w-4 h-4" />
                        </div>
                      </div>
                    </div>
                )}
                <div className={cn("bg-[#11182b]/60 rounded-2xl overflow-hidden shadow-2xl", formData.isFeatured ? "border-2 border-yellow-400/20" : "border border-[#2a2f45]")}>
                  <div className="relative w-full aspect-[16/5] min-h-[150px] sm:min-h-[210px] overflow-hidden">
                    {getIllustration(formData.illustration)}
                  </div>
                  <div className="p-5 sm:p-8 lg:p-12">
                    <div className="flex items-center gap-4 mb-6 flex-wrap">
                      <span className="px-3 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase border bg-[#4b46c8]/10 text-[#7de3ff] border-[#4b46c8]/20">{formData.category}</span>
                      {formData.isFeatured && (
                          <span className="px-3 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase border bg-yellow-500/10 text-yellow-400 border-yellow-500/20 flex items-center gap-1.5">
                            <Star className="w-3 h-3 fill-yellow-400" /> Hervorgehoben
                          </span>
                      )}
                      <div className="flex items-center gap-1.5 text-xs text-[#5e6684] font-medium"><Calendar className="w-3.5 h-3.5" /> Vorschau Datum</div>
                    </div>
                    <h1 className="text-3xl sm:text-5xl font-black text-white mb-6 leading-tight">{formData.detailHeadline || formData.title || 'Deine Überschrift'}</h1>
                    <p className="text-lg text-[#b4bbd6] leading-relaxed mb-8">{formData.detailIntro || formData.description || 'Einleitungstext...'}</p>
                    <div className="w-16 h-px bg-gradient-to-r from-[#4b46c8] to-[#7de3ff] mb-12" />
                    <div className="space-y-8 sm:space-y-12">
                      {formData.sections.map((s, i) => (
                          <div key={i} className="space-y-4">
                            <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                              <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-[#4b46c8] text-white text-xs font-black">{i+1}</span>
                              {s.title}
                            </h2>
                            <div className="text-[#9fa8c8] text-lg leading-relaxed pl-11">
                              <p>{s.content}</p>
                              {(Array.isArray(s.list) ? s.list : []).length > 0 && (
                                  <ul className="space-y-2 mt-4">
                                    {(Array.isArray(s.list) ? s.list : []).map((li, j) => (
                                        <li key={j} className="flex items-start gap-3">
                                          <div className="mt-2.5 w-1.5 h-1.5 rounded-full bg-[#7de3ff] flex-shrink-0" />
                                          <span className="text-[#d7ddf2]">{li}</span>
                                        </li>
                                    ))}
                                  </ul>
                              )}
                            </div>
                          </div>
                      ))}
                    </div>
                    {formData.highlights.trim() && (
                        <div className="mt-16 p-8 bg-[#0a0e1a] border border-[#2a2f45] rounded-xl">
                          <h3 className="text-sm font-black text-white mb-6 uppercase tracking-widest flex items-center gap-2"><Sparkles className="w-4 h-4 text-[#7de3ff]" /> Highlights</h3>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {formData.highlights.split('\n').map((h, i) => (
                                <div key={i} className="flex items-start gap-3">
                                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                                  <span className="text-[#d7ddf2]">{h}</span>
                                </div>
                            ))}
                          </div>
                        </div>
                    )}
                    <div className="mt-12 pt-8 border-t border-[#2a2f45]">
                      <p className="text-lg text-[#b4bbd6] italic">„{formData.closingSentence}"</p>
                      <div className="mt-3 text-[#5e6684] font-bold uppercase tracking-widest text-xs">— Astra Developer</div>
                    </div>
                  </div>
                </div>
                <div className="flex justify-center">
                  <button onClick={() => setActiveTab('edit')} className="flex items-center gap-2 text-[#4b46c8] hover:text-[#7de3ff] font-bold transition-colors">
                    <Edit2 className="w-4 h-4" /> Zurück zum Editor
                  </button>
                </div>
              </div>
          ) : (
              <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] xl:grid-cols-[minmax(0,1fr)_350px] gap-5 sm:gap-8 items-start">
                {/* Left Column: Form */}
                <div className="min-w-0 space-y-5 sm:space-y-8">
                  <section className="bg-[#11182b]/60 border border-[#2a2f45] rounded-2xl p-4 sm:p-6 lg:p-8">
                    <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                      <Layout className="w-5 h-5 text-[#7de3ff]" />
                      Basis-Informationen
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-[#5e6684] uppercase tracking-[0.2em] ml-1">Titel des Updates</label>
                        <input
                            type="text" name="title" value={formData.title} onChange={handleInputChange}
                            placeholder="z.B. Das neue Dashboard ist da!"
                            className="w-full bg-[#0a0e1a] border border-[#2a2f45] rounded-xl px-4 py-3.5 text-white focus:border-[#4b46c8] focus:ring-2 focus:ring-[#4b46c8]/20 outline-none transition-all placeholder:text-[#3f455d]"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-[#5e6684] uppercase tracking-[0.2em] ml-1">Eindeutige ID (URL-Slug)</label>
                        <input
                            type="text" name="id" value={formData.id} onChange={handleInputChange}
                            placeholder="neues-dashboard"
                            className="w-full bg-[#0a0e1a] border border-[#2a2f45] rounded-xl px-4 py-3.5 text-white focus:border-[#4b46c8] focus:ring-2 focus:ring-[#4b46c8]/20 outline-none transition-all placeholder:text-[#3f455d]"
                        />
                      </div>
                      <div className="md:col-span-2 space-y-2">
                        <label className="text-[10px] font-black text-[#5e6684] uppercase tracking-[0.2em] ml-1">Kurzbeschreibung (für die Karte)</label>
                        <textarea
                            data-autogrow
                            name="description" value={formData.description} onChange={handleInputChange}
                            rows={2} placeholder="Eine kurze Zusammenfassung für die Übersichtskarte..."
                            className="w-full bg-[#0a0e1a] border border-[#2a2f45] rounded-xl px-4 py-3.5 text-white focus:border-[#4b46c8] focus:ring-2 focus:ring-[#4b46c8]/20 outline-none transition-all resize-none placeholder:text-[#3f455d] overflow-hidden min-h-[70px]"
                            onInput={(e) => {
                              const target = e.target as HTMLTextAreaElement;
                              target.style.height = 'auto';
                              target.style.height = `${target.scrollHeight}px`;
                            }}
                        />
                      </div>
                      <div className="space-y-4">
                        <label className="text-xs font-black text-[#5e6684] uppercase tracking-widest block">Kategorie</label>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                          {CATEGORIES.map(c => (
                              <button
                                  key={c}
                                  type="button"
                                  onClick={() => setFormData(prev => ({ ...prev, category: c }))}
                                  className={cn(
                                      "px-3 py-2 rounded-lg border text-[10px] font-black uppercase tracking-wider transition-all",
                                      formData.category === c
                                          ? "bg-[#4b46c8] border-[#4b46c8] text-white shadow-lg shadow-[#4b46c8]/20"
                                          : "bg-[#0a0e1a] border-[#2a2f45] text-[#5e6684] hover:border-[#4b46c8]/40 hover:text-[#8f97b6]"
                                  )}
                              >
                                {c}
                              </button>
                          ))}
                        </div>
                      </div>
                      <div className="md:col-span-2 min-w-0 space-y-3 sm:space-y-4">
                        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-1">
                          <div>
                            <label className="text-xs font-black text-[#5e6684] uppercase tracking-widest block">Illustration</label>
                            <p className="text-xs text-[#5e6684] mt-1">Wähle das Titelbild für deinen Update-Beitrag.</p>
                          </div>
                          <span className="text-[11px] text-[#7de3ff] font-semibold">Ausgewählt: {formData.illustration.replace(/-/g, ' ')}</span>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3">
                          {ILLUSTRATIONS.map(ill => (
                              <button
                                  key={ill}
                                  type="button"
                                  onClick={() => setFormData(prev => ({ ...prev, illustration: ill }))}
                                  className={cn(
                                      "group min-w-0 flex flex-col gap-2 p-2 sm:p-2.5 rounded-xl border text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7de3ff]",
                                      formData.illustration === ill
                                          ? "bg-[#4b46c8]/10 border-[#4b46c8] text-white shadow-lg shadow-[#4b46c8]/10"
                                          : "bg-[#0a0e1a] border-[#2a2f45] text-[#8f97b6] hover:border-[#4b46c8]/50"
                                  )}
                              >
                                <div className="relative w-full aspect-video rounded-lg bg-[#11182b] overflow-hidden ring-1 ring-white/5">
                                  <div className="absolute inset-0">
                                    {getIllustration(ill)}
                                  </div>
                                  {formData.illustration === ill && (
                                      <div className="absolute right-2 top-2 z-20 rounded-full bg-[#4b46c8] p-1 shadow-lg">
                                        <CheckCircle2 className="w-3.5 h-3.5 text-white" />
                                      </div>
                                  )}
                                </div>
                                <span className="w-full text-[10px] sm:text-[11px] font-bold uppercase tracking-tight truncate">{ill.replace(/-/g, ' ')}</span>
                              </button>
                          ))}
                        </div>
                      </div>

                      <div className="md:col-span-2 pt-4 border-t border-[#2a2f45] space-y-4">
                        <h3 className="text-sm font-bold text-white flex items-center gap-2">
                          <Clock className="w-4 h-4 text-[#4b46c8]" />
                          Veröffentlichung planen (Optional)
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <label className="text-[10px] font-black text-[#5e6684] uppercase tracking-widest">Datum</label>
                            <input
                                type="date" name="scheduledDate" value={formData.scheduledDate} onChange={handleInputChange}
                                className="w-full bg-[#0a0e1a] border border-[#2a2f45] rounded-lg px-4 py-2.5 text-sm text-white focus:border-[#4b46c8] outline-none transition-colors [color-scheme:dark]"
                            />
                          </div>
                          <div className="space-y-2">
                            <label className="text-[10px] font-black text-[#5e6684] uppercase tracking-widest">Uhrzeit</label>
                            <input
                                type="time" name="scheduledTime" value={formData.scheduledTime} onChange={handleInputChange}
                                className="w-full bg-[#0a0e1a] border border-[#2a2f45] rounded-lg px-4 py-2.5 text-sm text-white focus:border-[#4b46c8] outline-none transition-colors [color-scheme:dark]"
                            />
                          </div>
                        </div>
                        <p className="text-[10px] text-[#5e6684] italic">Wenn leer, wird das Update sofort veröffentlicht.</p>
                      </div>
                    </div>
                  </section>

                  <section className="bg-[#11182b]/60 border border-[#2a2f45] rounded-2xl p-4 sm:p-6 lg:p-8">
                    <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                      <FileText className="w-5 h-5 text-[#7de3ff]" />
                      Inhalt Details
                    </h2>

                    <div className="space-y-6">
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-[#5e6684] uppercase tracking-[0.2em] ml-1">Detail Überschrift (Groß)</label>
                        <input
                            type="text" name="detailHeadline" value={formData.detailHeadline} onChange={handleInputChange}
                            placeholder="Die große Überschrift im Artikel..."
                            className="w-full bg-[#0a0e1a] border border-[#2a2f45] rounded-xl px-4 py-3.5 text-white focus:border-[#4b46c8] focus:ring-2 focus:ring-[#4b46c8]/20 outline-none transition-all placeholder:text-[#3f455d]"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-[#5e6684] uppercase tracking-[0.2em] ml-1">Einleitung (Intro)</label>
                        <textarea
                            data-autogrow
                            name="detailIntro" value={formData.detailIntro} onChange={handleInputChange}
                            rows={3} placeholder="Ein längerer Einleitungstext..."
                            className="w-full bg-[#0a0e1a] border border-[#2a2f45] rounded-xl px-4 py-3.5 text-white focus:border-[#4b46c8] focus:ring-2 focus:ring-[#4b46c8]/20 outline-none transition-all resize-none placeholder:text-[#3f455d] overflow-hidden min-h-[90px]"
                            onInput={(e) => {
                              const target = e.target as HTMLTextAreaElement;
                              target.style.height = 'auto';
                              target.style.height = `${target.scrollHeight}px`;
                            }}
                        />
                      </div>

                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <label className="text-xs font-black text-[#5e6684] uppercase tracking-widest">Sektionen</label>
                          <button
                              type="button" onClick={addSection}
                              className="text-xs font-bold text-[#4b46c8] hover:text-[#7de3ff] flex items-center gap-1 transition-colors"
                          >
                            <Plus className="w-3 h-3" /> Sektion hinzufügen
                          </button>
                        </div>

                        {formData.sections.map((section, idx) => (
                            <div key={idx} className="relative p-4 bg-[#0a0e1a] border border-[#2a2f45] rounded-xl space-y-4">
                              <button
                                  type="button" onClick={() => removeSection(idx)}
                                  className="absolute top-4 right-4 text-[#5e6684] hover:text-red-400 transition-colors"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>

                              <div className="space-y-2">
                                <input
                                    type="text" value={section.title} onChange={(e) => handleSectionChange(idx, 'title', e.target.value)}
                                    placeholder="Sektion Titel"
                                    className="w-full bg-transparent border-b border-[#2a2f45] py-1 text-lg font-bold text-white focus:border-[#4b46c8] outline-none transition-colors"
                                />
                              </div>
                              <div className="space-y-2">
                          <textarea
                              data-autogrow
                              value={section.content} onChange={(e) => handleSectionChange(idx, 'content', e.target.value)}
                              rows={3} placeholder="Sektion Inhalt..."
                              className="w-full bg-[#11182b] border border-[#2a2f45] rounded-lg px-3 py-2.5 text-sm text-[#9fa8c8] focus:border-[#4b46c8] outline-none transition-colors resize-none overflow-hidden min-h-[80px]"
                              onFocus={(e) => {
                                e.target.style.height = 'inherit';
                                e.target.style.height = `${e.target.scrollHeight}px`;
                              }}
                              onInput={(e) => {
                                const target = e.target as HTMLTextAreaElement;
                                target.style.height = 'inherit';
                                target.style.height = `${target.scrollHeight}px`;
                              }}
                          />
                              </div>
                              <div className="space-y-2">
                                <label className="text-[10px] font-black text-[#5e6684] uppercase tracking-widest">Liste (pro Zeile ein Punkt)</label>
                                <textarea
                                    data-autogrow
                                    value={(Array.isArray(section.list) ? section.list : []).join('\n')} onChange={(e) => handleSectionChange(idx, 'list', e.target.value)}
                                    rows={2} placeholder="Punkt 1\nPunkt 2..."
                                    className="w-full bg-[#11182b] border border-[#2a2f45] rounded-lg px-3 py-2.5 text-sm text-[#9fa8c8] focus:border-[#4b46c8] outline-none transition-colors resize-none overflow-hidden min-h-[60px]"
                                    onFocus={(e) => {
                                      e.target.style.height = 'inherit';
                                      e.target.style.height = `${e.target.scrollHeight}px`;
                                    }}
                                    onInput={(e) => {
                                      const target = e.target as HTMLTextAreaElement;
                                      target.style.height = 'inherit';
                                      target.style.height = `${target.scrollHeight}px`;
                                    }}
                                />
                              </div>
                            </div>
                        ))}
                      </div>
                    </div>
                  </section>

                  <section className="bg-[#11182b]/60 border border-[#2a2f45] rounded-2xl p-4 sm:p-6 lg:p-8">
                    <div className="space-y-6">
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <label className="text-xs font-black text-[#5e6684] uppercase tracking-widest">Highlights</label>
                          <button
                              type="button" onClick={addHighlight}
                              className="text-xs font-bold text-[#4b46c8] hover:text-[#7de3ff] flex items-center gap-1 transition-colors"
                          >
                            <Plus className="w-3 h-3" /> Highlight hinzufügen
                          </button>
                        </div>

                        <div className="space-y-4">
                          {formData.highlights.split('\n').filter((h, i, arr) => h !== '' || i === arr.length - 1).map((h, i) => (
                              <div key={i} className="group relative">
                                <div className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center gap-3">
                                  <div className="w-6 h-6 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
                                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                                  </div>
                                </div>
                                <input
                                    type="text"
                                    value={h}
                                    onChange={(e) => handleHighlightChange(i, e.target.value)}
                                    placeholder="Wichtiges Feature oder Änderung..."
                                    className="w-full bg-[#0a0e1a] border border-[#2a2f45] rounded-xl pl-14 pr-12 py-4 text-white focus:border-[#4b46c8] focus:bg-[#4b46c8]/5 outline-none transition-all"
                                />
                                <button
                                    type="button" onClick={() => removeHighlight(i)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 p-2 text-[#5e6684] hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all"
                                >
                                  <X className="w-5 h-5" />
                                </button>
                              </div>
                          ))}
                          {(!formData.highlights || formData.highlights.split('\n').filter(h => h.trim()).length === 0) && (
                              <div className="text-center py-8 border-2 border-dashed border-[#2a2f45] rounded-xl">
                                <p className="text-sm text-[#5e6684]">Noch keine Highlights hinzugefügt.</p>
                                <button type="button" onClick={addHighlight} className="mt-2 text-[#4b46c8] hover:text-[#7de3ff] font-bold text-xs">Erstes Highlight erstellen</button>
                              </div>
                          )}
                        </div>
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-[#5e6684] uppercase tracking-[0.2em] ml-1">Abschlusssatz</label>
                        <input
                            type="text" name="closingSentence" value={formData.closingSentence} onChange={handleInputChange}
                            className="w-full bg-[#0a0e1a] border border-[#2a2f45] rounded-xl px-4 py-3.5 text-white focus:border-[#4b46c8] focus:ring-2 focus:ring-[#4b46c8]/20 outline-none transition-all"
                        />
                      </div>
                    </div>
                  </section>

                  <button
                      onClick={handleSubmit}
                      disabled={loading}
                      className="w-full flex items-center justify-center gap-3 py-5 bg-[#4b46c8] hover:bg-[#5f58d8] disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-2xl font-black text-lg transition-all shadow-xl shadow-[#4b46c8]/25 group"
                  >
                    {loading ? (
                        isEditMode ? 'Wird gespeichert...' : 'Wird veröffentlicht...'
                    ) : (
                        <>
                          <Save className="w-6 h-6 group-hover:scale-110 transition-transform" />
                          {isEditMode ? 'Änderungen speichern' : 'Update veröffentlichen'}
                        </>
                    )}
                  </button>
                </div>

                {/* Right Column: Settings & Meta */}
                <div className="w-full min-w-0 space-y-5 lg:sticky lg:top-6">
                  <section className="bg-[#11182b]/60 border border-[#2a2f45] rounded-2xl p-6">
                    <h3 className="text-sm font-black text-white mb-4 uppercase tracking-widest flex items-center gap-2">
                      <Tag className="w-4 h-4 text-[#4b46c8]" />
                      Metadaten
                    </h3>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between p-3 bg-[#0a0e1a] border border-[#2a2f45] rounded-xl">
                        <div className="flex items-center gap-3">
                          <Star className={`w-5 h-5 ${formData.isFeatured ? 'text-yellow-400 fill-yellow-400' : 'text-[#5e6684]'}`} />
                          <div>
                            <p className="text-[11px] font-black text-white uppercase tracking-wider">Hervorheben</p>
                            <p className="text-[10px] text-[#5e6684]">Update ganz oben anzeigen</p>
                          </div>
                        </div>
                        <button
                            type="button"
                            onClick={() => setFormData({ ...formData, isFeatured: !formData.isFeatured })}
                            className={`w-10 h-5 rounded-full relative transition-colors ${formData.isFeatured ? 'bg-[#4b46c8]' : 'bg-[#1a1f2e]'}`}
                        >
                          <div className={`absolute top-1 w-3 h-3 rounded-full bg-white transition-all ${formData.isFeatured ? 'right-1' : 'left-1'}`} />
                        </button>
                      </div>

                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-[#5e6684] uppercase tracking-widest">Tags (kommagetrennt)</label>
                        <input
                            type="text" name="tags" value={formData.tags} onChange={handleInputChange}
                            placeholder="Neu, Update, Dashboard"
                            className="w-full bg-[#0a0e1a] border border-[#2a2f45] rounded-lg px-3 py-2 text-sm text-white focus:border-[#4b46c8] outline-none transition-colors"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-[#5e6684] uppercase tracking-widest">Anzeigedatum (z.B. 21. Dez 2026)</label>
                        <input
                            type="text" name="date" value={formData.date} onChange={handleInputChange}
                            placeholder="Wird automatisch gesetzt wenn leer"
                            className="w-full bg-[#0a0e1a] border border-[#2a2f45] rounded-lg px-3 py-2 text-sm text-white focus:border-[#4b46c8] outline-none transition-colors"
                        />
                      </div>
                    </div>
                  </section>

                  <div className="p-6 bg-[#4b46c8]/5 border border-[#4b46c8]/10 rounded-2xl flex items-start gap-3">
                    <Info className="w-5 h-5 text-[#4b46c8] shrink-0 mt-0.5" />
                    <p className="text-xs text-[#8f97b6] leading-relaxed italic">
                      Tipp: Die ID wird automatisch aus dem Titel generiert, kann aber manuell angepasst werden. Diese ID bestimmt die URL des Beitrags.
                    </p>
                  </div>
                </div>
              </div>
          )}
        </main>
      </div>
  );
};
