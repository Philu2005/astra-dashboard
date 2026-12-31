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
  Search,
  ArrowLeft,
  Tag,
  Clock,
  Star,
  X,
  Info
} from 'lucide-react';
import { apiClient } from '@/lib/api-client';
import { cn } from '@/lib/utils';
import { invalidateUpdatesCache } from '@/services/updates-api';
import { renderUpdateIllustration } from '@/components/updates/UpdateIllustrations';
import { UpdateFeaturedCard, UpdateGridCard } from '@/components/updates/UpdateCards';
import type { UpdateCategory, UpdateEntry } from '@/data/updates/types';
import { UpdateDetailArticle } from '@/pages/UpdateDetailPage';

import { MiniLoader } from '@/components/ui/MiniLoader';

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
  const MIN_LOADING_MS = 550;
  const [view, setView] = useState<'list' | 'edit'>('list');
  const [updates, setUpdates] = useState<UpdateListItem[]>([]);
  const [loadingList, setLoadingList] = useState(false);
  const [loadingEdit, setLoadingEdit] = useState(false);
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
  const [editingUpdateId, setEditingUpdateId] = useState<string>('');

  // Auto-resize all textareas when form data changes (e.g. after loading an update)
  useEffect(() => {
    const textareas = document.querySelectorAll<HTMLTextAreaElement>('textarea[data-autogrow]');
    textareas.forEach(ta => {
      ta.style.height = 'auto';
      ta.style.height = `${ta.scrollHeight}px`;
    });
  }, [formData, activeTab]);

  const fetchUpdates = async () => {
    const startedAt = Date.now();
    setLoadingList(true);
    try {
      const res = await apiClient.get('/admin/updates');
      if (res.ok) {
        const data = await res.json();
        setUpdates(data);
      }
    } catch (err) {
      console.error('Failed to fetch updates:', err);
    } finally {
      const elapsed = Date.now() - startedAt;
      const remaining = Math.max(0, MIN_LOADING_MS - elapsed);
      if (remaining > 0) {
        await new Promise(resolve => setTimeout(resolve, remaining));
      }
      setLoadingList(false);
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
      const isEditing = Boolean(editingUpdateId);
      const scheduledIso = formData.scheduledDate && formData.scheduledTime
          ? `${formData.scheduledDate}T${formData.scheduledTime}:00`
          : undefined;

      const payload = {
        ...formData,
        id: formData.id,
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

      let res: Response;
      if (isEditing) {
        res = await apiClient.put(`/admin/updates/${editingUpdateId}`, payload);

        // Backward-compatibility fallback:
        // Some deployed environments may still run a backend/proxy that does not
        // allow PUT on this route yet (HTTP 405). In that case, retry with POST
        // so legacy "POST updates existing id" behavior can still update entries.
        if (res.status === 405) {
          res = await apiClient.post('/admin/updates', payload);
        }
      } else {
        res = await apiClient.post('/admin/updates', payload);
      }
      if (res.ok) {
        const data = await res.json();
        invalidateUpdatesCache();
        setStatus({
          type: 'success',
          message: data.message || (isEditing ? 'Update erfolgreich aktualisiert!' : 'Update erfolgreich veröffentlicht!')
        });
        fetchUpdates();
        if (isEditing) {
          setEditingUpdateId('');
          setIsEditMode(false);
        }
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
    setLoadingEdit(true);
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
        setEditingUpdateId(data.id || id);
        setIsEditMode(true);
        setActiveTab('edit');
        setView('edit');
      }
    } catch (err) {
      console.error('Edit fetch failed:', err);
      alert('Fehler beim Laden der Update-Daten.');
    } finally {
      setLoadingEdit(false);
    }
  };

  const filteredUpdates = updates.filter(u =>
      u.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getIllustration = (type: string, isFeatured = false) => renderUpdateIllustration(type, isFeatured);

  const previewHighlights = formData.highlights
      .split('\n')
      .map((highlight) => highlight.trim())
      .filter((highlight) => highlight.length > 0);

  const estimatedReadTime = (() => {
    const words = [
      formData.title,
      formData.description,
      formData.detailHeadline,
      formData.detailIntro,
      formData.closingSentence,
      ...formData.sections.map((section) => `${section.title} ${section.content} ${(section.list || []).join(' ')}`),
      ...previewHighlights
    ]
        .join(' ')
        .trim()
        .split(/\s+/)
        .filter(Boolean).length;

    const minutes = Math.max(1, Math.ceil(words / 200));
    return `${minutes} Min. Lesezeit`;
  })();

  const previewEntry: UpdateEntry = {
    id: formData.id || 'preview-update',
    title: formData.title || 'Deine Überschrift',
    description: formData.description || 'Kurzbeschreibung...',
    category: formData.category as UpdateCategory,
    date: formData.date || 'Vorschau Datum',
    illustration: formData.illustration,
    isFeatured: formData.isFeatured,
    tags: formData.tags.split(',').map((tag) => tag.trim()).filter((tag) => tag.length > 0),
    detailHeadline: formData.detailHeadline || formData.title || 'Detailüberschrift',
    detailIntro: formData.detailIntro || formData.description || 'Einleitungstext',
    sections: normalizeSections(formData.sections),
    highlights: previewHighlights,
    closingSentence: formData.closingSentence || 'Viel Spaß mit dem neuen Update!',
    readTime: estimatedReadTime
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
                    type="button"
                    onClick={() => {
                      setFormData({
                        id: '', title: '', description: '', category: 'Features', illustration: 'dashboard',
                        tags: 'Update, Neu', detailHeadline: '', detailIntro: '',
                        sections: [{ title: 'Was ist neu?', content: '', list: [] }],
                        highlights: '', closingSentence: 'Viel Spaß mit dem neuen Update!',
                        scheduledDate: '', scheduledTime: '', date: '', isFeatured: false
                      });
                      setEditingUpdateId('');
                      setIsEditMode(false);
                      setActiveTab('edit');
                      setView('edit');
                    }}
                    className="group inline-flex items-center justify-center gap-2.5 px-5 sm:px-6 py-3.5 rounded-xl bg-gradient-to-br from-[#5751d2] via-[#4b46c8] to-[#3935a8] text-white font-bold text-sm border border-[#8984ff]/30 shadow-[0_8px_24px_rgba(75,70,200,0.24)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#aaa6ff]/50 hover:shadow-[0_12px_30px_rgba(75,70,200,0.34)] active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7de3ff] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0b1020]"
                >
                  <Plus className="w-5 h-5 transition-transform duration-200 group-hover:rotate-90" /> Neues Update
                </button>
            ) : (
                <div className="flex flex-wrap items-center justify-end gap-3">
                  <button
                      type="button"
                      onClick={() => setView('list')}
                      className="group inline-flex h-11 items-center gap-2.5 rounded-xl border border-[#303753] bg-[#10172a]/75 px-4 text-sm font-semibold text-[#9aa5c3] shadow-[inset_0_1px_0_rgba(255,255,255,0.035)] transition-all duration-200 hover:border-[#625ce0]/55 hover:bg-[#171d35] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7de3ff] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0b1020]"
                  >
                    <ArrowLeft className="h-4 w-4 transition-transform duration-200 group-hover:-translate-x-0.5" />
                    <span>Alle Updates</span>
                  </button>
                  <div className="inline-flex items-center gap-1 rounded-xl border border-[#303753] bg-[#090e1b]/90 p-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.04),0_8px_24px_rgba(0,0,0,0.18)]">
                    <button
                        type="button"
                        onClick={() => setActiveTab('edit')}
                        aria-pressed={activeTab === 'edit'}
                        className={cn(
                            "relative inline-flex min-w-[112px] items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-bold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7de3ff]",
                            activeTab === 'edit'
                                ? "bg-gradient-to-br from-[#625ce0] to-[#4b46c8] text-white shadow-[0_3px_12px_rgba(75,70,200,0.32)] ring-1 ring-white/10"
                                : "text-[#8993b2] hover:bg-white/[0.045] hover:text-white"
                        )}
                    >
                      <Type className="w-4 h-4" /> Editor
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveTab('preview')}
                        aria-pressed={activeTab === 'preview'}
                        className={cn(
                            "relative inline-flex min-w-[112px] items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-bold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7de3ff]",
                            activeTab === 'preview'
                                ? "bg-gradient-to-br from-[#625ce0] to-[#4b46c8] text-white shadow-[0_3px_12px_rgba(75,70,200,0.32)] ring-1 ring-white/10"
                                : "text-[#8993b2] hover:bg-white/[0.045] hover:text-white"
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
              <div className="space-y-6 relative">
                {loadingList && (
                  <div className="absolute inset-0 z-50 bg-[#070912]/60 backdrop-blur-[2px] flex items-start justify-center pt-20 rounded-2xl">
                    <MiniLoader label="Update-Liste wird geladen..." />
                  </div>
                )}
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#5e6684]" />
                  <input
                      type="text"
                      placeholder="Updates suchen..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full bg-[#10172a]/85 border border-[#303753] rounded-2xl pl-12 pr-4 py-4 text-white placeholder:text-[#596381] focus:border-[#625ce0] focus:ring-4 focus:ring-[#4b46c8]/15 outline-none transition-all duration-200 shadow-[0_8px_30px_rgba(0,0,0,0.12)]"
                  />
                </div>

                <div className="grid gap-4">
                  {filteredUpdates.length > 0 ? (
                      filteredUpdates.map((u) => (
                          <div key={u.id} className="group relative overflow-hidden bg-gradient-to-br from-[#141c32]/95 to-[#0e1527]/95 border border-[#2d3652] rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-[#625ce0]/60 hover:shadow-[0_12px_36px_rgba(75,70,200,0.12)] transition-all duration-200">
                            <div className="flex items-center gap-4">
                              <div className="w-11 h-11 sm:w-12 sm:h-12 shrink-0 bg-gradient-to-br from-[#4b46c8]/25 to-[#7de3ff]/10 border border-[#6964dc]/25 rounded-xl flex items-center justify-center shadow-inner">
                                <FileText className="w-5 h-5 text-[#8d88ff]" />
                              </div>
                              <div>
                                <h3 className="font-bold text-white group-hover:text-[#a8eaff] transition-colors flex flex-wrap items-center gap-2">
                                  {u.title}
                                  {u.isFeatured && (
                                      <div className="px-1.5 py-0.5 bg-yellow-400/10 border border-yellow-400/20 rounded flex items-center gap-1" title="Hervorgehoben">
                                        <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
                                        <span className="text-[8px] font-black text-yellow-400 uppercase">Hervorgehoben</span>
                                      </div>
                                  )}
                                </h3>
                                <p className="text-xs text-[#75809f] mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1">
                                  ID: <span className="text-[#8f97b6]">{u.id}</span>
                                  {u.date && <>• <span>{u.date}</span></>}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2 self-end sm:self-auto shrink-0 border-t sm:border-t-0 border-[#29324d] pt-3 sm:pt-0">
                              <button onClick={() => handleEdit(u.id)} className="w-10 h-10 inline-flex items-center justify-center rounded-xl border border-[#7de3ff]/15 bg-[#7de3ff]/[0.045] text-[#91a4c7] shadow-sm transition-all duration-200 hover:border-[#7de3ff]/40 hover:bg-[#7de3ff]/[0.12] hover:text-[#7de3ff] hover:shadow-[0_4px_14px_rgba(125,227,255,0.10)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7de3ff]" title="Bearbeiten">
                                <Edit2 className="w-5 h-5" />
                              </button>
                              <button onClick={() => handleDelete(u.id)} className="w-10 h-10 inline-flex items-center justify-center rounded-xl border border-red-400/10 bg-red-400/[0.035] text-[#9b8fa7] transition-all duration-200 hover:border-red-400/35 hover:bg-red-400/[0.12] hover:text-red-300 hover:shadow-[0_4px_14px_rgba(248,113,113,0.10)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400" title="Löschen">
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
              <div className="w-full space-y-8 sm:space-y-12">
                {/* Übersicht: gleiche Content-/Sidebar-Aufteilung wie auf der öffentlichen Updates-Seite */}
                <section className="space-y-4">
                  <div>
                    <h2 className="text-sm font-black text-white uppercase tracking-widest">Übersichtsvorschau</h2>
                    <p className="mt-1.5 text-xs text-[#687493]">So erscheint dein Update in der öffentlichen Übersicht.</p>
                  </div>

                  <div className="w-full max-w-[880px] mx-auto px-0 sm:px-2">
                    <div className="min-w-0">
                      {formData.isFeatured ? (
                          <div className="mb-6 sm:mb-10">
                            <UpdateFeaturedCard interactive={false} entry={previewEntry} />
                          </div>
                      ) : (
                          <div className="grid grid-cols-[minmax(0,380px)] justify-start">
                            <UpdateGridCard entry={previewEntry} />
                          </div>
                      )}
                    </div>
                  </div>
                </section>

                {/* Detail: gleiche max-width-, Spalten- und Artikelstruktur wie auf der öffentlichen Detailseite */}
                <section className="space-y-4 pt-6 sm:pt-8 border-t border-[#2a2f45]">
                  <h2 className="text-sm font-black text-white uppercase tracking-widest">Detailseitenvorschau</h2>
                  <div className="w-full max-w-[880px] mx-auto px-0 sm:px-2">
                    <style>{`
                      .update-detail-preview a[href="/updates"],
                      .update-detail-preview a[href="/updates/"] {
                        display: none !important;
                      }
                    `}</style>
                    <div className="update-detail-preview min-w-0">
                      <UpdateDetailArticle entry={previewEntry} />
                    </div>
                  </div>
                </section>

              </div>
          ) : (
              <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] xl:grid-cols-[minmax(0,1fr)_350px] gap-5 sm:gap-8 items-start">
                {/* Left Column: Form */}
                <div className="min-w-0 space-y-5 sm:space-y-8">
                  <section className="relative overflow-hidden bg-gradient-to-br from-[#141c32]/95 to-[#0e1527]/95 border border-[#303a58] rounded-2xl p-4 sm:p-6 lg:p-8 shadow-[0_14px_45px_rgba(0,0,0,0.12)]">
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
                        {isEditMode && (
                            <p className="text-[11px] text-[#8f97b6]">Du kannst den Slug ändern. Gespeichert wird weiterhin über die ursprüngliche ID dieses Beitrags.</p>
                        )}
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
                                      "px-3.5 py-2.5 rounded-xl border text-[10px] font-black uppercase tracking-wider transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7de3ff] focus-visible:ring-offset-1 focus-visible:ring-offset-[#0b1020]",
                                      formData.category === c
                                          ? "bg-gradient-to-r from-[#4b46c8] to-[#625ce0] border-[#7771f0] text-white shadow-lg shadow-[#4b46c8]/25"
                                          : "bg-[#0b1120] border-[#303753] text-[#7d88a9] hover:border-[#625ce0]/60 hover:bg-[#4b46c8]/10 hover:text-white"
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
                                      "group min-w-0 flex flex-col gap-2.5 p-2.5 sm:p-3 rounded-xl border text-left transition-all duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7de3ff] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0b1020]",
                                      formData.illustration === ill
                                          ? "bg-[#4b46c8]/12 border-[#7771f0] text-white shadow-lg shadow-[#4b46c8]/15 ring-1 ring-[#7771f0]/30"
                                          : "bg-[#0b1120] border-[#303753] text-[#8994b4] hover:border-[#625ce0]/60 hover:bg-[#4b46c8]/[0.06]"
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

                  <section className="relative overflow-hidden bg-gradient-to-br from-[#141c32]/95 to-[#0e1527]/95 border border-[#303a58] rounded-2xl p-4 sm:p-6 lg:p-8 shadow-[0_14px_45px_rgba(0,0,0,0.12)]">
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
                              className="inline-flex items-center gap-2 rounded-lg border border-[#7771f0]/25 bg-gradient-to-br from-[#4b46c8]/15 to-[#4b46c8]/[0.06] px-3.5 py-2 text-xs font-bold text-[#b4b0ff] shadow-sm transition-all duration-200 hover:border-[#8984ff]/50 hover:bg-[#4b46c8]/25 hover:text-white active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7de3ff]"
                          >
                            <Plus className="w-3 h-3" /> Sektion hinzufügen
                          </button>
                        </div>

                        {formData.sections.map((section, idx) => (
                            <div key={idx} className="relative p-4 sm:p-5 bg-[#0b1120] border border-[#303753] rounded-2xl space-y-4 shadow-inner">
                              <button
                                  type="button" onClick={() => removeSection(idx)}
                                  className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-lg border border-red-400/10 bg-red-400/[0.035] text-[#7782a2] transition-all duration-200 hover:border-red-400/35 hover:bg-red-400/10 hover:text-red-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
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

                  <section className="relative overflow-hidden bg-gradient-to-br from-[#141c32]/95 to-[#0e1527]/95 border border-[#303a58] rounded-2xl p-4 sm:p-6 lg:p-8 shadow-[0_14px_45px_rgba(0,0,0,0.12)]">
                    <div className="space-y-6">
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <label className="text-xs font-black text-[#5e6684] uppercase tracking-widest">Highlights</label>
                          <button
                              type="button" onClick={addHighlight}
                              className="inline-flex items-center gap-2 rounded-lg border border-[#7771f0]/25 bg-gradient-to-br from-[#4b46c8]/15 to-[#4b46c8]/[0.06] px-3.5 py-2 text-xs font-bold text-[#b4b0ff] shadow-sm transition-all duration-200 hover:border-[#8984ff]/50 hover:bg-[#4b46c8]/25 hover:text-white active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7de3ff]"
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
                                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg border border-transparent p-2 text-[#687493] opacity-0 transition-all duration-200 hover:border-red-400/20 hover:bg-red-400/10 hover:text-red-300 group-hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
                                >
                                  <X className="w-5 h-5" />
                                </button>
                              </div>
                          ))}
                          {(!formData.highlights || formData.highlights.split('\n').filter(h => h.trim()).length === 0) && (
                              <div className="text-center py-8 border-2 border-dashed border-[#2a2f45] rounded-xl">
                                <p className="text-sm text-[#5e6684]">Noch keine Highlights hinzugefügt.</p>
                                <button type="button" onClick={addHighlight} className="mt-2 rounded-lg px-3 py-2 text-xs font-bold text-[#a6a2ff] transition-colors hover:bg-[#4b46c8]/10 hover:text-[#7de3ff] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7de3ff]">Erstes Highlight erstellen</button>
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
                      className="group flex w-full items-center justify-center gap-3 rounded-2xl border border-[#9691ff]/30 bg-gradient-to-br from-[#625ce0] via-[#4b46c8] to-[#3935a8] py-4 text-base font-extrabold text-white shadow-[0_10px_28px_rgba(75,70,200,0.24)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#aaa6ff]/50 hover:shadow-[0_14px_34px_rgba(75,70,200,0.34)] active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-50 sm:py-5 sm:text-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7de3ff] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0b1020]"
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
                  <section className="bg-gradient-to-br from-[#141c32]/95 to-[#0e1527]/95 border border-[#303a58] rounded-2xl p-5 sm:p-6 shadow-[0_14px_45px_rgba(0,0,0,0.12)]">
                    <h3 className="text-sm font-black text-white mb-4 uppercase tracking-widest flex items-center gap-2">
                      <Tag className="w-4 h-4 text-[#4b46c8]" />
                      Metadaten
                    </h3>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between p-3 bg-[#0a0e1a] border border-[#2a2f45] rounded-xl">
                        <div className="flex items-center gap-3">
                          <Star className={`w-5 h-5 ${formData.isFeatured ? 'text-yellow-400 fill-yellow-400' : 'text-[#5e6684]'}`} />
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="text-[11px] font-black text-white uppercase tracking-wider">Hervorheben</p>
                              <span className={cn(
                                  "inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider",
                                  formData.isFeatured
                                      ? "border-yellow-400/20 bg-yellow-400/[0.08] text-yellow-300"
                                      : "border-[#303753] bg-[#151c2d] text-[#7884a3]"
                              )}>
                                <span className={cn(
                                    "h-1.5 w-1.5 rounded-full",
                                    formData.isFeatured ? "bg-yellow-300" : "bg-[#687493]"
                                )} />
                                {formData.isFeatured ? "Aktiv" : "Inaktiv"}
                              </span>
                            </div>
                            <p className="mt-1 text-[10px] text-[#5e6684]">Update an erster Stelle anzeigen</p>
                          </div>
                        </div>
                        <button
                            type="button"
                            role="switch"
                            aria-checked={!!formData.isFeatured}
                            aria-label="Update hervorheben"
                            onClick={() => setFormData(prev => ({ ...prev, isFeatured: !prev.isFeatured }))}
                            className={cn(
                                "relative h-6 w-11 shrink-0 rounded-full border transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7de3ff] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0e1a]",
                                formData.isFeatured
                                    ? "border-[#7771f0]/70 bg-[#4b46c8] shadow-[0_0_14px_rgba(75,70,200,0.28)]"
                                    : "border-[#303753] bg-[#20283b]"
                            )}
                        >
                          <span className={cn(
                              "absolute top-0.5 h-4 w-4 rounded-full bg-white shadow-sm transition-all duration-200",
                              formData.isFeatured ? "left-[22px]" : "left-0.5"
                          )} />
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