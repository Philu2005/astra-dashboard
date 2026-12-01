import winterHeroSvg from '@/assets/astra-winter-hero.svg';

/* ────────────────────────────────────────────
   Hero product visualisation – Winter SVG
   illustration with Astra mascot and landscape.
   ──────────────────────────────────────────── */
export const HeroDashboardPreview = () => (
  <div className="relative w-full h-full min-h-[280px] sm:min-h-[340px] lg:min-h-[480px] flex items-center justify-center lg:justify-end lg:-mr-8 xl:-mr-12">
    <img
      src={winterHeroSvg}
      alt="Astra Winterwelt – Maskottchen in verschneiter Landschaft"
      className="w-full max-w-[520px] sm:max-w-[600px] lg:max-w-none lg:w-[115%] xl:w-[120%] h-auto select-none pointer-events-none"
      draggable={false}
    />
  </div>
);
