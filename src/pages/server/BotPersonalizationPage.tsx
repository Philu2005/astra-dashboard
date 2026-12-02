import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { Paintbrush, Upload, Trash2, RotateCcw, Save, User, Image, AlertTriangle, CheckCircle2, XCircle, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { personalizationApi, PersonalizationApiError } from '@/services/personalization-api';
import type { PersonalizationData } from '@/types/personalization';
import { SettingsCard } from '@/components/ui/SettingsCard';
import { StyledInput } from '@/components/ui/StyledInput';
import { StyledButton } from '@/components/ui/StyledButton';
import { AstraConfirmDialog } from '@/components/ui/AstraConfirmDialog';
import { apiClient } from '@/lib/api-client';
import defaultAvatar from '@/assets/Idee_2_blau.jpg';
import defaultBanner from '@/assets/profile-banner.gif';

// --- Feedback-Banner ---
interface FeedbackBannerProps {
  type: 'success' | 'error';
  message: string;
  onDismiss: () => void;
}

const FeedbackBanner: React.FC<FeedbackBannerProps> = ({ type, message, onDismiss }) => {
  useEffect(() => {
    const t = setTimeout(onDismiss, 5000);
    return () => clearTimeout(t);
  }, [onDismiss]);

  return (
    <div
      className={cn(
        'flex items-center gap-3 rounded-xl border px-4 py-3 text-[0.92rem] animate-[fade-in_150ms_ease-out]',
        type === 'success'
          ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
          : 'border-rose-500/30 bg-rose-500/10 text-rose-300',
      )}
    >
      {type === 'success' ? <CheckCircle2 className="h-5 w-5 shrink-0" /> : <XCircle className="h-5 w-5 shrink-0" />}
      <span className="flex-1">{message}</span>
      <button onClick={onDismiss} className="shrink-0 text-current opacity-60 hover:opacity-100 transition-opacity">✕</button>
    </div>
  );
};

// --- Image Upload Area ---
interface ImageUploadAreaProps {
  label: string;
  currentUrl: string | null;
  localPreview: string | null;
  uploading: boolean;
  aspect: 'square' | 'banner';
  onFileSelect: (file: File) => void;
  onRemove: () => void;
  hasImage: boolean;
  removing: boolean;
}

const ImageUploadArea: React.FC<ImageUploadAreaProps> = ({
  label, currentUrl, localPreview, uploading, aspect, onFileSelect, onRemove, hasImage, removing,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const previewSrc = localPreview || currentUrl;

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) onFileSelect(file);
  }, [onFileSelect]);

  return (
    <div className={cn('min-w-0', aspect === 'square' ? 'sm:max-w-[220px]' : '')}>
      <p className="text-[0.88rem] font-medium text-[#c1c7de] mb-2">{label}</p>
      <div
        className={cn(
          'relative rounded-xl border-2 border-dashed border-[#2a2f45] bg-[#0a0d1a] overflow-hidden transition-colors duration-200',
          'hover:border-[#4b46c8]/40 group cursor-pointer',
          // kompaktere Größen
          aspect === 'square'
            ? 'h-[180px] w-[180px] mx-auto'
            : 'h-[120px] w-full aspect-[3/1]'
        )}
        onClick={() => !uploading && !removing && inputRef.current?.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={handleDrop}
      >
        {previewSrc ? (
          <img
            src={previewSrc}
            alt={label}
            className="absolute inset-0 w-full h-full object-cover"
          />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-[#6b7194]">
            {aspect === 'square' ? <User className="h-8 w-8" /> : <Image className="h-8 w-8" />}
            <span className="text-[0.82rem]">Datei auswählen</span>
          </div>
        )}
        {(uploading || removing) && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/60">
            <Loader2 className="h-6 w-6 animate-spin text-[#7de3ff]" />
          </div>
        )}
        {!uploading && !removing && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/0 group-hover:bg-black/40 transition-colors duration-200">
            <Upload className="h-6 w-6 text-white opacity-0 group-hover:opacity-80 transition-opacity duration-200" />
          </div>
        )}
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) onFileSelect(file);
            e.target.value = '';
          }}
        />
      </div>
      {hasImage && (
        <button
          onClick={(e) => { e.stopPropagation(); onRemove(); }}
          disabled={removing || uploading}
          className="mt-2 flex items-center gap-1.5 text-[0.82rem] text-rose-400 hover:text-rose-300 transition-colors disabled:opacity-50"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Entfernen
        </button>
      )}
    </div>
  );
};

// --- Discord Profile Preview ---
interface ProfilePreviewProps {
  nickname: string;
  avatarUrl: string | null;
  bannerUrl: string | null;
}

const ProfilePreview: React.FC<ProfilePreviewProps> = ({ nickname, avatarUrl, bannerUrl }) => {
  const displayName = nickname || 'Astra';

  return (
    <div className="rounded-2xl border border-[#2a2f45]/80 bg-[#111326] overflow-hidden shadow-[0_8px_30px_rgba(0,0,0,0.3)]">
      {/* Banner */}
      <div className="h-[120px] relative bg-gradient-to-br from-[#4b46c8]/40 to-[#1a1d35]">
        {bannerUrl && (
          <img src={bannerUrl} alt="Banner" className="absolute inset-0 w-full h-full object-cover" />
        )}
      </div>
      {/* Avatar + Info */}
      <div className="relative px-5 pb-5">
        <div className="relative -mt-[40px] mb-3">
          <div className="w-[80px] h-[80px] rounded-full border-[4px] border-[#111326] bg-[#1a1d35] overflow-hidden">
            {avatarUrl ? (
              <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-[#4b46c8]/30">
                <User className="h-8 w-8 text-[#7de3ff]" />
              </div>
            )}
          </div>
        </div>
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <h3 className="text-white font-semibold text-[1.1rem] leading-tight truncate">{displayName}</h3>
          </div>
          <span className="inline-flex items-center gap-1 rounded-md bg-[#5865f2]/20 border border-[#5865f2]/30 px-2 py-0.5 text-[0.72rem] font-semibold text-[#8b9dff] uppercase tracking-wide">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M21.17 2.06A13.1 13.1 0 0 0 19 1.87a12.94 12.94 0 0 0-7 2.07A12.94 12.94 0 0 0 5 1.87c-.73 0-1.47.07-2.18.19C1.66 2.27.88 3.38 1.09 4.55l2.35 13.13c.22 1.24 1.39 2.1 2.64 1.93A10.9 10.9 0 0 1 12 21.3a10.9 10.9 0 0 1 5.92-1.7c1.25.18 2.42-.69 2.64-1.93L22.91 4.55c.21-1.17-.57-2.28-1.74-2.49zM12 15a3 3 0 1 1 0-6 3 3 0 0 1 0 6z" /></svg>
            APP
          </span>
          <div className="mt-3 rounded-lg bg-[#0a0d1a]/60 border border-[#2a2f45]/50 px-3 py-2.5">
            <p className="text-[0.78rem] font-semibold text-[#8a90ad] uppercase tracking-wide mb-1">Über mich</p>
            <p className="text-[0.85rem] text-[#c1c7de] leading-relaxed">
              Astra – Dein Discord-Bot für Moderation, Tickets, Leveling und mehr.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- Main Page ---
const BotPersonalizationPage: React.FC = () => {
  const { guildId } = useParams<{ guildId: string }>();

  // Data state
  const [data, setData] = useState<PersonalizationData | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Nickname
  const [nicknameInput, setNicknameInput] = useState('');
  const [nicknameSaving, setNicknameSaving] = useState(false);
  const [nicknameDirty, setNicknameDirty] = useState(false);

  // Uploads
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [bannerUploading, setBannerUploading] = useState(false);
  const [avatarRemoving, setAvatarRemoving] = useState(false);
  const [bannerRemoving, setBannerRemoving] = useState(false);

  // Local previews (before save)
  const [localAvatarPreview, setLocalAvatarPreview] = useState<string | null>(null);
  const [localBannerPreview, setLocalBannerPreview] = useState<string | null>(null);

  // Reset dialog
  const [resetDialogOpen, setResetDialogOpen] = useState(false);
  const [resetting, setResetting] = useState(false);

  // Feedback
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Request guard
  const activeGuildRef = useRef(guildId);

  const baseUrl = apiClient.getBaseUrl();

  const resolveImageUrl = useCallback((path: string | null): string | null => {
    if (!path) return null;
    if (path.startsWith('http')) return path;
    return `${baseUrl}${path.startsWith('/') ? '' : '/'}${path}`;
  }, [baseUrl]);

  // Load personalization
  const loadData = useCallback(async (gid: string) => {
    setLoading(true);
    setLoadError(null);
    try {
      const result = await personalizationApi.getPersonalization(gid);
      if (activeGuildRef.current !== gid) return;
      setData(result);
      setNicknameInput(result.nickname || '');
      setNicknameDirty(false);
      setLocalAvatarPreview(null);
      setLocalBannerPreview(null);
    } catch (err) {
      if (activeGuildRef.current !== gid) return;
      const msg = err instanceof PersonalizationApiError ? err.message : 'Personalisierung konnte nicht geladen werden.';
      setLoadError(msg);
    } finally {
      if (activeGuildRef.current === gid) setLoading(false);
    }
  }, []);

  // Guild change
  useEffect(() => {
    if (!guildId) return;
    activeGuildRef.current = guildId;
    setData(null);
    setFeedback(null);
    setResetDialogOpen(false);
    loadData(guildId);
  }, [guildId, loadData]);

  // Warn on unsaved changes
  useEffect(() => {
    const hasUnsaved = nicknameDirty || localAvatarPreview !== null || localBannerPreview !== null;
    const handler = (e: BeforeUnloadEvent) => {
      if (hasUnsaved) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [nicknameDirty, localAvatarPreview, localBannerPreview]);

  // --- Handlers ---
  const handleNicknameSave = async () => {
    if (!guildId || nicknameSaving) return;
    setNicknameSaving(true);
    setFeedback(null);
    try {
      const value = nicknameInput.trim() || null;
      await personalizationApi.setNickname(guildId, value);
      if (activeGuildRef.current !== guildId) return;
      setData((prev) => prev ? { ...prev, nickname: value } : prev);
      setNicknameDirty(false);
      setFeedback({ type: 'success', message: 'Name erfolgreich gespeichert.' });
    } catch (err) {
      if (activeGuildRef.current !== guildId) return;
      const msg = err instanceof PersonalizationApiError ? err.message : 'Name konnte nicht gespeichert werden.';
      setFeedback({ type: 'error', message: msg });
    } finally {
      if (activeGuildRef.current === guildId) setNicknameSaving(false);
    }
  };

  const handleAvatarSelect = async (file: File) => {
    if (!guildId || avatarUploading) return;
    // Local preview
    const url = URL.createObjectURL(file);
    setLocalAvatarPreview(url);
    setAvatarUploading(true);
    setFeedback(null);
    try {
      await personalizationApi.uploadAvatar(guildId, file);
      if (activeGuildRef.current !== guildId) return;
      // Reload to get server path
      await loadData(guildId);
      setFeedback({ type: 'success', message: 'Profilbild erfolgreich hochgeladen.' });
    } catch (err) {
      if (activeGuildRef.current !== guildId) return;
      setLocalAvatarPreview(null);
      const msg = err instanceof PersonalizationApiError ? err.message : 'Profilbild konnte nicht hochgeladen werden.';
      setFeedback({ type: 'error', message: msg });
    } finally {
      if (activeGuildRef.current === guildId) setAvatarUploading(false);
    }
  };

  const handleBannerSelect = async (file: File) => {
    if (!guildId || bannerUploading) return;
    const url = URL.createObjectURL(file);
    setLocalBannerPreview(url);
    setBannerUploading(true);
    setFeedback(null);
    try {
      await personalizationApi.uploadBanner(guildId, file);
      if (activeGuildRef.current !== guildId) return;
      await loadData(guildId);
      setFeedback({ type: 'success', message: 'Banner erfolgreich hochgeladen.' });
    } catch (err) {
      if (activeGuildRef.current !== guildId) return;
      setLocalBannerPreview(null);
      const msg = err instanceof PersonalizationApiError ? err.message : 'Banner konnte nicht hochgeladen werden.';
      setFeedback({ type: 'error', message: msg });
    } finally {
      if (activeGuildRef.current === guildId) setBannerUploading(false);
    }
  };

  const handleAvatarRemove = async () => {
    if (!guildId || avatarRemoving) return;
    setAvatarRemoving(true);
    setFeedback(null);
    try {
      await personalizationApi.deleteAvatar(guildId);
      if (activeGuildRef.current !== guildId) return;
      setData((prev) => prev ? { ...prev, avatar_path: null } : prev);
      setLocalAvatarPreview(null);
      setFeedback({ type: 'success', message: 'Profilbild entfernt.' });
    } catch (err) {
      if (activeGuildRef.current !== guildId) return;
      const msg = err instanceof PersonalizationApiError ? err.message : 'Profilbild konnte nicht entfernt werden.';
      setFeedback({ type: 'error', message: msg });
    } finally {
      if (activeGuildRef.current === guildId) setAvatarRemoving(false);
    }
  };

  const handleBannerRemove = async () => {
    if (!guildId || bannerRemoving) return;
    setBannerRemoving(true);
    setFeedback(null);
    try {
      await personalizationApi.deleteBanner(guildId);
      if (activeGuildRef.current !== guildId) return;
      setData((prev) => prev ? { ...prev, banner_path: null } : prev);
      setLocalBannerPreview(null);
      setFeedback({ type: 'success', message: 'Banner entfernt.' });
    } catch (err) {
      if (activeGuildRef.current !== guildId) return;
      const msg = err instanceof PersonalizationApiError ? err.message : 'Banner konnte nicht entfernt werden.';
      setFeedback({ type: 'error', message: msg });
    } finally {
      if (activeGuildRef.current === guildId) setBannerRemoving(false);
    }
  };

  const handleResetAll = async () => {
    if (!guildId || resetting) return;
    setResetting(true);
    setFeedback(null);
    try {
      await personalizationApi.resetAll(guildId);
      if (activeGuildRef.current !== guildId) return;
      setResetDialogOpen(false);
      setNicknameInput('');
      setNicknameDirty(false);
      setLocalAvatarPreview(null);
      setLocalBannerPreview(null);
      await loadData(guildId);
      setFeedback({ type: 'success', message: 'Personalisierung vollständig zurückgesetzt.' });
    } catch (err) {
      if (activeGuildRef.current !== guildId) return;
      const msg = err instanceof PersonalizationApiError ? err.message : 'Zurücksetzen fehlgeschlagen.';
      setFeedback({ type: 'error', message: msg });
    } finally {
      if (activeGuildRef.current === guildId) setResetting(false);
    }
  };

  // Preview values
  const previewNickname = nicknameDirty ? nicknameInput : (data?.nickname || '');
  // Fallbacks auf Standardbilder, wenn keine individuellen Bilder vorhanden sind
  const previewAvatar = (localAvatarPreview || resolveImageUrl(data?.avatar_path ?? null) || defaultAvatar) as string;
  const previewBanner = (localBannerPreview || resolveImageUrl(data?.banner_path ?? null) || defaultBanner) as string;

  // --- Loading state ---
  if (loading && !data) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-[#7de3ff]" />
      </div>
    );
  }

  // --- Error state ---
  if (loadError && !data) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <AlertTriangle className="h-10 w-10 text-rose-400" />
        <p className="text-[#c1c7de] text-center max-w-md">{loadError}</p>
        <StyledButton variant="secondary" onClick={() => guildId && loadData(guildId)}>
          Erneut versuchen
        </StyledButton>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center gap-4">
        <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-[#4b46c8]/15 border border-[#4b46c8]/30">
          <Paintbrush className="h-6 w-6 text-[#7de3ff]" />
        </div>
        <div>
          <h1 className="text-[1.4rem] font-bold text-white leading-tight">Bot-Personalisierer</h1>
          <p className="text-[0.9rem] text-[#9fa8c8] mt-0.5">
            So heißt und so sieht Astra nur auf diesem Server aus – auf anderen bleibt alles, wie es ist.
          </p>
        </div>
      </div>

      {/* Feedback */}
      {feedback && (
        <FeedbackBanner
          type={feedback.type}
          message={feedback.message}
          onDismiss={() => setFeedback(null)}
        />
      )}

      {/* Two-column layout */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-6">
        {/* Left: Settings */}
        <div className="space-y-6">
          <SettingsCard title="Einstellungen" description="Passe den Bot-Auftritt auf diesem Server an.">
            <div className="space-y-6">
              {/* A. Nickname */}
              <div className="space-y-2">
                <label className="text-[0.88rem] font-medium text-[#c1c7de]">Name auf diesem Server</label>
                <div className="flex gap-3">
                  <div className="flex-1">
                    <StyledInput
                      value={nicknameInput}
                      onChange={(e) => {
                        setNicknameInput(e.target.value);
                        setNicknameDirty(true);
                      }}
                      placeholder="Astra"
                      maxLength={32}
                      disabled={nicknameSaving}
                    />
                  </div>
                  <StyledButton
                    variant="primary"
                    onClick={handleNicknameSave}
                    loading={nicknameSaving}
                    disabled={!nicknameDirty}
                    leftIcon={<Save className="h-4 w-4" />}
                  >
                    Speichern
                  </StyledButton>
                </div>
                <p className="text-[0.8rem] text-[#6b7194]">Leer = wieder zum Standardnamen Astra.</p>
              </div>

              {/* Divider */}
              <hr className="border-[#2a2f45]/60" />

              {/* B. Avatar & Banner */}
              <div className="space-y-2">
                <label className="text-[0.88rem] font-medium text-[#c1c7de]">Profilbild & Banner</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
                  <ImageUploadArea
                    label="Profilbild hochladen"
                    currentUrl={(localAvatarPreview || resolveImageUrl(data?.avatar_path ?? null) || defaultAvatar) as string}
                    localPreview={localAvatarPreview}
                    uploading={avatarUploading}
                    aspect="square"
                    onFileSelect={handleAvatarSelect}
                    onRemove={handleAvatarRemove}
                    hasImage={!!(data?.avatar_path || localAvatarPreview)}
                    removing={avatarRemoving}
                  />
                  <ImageUploadArea
                    label="Banner hochladen"
                    currentUrl={(localBannerPreview || resolveImageUrl(data?.banner_path ?? null) || defaultBanner) as string}
                    localPreview={localBannerPreview}
                    uploading={bannerUploading}
                    aspect="banner"
                    onFileSelect={handleBannerSelect}
                    onRemove={handleBannerRemove}
                    hasImage={!!(data?.banner_path || localBannerPreview)}
                    removing={bannerRemoving}
                  />
                </div>
              </div>

              {/* Divider */}
              <hr className="border-[#2a2f45]/60" />

              {/* C. Reset */}
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-[0.88rem] font-medium text-[#c1c7de]">Alles zurücksetzen</p>
                    <p className="text-[0.8rem] text-[#6b7194] mt-0.5">Setzt alles auf das normale Astra-Profil zurück.</p>
                  </div>
                  <StyledButton
                    variant="danger"
                    size="sm"
                    onClick={() => setResetDialogOpen(true)}
                    leftIcon={<RotateCcw className="h-4 w-4" />}
                  >
                    Zurücksetzen
                  </StyledButton>
                </div>
              </div>
            </div>
          </SettingsCard>
        </div>

        {/* Right: Preview */}
        <div className="space-y-3">
          <p className="text-[0.82rem] font-semibold text-[#7f89aa] uppercase tracking-[0.08em]">Live-Vorschau</p>
          <div className="sticky top-6">
            <ProfilePreview
              nickname={previewNickname}
              avatarUrl={previewAvatar}
              bannerUrl={previewBanner}
            />
            <p className="mt-3 text-[0.75rem] text-[#6b7194] text-center leading-relaxed">
              Diese Vorschau zeigt die interne Astra-Darstellung auf diesem Server.
              Sie entspricht nicht dem tatsächlichen Discord-Profil.
            </p>
          </div>
        </div>
      </div>

      {/* Reset Confirm Dialog */}
      <AstraConfirmDialog
        open={resetDialogOpen}
        title="Personalisierung zurücksetzen"
        description="Möchtest du wirklich alle Personalisierungen für diesen Server entfernen? Nickname, Profilbild und Banner werden auf die Standardwerte zurückgesetzt."
        confirmLabel="Zurücksetzen"
        cancelLabel="Abbrechen"
        loading={resetting}
        onConfirm={handleResetAll}
        onCancel={() => !resetting && setResetDialogOpen(false)}
      />
    </div>
  );
};

export default BotPersonalizationPage;
