import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { Paintbrush, Upload, Trash2, RotateCcw, Save, User, Image, AlertTriangle, CheckCircle2, XCircle, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { personalizationApi, PersonalizationApiError, type OperationResult } from '@/services/personalization-api';
import type { PersonalizationData } from '@/types/personalization';
import { SettingsCard } from '@/components/ui/SettingsCard';
import { StyledInput } from '@/components/ui/StyledInput';
import { StyledButton } from '@/components/ui/StyledButton';
import { AstraConfirmDialog } from '@/components/ui/AstraConfirmDialog';
import defaultAvatar from '@/assets/Idee_2_blau.jpg';
import defaultBanner from '@/assets/profile-banner.gif';
// Kombiniertes APP-Badge (Haken + APP in EINER Pill)
import { DiscordAppVerifiedAppPill } from '@/components/icons/DiscordAppVerifiedAppPill';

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
  // Fehlerzustand pro Bildquelle, um defekte Bilder nicht als Alt-Text zu zeigen
  const [imgError, setImgError] = useState(false);
  // Upload-Feld-Vorschau: nur eigene Uploads anzeigen (lokale Preview oder gespeicherte individuelle URL)
  // Standardbilder dürfen HIER NICHT angezeigt werden.
  const previewSrc = localPreview || currentUrl;

  // Fehler zurücksetzen, wenn sich die Quelle ändert
  useEffect(() => {
    setImgError(false);
  }, [previewSrc]);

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
        {previewSrc && !imgError ? (
          <img
            key={previewSrc}
            src={previewSrc}
            alt={label}
            className="absolute inset-0 w-full h-full object-cover"
            onError={() => setImgError(true)}
            draggable={false}
          />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-[#6b7194] px-3 text-center">
            {aspect === 'square' ? <User className="h-8 w-8" /> : <Image className="h-8 w-8" />}
            <span className="text-[0.82rem]">Datei auswählen</span>
            {aspect === 'square' ? (
              <span className="text-[0.72rem] leading-snug text-[#8086a8]">
                Empfohlen: <span className="text-[#c1c7de]">512×512&nbsp;px</span><br />
                <span className="text-[#aab0cb]">PNG, JPG, GIF (animiert)</span>
              </span>
            ) : (
              <span className="text-[0.72rem] leading-snug text-[#8086a8]">
                Empfohlen: <span className="text-[#c1c7de]">600×240&nbsp;px</span> (<span className="text-[#c1c7de]">5:2</span>)<br />
                <span className="text-[#aab0cb]">PNG, JPG, GIF (animiert)</span>
              </span>
            )}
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
  dimNickname?: boolean;
}

const ProfilePreview: React.FC<ProfilePreviewProps> = ({ nickname, avatarUrl, bannerUrl, dimNickname = false }) => {
  const displayName = nickname || 'Astra';
  const aboutText = "`🚀` Astra – All-in-One Discord Bot\n\n`🧩` Features\n├ Level & XP\n├ Economy & Mini-Games\n├ Moderation & Automod\n├ Tickets & Reaction Roles\n\n`🔗` Links\n├ Website: https://astra-bot.de\n├ Support: https://astra-bot.de/support\n\n`👨‍💻` Developer\n├ Philu2005\n├ Built with `❤️` & `☕`";

  // Eigene Fehlerzustände, um bei 404/503 auf Standardbilder zurückzufallen
  const [avatarErr, setAvatarErr] = useState(false);
  const [bannerErr, setBannerErr] = useState(false);

  useEffect(() => { setAvatarErr(false); }, [avatarUrl]);
  useEffect(() => { setBannerErr(false); }, [bannerUrl]);

  return (
    <div className="rounded-2xl border border-[#2a2f45]/80 bg-[#111326] overflow-hidden shadow-[0_8px_30px_rgba(0,0,0,0.3)]">
      {/* Banner */}
      <div className="h-[120px] relative bg-gradient-to-br from-[#4b46c8]/40 to-[#1a1d35]">
        <img
          key={(bannerUrl || defaultBanner) + String(bannerErr)}
          src={bannerErr ? (defaultBanner as string) : (bannerUrl || (defaultBanner as string))}
          alt="Banner"
          className="absolute inset-0 w-full h-full object-cover"
          onError={() => setBannerErr(true)}
          draggable={false}
        />
      </div>
      {/* Avatar + Info */}
      <div className="relative px-5 pb-5">
        <div className="relative -mt-[40px] mb-3">
          <div className="w-[80px] h-[80px] rounded-full border-[4px] border-[#111326] bg-[#1a1d35] overflow-hidden">
            <img
              key={(avatarUrl || defaultAvatar) + String(avatarErr)}
              src={avatarErr ? (defaultAvatar as string) : (avatarUrl || (defaultAvatar as string))}
              alt="Avatar"
              className="w-full h-full object-cover"
              onError={() => setAvatarErr(true)}
              draggable={false}
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 whitespace-nowrap">
            <h3 className={cn(
              'font-semibold text-[1.1rem] leading-tight truncate',
              dimNickname ? 'text-[#9fa8c8]' : 'text-white',
            )}>{displayName}</h3>
            {/* Ein einziges kombiniertes Badge wie gefordert: Haken + APP in einer Pill */}
            <DiscordAppVerifiedAppPill className="h-[20px]" />
          </div>
          <div className="mt-3 rounded-lg bg-[#0a0d1a]/60 border border-[#2a2f45]/50 px-3 py-2.5">
            <p className="text-[0.78rem] font-semibold text-[#8a90ad] uppercase tracking-wide mb-1">Über mich</p>
            <pre className="text-[0.85rem] text-[#c1c7de] leading-relaxed whitespace-pre-wrap font-sans">{aboutText}</pre>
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
  // Objekt-URLs verfolgen, um Memory-Leaks und veraltete Quellen zu vermeiden
  const avatarObjectUrlRef = useRef<string | null>(null);
  const bannerObjectUrlRef = useRef<string | null>(null);
  // Upload-Sequenzen, um veraltete Antworten zu ignorieren
  const avatarUploadSeqRef = useRef(0);
  const bannerUploadSeqRef = useRef(0);

  // Reset dialog
  const [resetDialogOpen, setResetDialogOpen] = useState(false);
  const [resetting, setResetting] = useState(false);

  // Feedback
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Request guard
  const activeGuildRef = useRef(guildId);

  // Hinweis: Bild-URLs kommen ausschließlich über den Proxy-Endpunkt
  // personalizationApi.imageUrl(...). Für Previews wird zusätzlich ein
  // Cache-Busting-Query-Parameter mit dem tatsächlichen Pfad angehängt.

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
      // Lokale Previews zurücksetzen und ggf. Blob-URLs freigeben
      if (avatarObjectUrlRef.current) {
        try { URL.revokeObjectURL(avatarObjectUrlRef.current); } catch {}
        avatarObjectUrlRef.current = null;
      }
      if (bannerObjectUrlRef.current) {
        try { URL.revokeObjectURL(bannerObjectUrlRef.current); } catch {}
        bannerObjectUrlRef.current = null;
      }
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
    // Beim Guild-Wechsel: lokale Previews zurücksetzen und Blob-URLs freigeben
    if (avatarObjectUrlRef.current) {
      try { URL.revokeObjectURL(avatarObjectUrlRef.current); } catch {}
      avatarObjectUrlRef.current = null;
    }
    if (bannerObjectUrlRef.current) {
      try { URL.revokeObjectURL(bannerObjectUrlRef.current); } catch {}
      bannerObjectUrlRef.current = null;
    }
    setLocalAvatarPreview(null);
    setLocalBannerPreview(null);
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
      const res: OperationResult = await personalizationApi.setNickname(guildId, value);
      if (activeGuildRef.current !== guildId) return;
      setData((prev) => prev ? { ...prev, nickname: value } : prev);
      setNicknameDirty(false);
      const applied = (res.discord_applied ?? res.applied ?? false) && res.success !== false;
      if (res.success && applied) {
        setFeedback({ type: 'success', message: 'Name gespeichert und auf Discord aktualisiert.' });
      } else if (res.success && !applied) {
        const reason = res.discord_error || 'Discord hat die Änderung noch nicht übernommen.';
        setFeedback({ type: 'error', message: `Gespeichert – aber Discord-Aktualisierung fehlgeschlagen: ${reason}` });
      } else {
        const msg = res.error || 'Name konnte nicht gespeichert werden.';
        setFeedback({ type: 'error', message: msg });
      }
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
    if (avatarObjectUrlRef.current) {
      try { URL.revokeObjectURL(avatarObjectUrlRef.current); } catch {}
      avatarObjectUrlRef.current = null;
    }
    const url = URL.createObjectURL(file);
    avatarObjectUrlRef.current = url;
    setLocalAvatarPreview(url);
    setAvatarUploading(true);
    setFeedback(null);
    // Sequence erhöhen und lokale Kopie merken
    const mySeq = ++avatarUploadSeqRef.current;
    try {
      const res: OperationResult = await personalizationApi.uploadAvatar(guildId, file);
      if (activeGuildRef.current !== guildId) return;
      // Nur die neueste Upload-Antwort verarbeiten
      if (mySeq !== avatarUploadSeqRef.current) return;
      // Reload to get server path (aktualisiert avatar_path und leert lokale Preview)
      await loadData(guildId);
      const applied = (res.discord_applied ?? res.applied ?? false) && res.success !== false;
      if (res.success && applied) {
        setFeedback({ type: 'success', message: 'Profilbild hochgeladen und auf Discord aktualisiert.' });
      } else if (res.success && !applied) {
        const reason = res.discord_error || 'Discord hat die Änderung noch nicht übernommen.';
        setFeedback({ type: 'error', message: `Upload erfolgreich – aber Discord-Aktualisierung fehlgeschlagen: ${reason}` });
      } else {
        const msg = res.error || 'Profilbild konnte nicht hochgeladen werden.';
        setFeedback({ type: 'error', message: msg });
      }
    } catch (err) {
      if (activeGuildRef.current !== guildId) return;
      if (avatarObjectUrlRef.current) {
        try { URL.revokeObjectURL(avatarObjectUrlRef.current); } catch {}
        avatarObjectUrlRef.current = null;
      }
      setLocalAvatarPreview(null);
      const msg = err instanceof PersonalizationApiError ? err.message : 'Profilbild konnte nicht hochgeladen werden.';
      setFeedback({ type: 'error', message: msg });
    } finally {
      if (activeGuildRef.current === guildId) setAvatarUploading(false);
    }
  };

  const handleBannerSelect = async (file: File) => {
    if (!guildId || bannerUploading) return;
    if (bannerObjectUrlRef.current) {
      try { URL.revokeObjectURL(bannerObjectUrlRef.current); } catch {}
      bannerObjectUrlRef.current = null;
    }
    const url = URL.createObjectURL(file);
    bannerObjectUrlRef.current = url;
    setLocalBannerPreview(url);
    setBannerUploading(true);
    setFeedback(null);
    const mySeq = ++bannerUploadSeqRef.current;
    try {
      const res: OperationResult = await personalizationApi.uploadBanner(guildId, file);
      if (activeGuildRef.current !== guildId) return;
      if (mySeq !== bannerUploadSeqRef.current) return;
      await loadData(guildId);
      const applied = (res.discord_applied ?? res.applied ?? false) && res.success !== false;
      if (res.success && applied) {
        setFeedback({ type: 'success', message: 'Banner hochgeladen und auf Discord aktualisiert.' });
      } else if (res.success && !applied) {
        const reason = res.discord_error || 'Discord hat die Änderung noch nicht übernommen.';
        setFeedback({ type: 'error', message: `Upload erfolgreich – aber Discord-Aktualisierung fehlgeschlagen: ${reason}` });
      } else {
        const msg = res.error || 'Banner konnte nicht hochgeladen werden.';
        setFeedback({ type: 'error', message: msg });
      }
    } catch (err) {
      if (activeGuildRef.current !== guildId) return;
      if (bannerObjectUrlRef.current) {
        try { URL.revokeObjectURL(bannerObjectUrlRef.current); } catch {}
        bannerObjectUrlRef.current = null;
      }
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
      if (avatarObjectUrlRef.current) {
        try { URL.revokeObjectURL(avatarObjectUrlRef.current); } catch {}
        avatarObjectUrlRef.current = null;
      }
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
      if (bannerObjectUrlRef.current) {
        try { URL.revokeObjectURL(bannerObjectUrlRef.current); } catch {}
        bannerObjectUrlRef.current = null;
      }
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
      if (avatarObjectUrlRef.current) {
        try { URL.revokeObjectURL(avatarObjectUrlRef.current); } catch {}
        avatarObjectUrlRef.current = null;
      }
      if (bannerObjectUrlRef.current) {
        try { URL.revokeObjectURL(bannerObjectUrlRef.current); } catch {}
        bannerObjectUrlRef.current = null;
      }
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

  // Aufräumen bei Unmount: Blob-URLs freigeben
  useEffect(() => {
    return () => {
      if (avatarObjectUrlRef.current) {
        try { URL.revokeObjectURL(avatarObjectUrlRef.current); } catch {}
        avatarObjectUrlRef.current = null;
      }
      if (bannerObjectUrlRef.current) {
        try { URL.revokeObjectURL(bannerObjectUrlRef.current); } catch {}
        bannerObjectUrlRef.current = null;
      }
    };
  }, []);

  // Preview values
  // Vorschau-Name:
  // - Wenn ein serverindividueller Name gesetzt ist (data.nickname != null), dann IMMER diesen anzeigen.
  // - Wenn keiner gesetzt ist (Standard), dann:
  //    * während der Eingabe (nicknameDirty) den getippten Namen in grau als Preview zeigen
  //    * sonst den festen Standardnamen "Astra"
  const hasCustomNickname = data?.nickname !== null && data?.nickname !== undefined;
  const previewNickname = hasCustomNickname
    ? (nicknameDirty ? nicknameInput : (data?.nickname || ''))
    : (nicknameDirty ? nicknameInput : '');
  // Profilvorschau: Standardbilder NUR hier als Fallback verwenden
  // Wichtig: Cache-Busting für Proxy-URLs, damit nach Upload/Entfernen sofort das korrekte Bild erscheint
  const serverAvatar = (data && data.avatar_path !== null)
    ? `${personalizationApi.imageUrl(guildId!, 'avatar')}?v=${encodeURIComponent(data.avatar_path ?? '')}`
    : null;
  const serverBanner = (data && data.banner_path !== null)
    ? `${personalizationApi.imageUrl(guildId!, 'banner')}?v=${encodeURIComponent(data.banner_path ?? '')}`
    : null;
  const previewAvatar = (localAvatarPreview || serverAvatar || (defaultAvatar as string)) as string;
  const previewBanner = (localBannerPreview || serverBanner || (defaultBanner as string)) as string;
  const dimNickname = !hasCustomNickname && nicknameDirty && !!nicknameInput.trim();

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

      {/* Two-column layout with compact, equal-height sections (left-aligned) */}
      <div className="w-full">
        <div className="grid grid-cols-1 lg:grid-cols-[700px_380px] gap-5 items-stretch">
          {/* Left: Settings */}
          <div className="space-y-6">
            <SettingsCard className="h-full" title="Einstellungen" description="Passe den Bot-Auftritt auf diesem Server an.">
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
                    // Upload-Feld selbst: KEINE Standardbilder anzeigen
                    currentUrl={(
                      localAvatarPreview || ((data && data.avatar_path !== null)
                        ? `${personalizationApi.imageUrl(guildId!, 'avatar')}?v=${encodeURIComponent(data.avatar_path ?? '')}`
                        : null)
                    ) as string | null}
                    localPreview={localAvatarPreview}
                    uploading={avatarUploading}
                    aspect="square"
                    onFileSelect={handleAvatarSelect}
                    onRemove={handleAvatarRemove}
                    hasImage={!!(((data && data.avatar_path !== null)) || localAvatarPreview)}
                    removing={avatarRemoving}
                  />
                  <ImageUploadArea
                    label="Banner hochladen"
                    // Upload-Feld selbst: KEINE Standardbilder anzeigen
                    currentUrl={(
                      localBannerPreview || ((data && data.banner_path !== null)
                        ? `${personalizationApi.imageUrl(guildId!, 'banner')}?v=${encodeURIComponent(data.banner_path ?? '')}`
                        : null)
                    ) as string | null}
                    localPreview={localBannerPreview}
                    uploading={bannerUploading}
                    aspect="banner"
                    onFileSelect={handleBannerSelect}
                    onRemove={handleBannerRemove}
                    hasImage={!!(((data && data.banner_path !== null)) || localBannerPreview)}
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

          {/* Right: Preview (no outer card) */}
          <div className="flex flex-col h-full">
            <p className="text-[0.82rem] font-semibold text-[#7f89aa] uppercase tracking-[0.08em] mb-3">Live-Vorschau</p>
            <div className="flex-1 flex flex-col">
              <ProfilePreview
                nickname={previewNickname}
                avatarUrl={previewAvatar}
                bannerUrl={previewBanner}
                dimNickname={dimNickname}
              />
              <p className="mt-3 text-[0.75rem] text-[#6b7194] text-center leading-relaxed">
                Diese Vorschau zeigt die interne Astra-Darstellung auf diesem Server.
                Sie entspricht nicht dem tatsächlichen Discord-Profil.
              </p>
            </div>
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
