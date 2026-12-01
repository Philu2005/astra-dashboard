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
      className="w-full max-w-[640px] lg:max-w-none lg:w-[115%] lg:-mr-8 xl:-mr-12 h-auto select-none pointer-events-none"
      draggable={false}
    />
  </div>
);
