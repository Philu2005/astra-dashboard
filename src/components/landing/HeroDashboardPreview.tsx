import winterHeroSvg from '@/assets/astra-winter-hero.svg';

/* ────────────────────────────────────────────
   Hero product visualisation – Winter SVG
   illustration with Astra mascot and landscape.
   ──────────────────────────────────────────── */
export const HeroDashboardPreview = () => (
  <div className="relative w-full h-full min-h-[280px] sm:min-h-[340px] lg:min-h-[420px] flex items-center justify-center lg:justify-end">
    <img
      src={winterHeroSvg}
      alt="Astra Winterwelt – Maskottchen in verschneiter Landschaft"
      className="w-full max-w-[520px] sm:max-w-[600px] lg:max-w-[900px] xl:max-w-[950px] lg:-mr-4 xl:-mr-6 h-auto select-none pointer-events-none"
      draggable={false}
    />
  </div>
);
