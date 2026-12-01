import { AstraMascot } from '@/components/AstraMascot';

/* ────────────────────────────────────────────
   Hero product visualisation – mascot only.
   The dashboard miniature lives in the
   DashboardSection further down the page.
   ──────────────────────────────────────────── */
export const HeroDashboardPreview = () => (
  <div className="flex items-center justify-center lg:justify-end">
    <AstraMascot size={220} className="drop-shadow-[0_8px_32px_rgba(125,227,255,0.15)]" />
  </div>
);
