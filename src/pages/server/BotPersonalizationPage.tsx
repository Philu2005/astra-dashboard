import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { Paintbrush, Upload, Trash2, RotateCcw, Save, User, Image, AlertTriangle, CheckCircle2, XCircle, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { personalizationApi, PersonalizationApiError, type OperationResult } from '@/services/personalization-api';
import type { PersonalizationData } from '@/types/personalization';
import SettingsCard from '@/components/settings/SettingsCard';
import { StyledInput } from '@/components/ui/StyledInput';
import { StyledButton } from '@/components/ui/StyledButton';
import { AstraConfirmDialog } from '@/components/ui/AstraConfirmDialog';
import SettingsSaveBar from '@/components/settings/SettingsSaveBar';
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
  const [imgError, setImgError] = useState(false);
  const previewSrc = localPreview || currentUrl;
  const isSquare = aspect === 'square';
  const busy = uploading || removing;

  useEffect(() => {
    setImgError(false);
  }, [previewSrc]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    if (busy) return;
    const file = e.dataTransfer.files[0];
    if (file) onFileSelect(file);
  }, [busy, onFileSelect]);

  const openFilePicker = () => {
    if (!busy) inputRef.current?.click();
  };

  return (
      <section className="group/upload min-w-0 overflow-hidden rounded-[1.15rem] border border-[#2d3246] bg-[linear-gradient(180deg,#141728_0%,#121524_100%)] p-4 transition-all duration-300 hover:border-astra-purple/50 shadow-astra sm:p-5">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#353c56] bg-[#1d2238] text-[#a18fff] group-hover:text-astra-cyan group-hover:bg-astra-purple/10 transition-colors">
              {isSquare ? <User className="h-[17px] w-[17px]" /> : <Image className="h-[17px] w-[17px]" />}
            </div>
            <div className="min-w-0">
              <h4 className="truncate text-[0.86rem] font-semibold text-white">{label}</h4>
              <p className="mt-0.5 text-[0.7rem] text-[#8d93b0]">
                {isSquare ? 'Quadratisches Format' : 'Breites Titelbild'}
              </p>
            </div>
          </div>
          <span className={cn(
              'shrink-0 rounded-full border px-2.5 py-1 text-[0.64rem] font-semibold',
              previewSrc && !imgError
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                  : 'border-[#353c56] bg-[#1d2238] text-[#929bb8]',
          )}>
          {previewSrc && !imgError ? 'Vorschau' : 'Nicht gesetzt'}
        </span>
        </div>

        <button
            type="button"
            onClick={openFilePicker}
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDrop}
            disabled={busy}
            aria-label={`${label}: Datei auswählen oder hier ablegen`}
            className={cn(
                'relative flex w-full flex-col items-center justify-center overflow-hidden rounded-xl border border-dashed border-[#3a4059] bg-[#0b0f1c] text-center transition-all duration-200',
                'hover:border-[#7770ed]/70 hover:bg-[#11162a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4b46c8]/60',
                'disabled:cursor-wait disabled:opacity-70',
                isSquare ? 'mx-auto aspect-square w-full max-w-[220px]' : 'h-[clamp(140px,16vw,180px)] max-h-[180px]',
            )}
        >
          {previewSrc && !imgError ? (
              <>
                <img
                    key={previewSrc}
                    src={previewSrc}
                    alt={`${label} Vorschau`}
                    className={cn("absolute inset-0 h-full w-full transition-transform duration-300 group-hover/upload:scale-[1.015]", isSquare ? "object-contain bg-[#0b0f1c]" : "object-cover")}
                    onError={() => setImgError(true)}
                    draggable={false}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#080b15]/85 via-[#080b15]/10 to-transparent opacity-70 transition-opacity group-hover/upload:opacity-100" />
                <div className="absolute inset-x-3 bottom-3 flex items-center justify-center gap-2 rounded-lg border border-white/10 bg-[#0b0f1c]/75 px-3 py-2 text-[0.72rem] font-semibold text-white opacity-0 backdrop-blur-md transition-opacity group-hover/upload:opacity-100">
                  <Upload className="h-3.5 w-3.5" />
                  Bild ändern
                </div>
              </>
          ) : (
              <div className="flex flex-col items-center justify-center px-2 py-2">
                <div className="mb-2 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#4b46c8]/35 bg-[#4b46c8]/15 text-[#aaa5ff] shadow-[0_4px_18px_rgba(75,70,200,0.12)]">
                  <Upload className="h-5 w-5" />
                </div>
                <span className="text-[0.76rem] font-semibold leading-tight text-[#dce2f5]">Datei auswählen</span>
                <span className="mt-1 text-center text-[0.64rem] leading-tight text-[#737d9c]">oder per Drag & Drop</span>
              </div>
          )}

          {busy && (
              <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-[#080b15]/75 backdrop-blur-sm">
                <Loader2 className="h-6 w-6 animate-spin text-[#7de3ff]" />
                <span className="text-[0.72rem] font-medium text-white">
              {uploading ? 'Wird hochgeladen …' : 'Wird entfernt …'}
            </span>
              </div>
          )}
        </button>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <p className="text-[0.68rem] leading-relaxed text-[#737d9c]">
            Empfohlen: <span className="font-medium text-[#aeb7d1]">{isSquare ? '512 × 512 px' : '600 × 240 px (5:2)'}</span>
            <span className="mx-1.5 text-[#424963]">·</span>
            PNG, JPG, GIF
          </p>
          {hasImage && (
              <button
                  type="button"
                  onClick={onRemove}
                  disabled={busy}
                  className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-[0.7rem] font-semibold text-rose-300 transition hover:bg-rose-400/10 hover:text-rose-200 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Entfernen
              </button>
          )}
        </div>

        <input
            ref={inputRef}
            type="file"
            accept="image/png,image/jpeg,image/gif,image/webp"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onFileSelect(file);
              e.target.value = '';
            }}
        />
      </section>
  );
};

// --- Discord Markdown Renderer ---
interface DiscordMarkdownProps {
  content: string;
}

const renderDiscordInline = (value: string, keyPrefix: string): React.ReactNode[] => {
  // Discord-ähnliche Inline-Formatierung. Inline-Code wird zuerst erkannt,
  // damit Markdown-Zeichen innerhalb von `...` nicht erneut interpretiert werden.
  const tokenPattern = /(`[^`\n]+`|\*\*[\s\S]+?\*\*|__[\s\S]+?__|~~[\s\S]+?~~|\|\|[\s\S]+?\|\||\*[^*\n]+\*|_[^_\n]+_|https?:\/\/[^\s<>]+)/g;
  const result: React.ReactNode[] = [];
  let lastIndex = 0;
  let tokenMatch: RegExpExecArray | null;
  let tokenNumber = 0;

  while ((tokenMatch = tokenPattern.exec(value)) !== null) {
    if (tokenMatch.index > lastIndex) {
      result.push(value.slice(lastIndex, tokenMatch.index));
    }

    const token = tokenMatch[0];
    const key = `${keyPrefix}-${tokenNumber++}`;

    if (token.startsWith('`') && token.endsWith('`')) {
      // Emojis bleiben echte Unicode-Emoji – auch innerhalb des Code-Pills.
      result.push(
          <code
              key={key}
              className="inline rounded-[4px] bg-[#2b2d31] px-[0.32em] py-[0.12em] font-mono text-[0.92em] text-[#dbdee1] box-decoration-clone"
          >
            {token.slice(1, -1)}
          </code>,
      );
    } else if (token.startsWith('**')) {
      result.push(
          <strong key={key} className="font-bold text-[#f2f3f5]">
            {renderDiscordInline(token.slice(2, -2), key)}
          </strong>,
      );
    } else if (token.startsWith('__')) {
      result.push(
          <span key={key} className="underline decoration-current underline-offset-2">
          {renderDiscordInline(token.slice(2, -2), key)}
        </span>,
      );
    } else if (token.startsWith('~~')) {
      result.push(<del key={key}>{renderDiscordInline(token.slice(2, -2), key)}</del>);
    } else if (token.startsWith('||')) {
      result.push(
          <span
              key={key}
              className="rounded-[3px] bg-[#202225] px-1 text-transparent transition-colors hover:bg-transparent hover:text-[#dbdee1]"
              title="Spoiler – zum Anzeigen mit der Maus darüberfahren"
          >
          {renderDiscordInline(token.slice(2, -2), key)}
        </span>,
      );
    } else if (token.startsWith('*') || token.startsWith('_')) {
      result.push(<em key={key}>{renderDiscordInline(token.slice(1, -1), key)}</em>);
    } else if (/^https?:\/\//i.test(token)) {
      result.push(
          <a
              key={key}
              href={token}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#00a8fc] hover:underline"
          >
            {token}
          </a>,
      );
    }

    lastIndex = tokenMatch.index + token.length;
  }

  if (lastIndex < value.length) {
    result.push(value.slice(lastIndex));
  }

  return result;
};

const DiscordMarkdown: React.FC<DiscordMarkdownProps> = ({ content }) => {
  const lines = content.split(/\r?\n/);
  const rendered: React.ReactNode[] = [];
  let codeBlock: string[] = [];
  let inCodeBlock = false;

  lines.forEach((line, index) => {
    if (line.trimStart().startsWith('```')) {
      if (inCodeBlock) {
        rendered.push(
            <pre
                key={`code-block-${index}`}
                className="my-1 overflow-x-auto rounded-md bg-[#2b2d31] px-3 py-2 font-mono text-[0.82em] leading-relaxed text-[#dbdee1]"
            >
            <code>{codeBlock.join('\n')}</code>
          </pre>,
        );
        codeBlock = [];
        inCodeBlock = false;
      } else {
        inCodeBlock = true;
      }
      return;
    }

    if (inCodeBlock) {
      codeBlock.push(line);
      return;
    }

    if (!line.trim()) {
      rendered.push(<div key={`blank-${index}`} className="h-2" />);
      return;
    }

    const quoteMatch = line.match(/^>\s?(.*)$/);
    if (quoteMatch) {
      rendered.push(
          <div
              key={`quote-${index}`}
              className="my-0.5 border-l-[3px] border-[#4e5058] pl-2 text-[#b5bac1]"
          >
            {renderDiscordInline(quoteMatch[1], `quote-${index}`)}
          </div>,
      );
      return;
    }

    rendered.push(
        <div key={`line-${index}`} className="min-h-[1.4em]">
          {renderDiscordInline(line, `line-${index}`)}
        </div>,
    );
  });

  if (inCodeBlock && codeBlock.length > 0) {
    rendered.push(
        <pre
            key="code-block-unclosed"
            className="my-1 overflow-x-auto rounded-md bg-[#2b2d31] px-3 py-2 font-mono text-[0.82em] leading-relaxed text-[#dbdee1]"
        >
        <code>{codeBlock.join('\n')}</code>
      </pre>,
    );
  }

  return <div className="whitespace-pre-wrap break-words">{rendered}</div>;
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
      <div className="rounded-[1.15rem] border border-[#2d3246] bg-[linear-gradient(180deg,#141728_0%,#121524_100%)] overflow-hidden shadow-astra">
        {/* Banner */}
        <div className="h-[128px] relative bg-gradient-to-br from-[#4b46c8]/40 to-[#1a1d35]">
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
          <div className="relative -mt-[42px] mb-3">
            <div className="relative h-[84px] w-[84px]">
              <div className="h-[84px] w-[84px] overflow-hidden rounded-full border-[4px] border-[#141728] bg-[#1a1d35]">
                <img
                    key={(avatarUrl || defaultAvatar) + String(avatarErr)}
                    src={avatarErr ? (defaultAvatar as string) : (avatarUrl || (defaultAvatar as string))}
                    alt="Avatar"
                    className="w-full h-full object-cover"
                    onError={() => setAvatarErr(true)}
                    draggable={false}
                />
              </div>
              <span
                  aria-label="Bot ist online"
                  title="Online"
                  className="absolute -bottom-[1px] -right-[1px] h-[22px] w-[22px] rounded-full border-[4px] border-[#141728] bg-[#23a55a] shadow-[0_1px_4px_rgba(0,0,0,0.5)]"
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
              <svg
                  role="img"
                  aria-label="Verifizierte Discord-App"
                  viewBox="0 0 62 22"
                  className="h-[21px] w-[59px] shrink-0 drop-shadow-[0_2px_5px_rgba(79,91,255,0.28)]"
              >
                <defs>
                  <linearGradient id="astra-app-badge-gradient" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#7187ff" />
                    <stop offset="100%" stopColor="#5865f2" />
                  </linearGradient>
                </defs>
                <rect x="0.5" y="0.5" width="61" height="21" rx="10.5" fill="url(#astra-app-badge-gradient)" />
                <rect x="0.5" y="0.5" width="61" height="21" rx="10.5" fill="none" stroke="#aab5ff" strokeOpacity="0.45" />
                <path d="M8 11.2l2.2 2.2 4.3-4.7" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                <text x="37" y="14.1" textAnchor="middle" fill="#fff" fontSize="9.5" fontWeight="700" letterSpacing=".35">APP</text>
              </svg>
            </div>
            <div className="mt-3 rounded-xl bg-[#1d2238] border border-[#353c56] px-3 py-2.5">
              <p className="text-[0.78rem] font-semibold text-[#8a90ad] uppercase tracking-wide mb-1">Über mich</p>
              <div className="text-[0.9rem] text-[#cfd5ea] leading-relaxed font-sans"><DiscordMarkdown content={aboutText} /></div>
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
          <AlertTriangle className="h-8 w-8 text-rose-400" />
          <p className="text-[#c1c7de] text-center max-w-md">{loadError}</p>
          <StyledButton variant="secondary" onClick={() => guildId && loadData(guildId)}>
            Erneut versuchen
          </StyledButton>
        </div>
    );
  }

  return (
      <div className="space-y-4 pb-8">
        {/* Page Header */}
        <div className="flex items-center gap-4">
          <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-[#4b46c8]/15 border border-[#4b46c8]/30">
            <Paintbrush className="h-6 w-6 text-[#7de3ff]" />
          </div>
          <div>
            <h1 className="text-[1.2rem] font-bold text-white leading-tight">Bot-Personalisierer</h1>
            <p className="text-[0.82rem] text-[#9fa8c8] mt-0.5">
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
          <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,1.5fr)_minmax(320px,0.9fr)] xl:gap-5 2xl:grid-cols-[minmax(0,1.52fr)_minmax(340px,0.9fr)]">
            {/* Left: Settings */}
            <div className="w-full min-w-0 space-y-4">
              {/* Card 1: Nickname */}
              <SettingsCard
                header={
                  <div>
                    <h3 className="text-[#dbe3ff] font-medium">Server-Nickname</h3>
                    <p className="text-[#9fa8c8] mt-1 text-[0.82rem] leading-5">Ändere den Anzeigenamen von Astra auf diesem Server.</p>
                  </div>
                }
              >
                <div className="space-y-2">
                  <label className="text-[0.88rem] font-medium text-[#c1c7de]">Name auf diesem Server</label>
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
                  <p className="text-[0.8rem] text-[#6b7194]">Leer = wieder zum Standardnamen Astra.</p>
                </div>
              </SettingsCard>

              {/* Card 2: Avatar & Banner */}
              <SettingsCard
                header={
                  <div>
                    <h3 className="text-[#dbe3ff] font-medium">Profilbild & Banner</h3>
                    <p className="text-[#9fa8c8] mt-1 text-[0.82rem] leading-5">Lade ein individuelles Profilbild und Banner für diesen Server hoch.</p>
                  </div>
                }
              >
                <div className="grid grid-cols-1 items-start gap-3 sm:grid-cols-[220px_minmax(0,1fr)]">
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
                      hasImage={!!(data && data.avatar_path !== null)}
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
                      hasImage={!!(data && data.banner_path !== null)}
                      removing={bannerRemoving}
                  />
                </div>
              </SettingsCard>

              {/* Card 3: Reset */}
              <SettingsCard
                header={
                  <div>
                    <h3 className="text-[#dbe3ff] font-medium">Gefahrenzone</h3>
                    <p className="text-[#9fa8c8] mt-1 text-[0.82rem] leading-5">Setze alle Personalisierungen auf die Standardwerte zurück.</p>
                  </div>
                }
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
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
              </SettingsCard>
            </div>

            {/* Right: Preview (no outer card) */}
            <div className="flex w-full min-w-0 max-w-[460px] flex-col justify-self-start">
              <p className="text-[0.82rem] font-semibold text-[#7f89aa] uppercase tracking-[0.08em] mb-3">Live-Vorschau</p>
              <div className="w-full min-w-0">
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

        <SettingsSaveBar
            dirty={nicknameDirty}
            saving={nicknameSaving}
            onSave={handleNicknameSave}
            onCancel={() => {
              setNicknameInput(data?.nickname ?? '');
              setNicknameDirty(false);
            }}
        />
      </div>
  );
};

export default BotPersonalizationPage;
