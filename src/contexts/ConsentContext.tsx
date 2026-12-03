import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ConsentDecision, ConsentPreferences } from '@/types/consent';

const CONSENT_STORAGE_KEY = 'astra_consent';
const CONSENT_COOKIE_KEY = 'astra_consent_v';
const CONSENT_VERSION = '2026-11-13';

function getCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(new RegExp('(?:^|; )' + name.replace(/([.$?*|{}()\[\]\\\/\+^])/g, '\\$1') + '=([^;]*)'));
  return match ? decodeURIComponent(match[1]) : null;
}

function setCookie(name: string, value: string, days = 365) {
  if (typeof document === 'undefined') return;
  const expires = new Date(Date.now() + days * 24 * 60 * 60 * 1000).toUTCString();
  const secure = location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `${name}=${encodeURIComponent(value)}; Expires=${expires}; Path=/; SameSite=Lax${secure}`;
}

function deleteCookie(name: string) {
  if (typeof document === 'undefined') return;
  document.cookie = `${name}=; Expires=Thu, 01 Jan 1970 00:00:00 GMT; Path=/; SameSite=Lax`;
}

const defaultPreferences: ConsentPreferences = {
  necessary: true,
  analytics: false,
};

type ConsentContextType = {
  decision: ConsentDecision | null;
  preferences: ConsentPreferences;
  hasConsent: boolean;
  bannerOpen: boolean;
  settingsOpen: boolean;
  acceptAll: () => void;
  acceptNecessaryOnly: () => void;
  savePreferences: (analytics: boolean) => void;
  openSettings: () => void;
  closeSettings: () => void;
  reopenBanner: () => void;
  revokeOptionalConsent: () => void;
};

const ConsentContext = createContext<ConsentContextType | undefined>(undefined);

export const ConsentProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [decision, setDecision] = useState<ConsentDecision | null>(null);
  const [bannerOpen, setBannerOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(CONSENT_STORAGE_KEY);
      const cookieMarker = getCookie(CONSENT_COOKIE_KEY);
      // Wenn kein Cookie-Marker existiert, Banner anzeigen – unabhängig vom LocalStorage.
      if (!cookieMarker) {
        setBannerOpen(true);
        return;
      }

      if (!raw) {
        setBannerOpen(true);
        return;
      }

      const parsed = JSON.parse(raw) as ConsentDecision;
      if (parsed.version !== CONSENT_VERSION) {
        setBannerOpen(true);
        return;
      }

      setDecision(parsed);
    } catch {
      setBannerOpen(true);
    }
  }, []);

  const persist = useCallback((preferences: ConsentPreferences) => {
    const nextDecision: ConsentDecision = {
      version: CONSENT_VERSION,
      updatedAt: new Date().toISOString(),
      preferences,
    };

    setDecision(nextDecision);
    setBannerOpen(false);
    setSettingsOpen(false);
    window.localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(nextDecision));
    // Spiegele die Einwilligung zusätzlich in einem Cookie, damit
    // „Cookies löschen“ den Banner zuverlässig wieder erscheinen lässt.
    setCookie(CONSENT_COOKIE_KEY, CONSENT_VERSION, 365);
  }, []);

  const acceptAll = useCallback(() => {
    persist({ necessary: true, analytics: true });
  }, [persist]);

  const acceptNecessaryOnly = useCallback(() => {
    persist({ necessary: true, analytics: false });
  }, [persist]);

  const savePreferences = useCallback(
    (analytics: boolean) => {
      persist({ necessary: true, analytics });
    },
    [persist],
  );

  const openSettings = useCallback(() => {
    setSettingsOpen(true);
  }, []);

  const closeSettings = useCallback(() => {
    setSettingsOpen(false);
  }, []);

  const reopenBanner = useCallback(() => {
    setBannerOpen(true);
  }, []);

  const revokeOptionalConsent = useCallback(() => {
    persist({ necessary: true, analytics: false });
  }, [persist]);

  const preferences = decision?.preferences ?? defaultPreferences;
  const hasConsent = Boolean(decision);

  const value = useMemo<ConsentContextType>(
    () => ({
      decision,
      preferences,
      hasConsent,
      bannerOpen,
      settingsOpen,
      acceptAll,
      acceptNecessaryOnly,
      savePreferences,
      openSettings,
      closeSettings,
      reopenBanner,
      revokeOptionalConsent,
    }),
    [
      decision,
      preferences,
      hasConsent,
      bannerOpen,
      settingsOpen,
      acceptAll,
      acceptNecessaryOnly,
      savePreferences,
      openSettings,
      closeSettings,
      reopenBanner,
      revokeOptionalConsent,
    ],
  );

  return <ConsentContext.Provider value={value}>{children}</ConsentContext.Provider>;
};

export const useConsent = () => {
  const context = useContext(ConsentContext);
  if (!context) {
    throw new Error('useConsent must be used within a ConsentProvider');
  }

  return context;
};
