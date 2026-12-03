import React from 'react';
import { cn } from '@/lib/utils';

/** Vordefinierte Breitenstufen für unterschiedliche Seitentypen */
export type ModulePageWidth = 'compact' | 'medium' | 'wide' | 'full';

const widthMap: Record<ModulePageWidth, string> = {
  /** Einfache Einstellungsseiten mit wenigen Controls */
  compact: 'max-w-[720px]',
  /** Standard-Konfigurationsseiten */
  medium: 'max-w-[900px]',
  /** Umfangreiche Verwaltungsseiten und Formulare */
  wide: 'max-w-[1100px]',
  /** Volle verfügbare Breite (z.B. Tabellen, Logs) */
  full: 'max-w-[1280px]',
};

export interface ModulePageLayoutProps extends React.HTMLAttributes<HTMLDivElement> {
  /**
   * Breitenstufe des Inhaltsbereichs.
   * - compact: Einfache Einstellungsseiten (720px)
   * - medium: Standard-Konfiguration (900px)
   * - wide: Umfangreiche Verwaltung/Formulare (1100px)
   * - full: Tabellen, Logs (1280px)
   *
   * Alternativ kann maxWidthClassName für individuelle Werte genutzt werden.
   */
  width?: ModulePageWidth;
  /**
   * Überschreibt die Breitenstufe mit einer individuellen Tailwind-Klasse.
   */
  maxWidthClassName?: string;
  /**
   * Optionales zweispaltiges Layout (Hauptinhalt + Sidebar/Vorschau).
   * Auf Mobile immer einspaltig.
   */
  twoColumns?: boolean;
  /**
   * Spaltenverteilung für twoColumns. Standard: 60/40.
   */
  columnSplit?: string;
}

/**
 * Einheitlicher Seitenrahmen für alle Modul-Seiten.
 * Stellt konsistente Abstände und Breitenbegrenzung sicher.
 */
export const ModulePageLayout: React.FC<ModulePageLayoutProps> = ({
  className,
  children,
  width = 'medium',
  maxWidthClassName,
  twoColumns,
  columnSplit = 'lg:grid-cols-[minmax(0,60%)_1fr]',
  ...rest
}) => {
  const maxW = maxWidthClassName || widthMap[width];

  return (
    <div className={cn('w-full px-4 sm:px-6 lg:px-8', className)} {...rest}>
      <div className={cn('mx-auto', maxW)}>
        <div
          className={cn(
            twoColumns
              ? `grid grid-cols-1 gap-4 sm:gap-5 ${columnSplit}`
              : 'flex flex-col gap-4 sm:gap-5',
          )}
        >
          {children}
        </div>
      </div>
    </div>
  );
};

export default ModulePageLayout;
