import winterHeroSvg from '@/assets/astra-winter-mascot.svg';

/* ────────────────────────────────────────────
   Hero product visualisation – Winter SVG
   illustration with Astra mascot and landscape.
   ──────────────────────────────────────────── */
export const HeroDashboardPreview = () => (
  <img
    src={winterHeroSvg}
    alt="Astra Winterwelt – Maskottchen in verschneiter Landschaft"
    className="w-full h-auto max-h-[600px] xl:max-h-[700px] object-contain select-none pointer-events-none"
    draggable={false}
  />
);
