import { cn } from '@/lib/utils';

/**
 * AstraMascot – A friendly character derived from the Astra logo.
 *
 * The original logo is a symmetrical star/arrow shape with side wings
 * in dark-blue outlines and cyan/blue/white gradient fills.
 * This mascot keeps the star body, transforms the side elements into
 * small wings, and adds expressive eyes, a mouth, cheeks and an antenna
 * to create a charming, recognisable brand character.
 *
 * Built entirely as inline SVG so it scales without quality loss and
 * individual parts (eyes, mouth, wings) live in separate <g> groups
 * for independent animation.
 *
 * Respects `prefers-reduced-motion`.
 */

type AstraMascotProps = {
  /** Rendered width in px (height scales proportionally) */
  size?: number;
  className?: string;
};

export const AstraMascot = ({ size = 120, className }: AstraMascotProps) => {
  return (
    <div
      className={cn('inline-flex items-center justify-center select-none', className)}
      style={{ width: size, height: size }}
    >
      <svg
        viewBox="0 0 200 220"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full motion-reduce:![animation:none]"
        role="img"
        aria-label="Astra Maskottchen"
      >
        <defs>
          {/* Body gradient – matches logo blues */}
          <linearGradient id="mascot-body" x1="100" y1="40" x2="100" y2="190" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#5ec8f2" />
            <stop offset="50%" stopColor="#3a8fd4" />
            <stop offset="100%" stopColor="#1b3a6b" />
          </linearGradient>
          {/* Outline colour from logo */}
          <linearGradient id="mascot-outline" x1="100" y1="30" x2="100" y2="200" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#2a5ea8" />
            <stop offset="100%" stopColor="#0e2351" />
          </linearGradient>
          {/* Wing gradient */}
          <linearGradient id="mascot-wing-l" x1="0" y1="100" x2="50" y2="140" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#7de3ff" />
            <stop offset="100%" stopColor="#3a8fd4" />
          </linearGradient>
          <linearGradient id="mascot-wing-r" x1="200" y1="100" x2="150" y2="140" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#7de3ff" />
            <stop offset="100%" stopColor="#3a8fd4" />
          </linearGradient>
          {/* Cyan glow for antenna */}
          <radialGradient id="mascot-glow" cx="100" cy="38" r="18" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#7de3ff" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#7de3ff" stopOpacity="0" />
          </radialGradient>
          {/* Eye shine */}
          <radialGradient id="eye-shine" cx="0.35" cy="0.3" r="0.5">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </radialGradient>
          {/* Cheek blush */}
          <radialGradient id="cheek-blush" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0%" stopColor="#7de3ff" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#7de3ff" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* ── Floating animation wrapper ── */}
        <g className="motion-reduce:![animation:none]" style={{ animation: 'mascot-float 3.5s ease-in-out infinite' }}>

          {/* ── Antenna ── */}
          <g className="origin-[100px_55px]">
            <line x1="100" y1="55" x2="100" y2="35" stroke="url(#mascot-outline)" strokeWidth="3" strokeLinecap="round" />
            <circle cx="100" cy="32" r="5" fill="#7de3ff" className="motion-reduce:![animation:none]" style={{ animation: 'mascot-antenna-pulse 2.5s ease-in-out infinite' }} />
            <circle cx="100" cy="32" r="12" fill="url(#mascot-glow)" className="motion-reduce:![animation:none]" style={{ animation: 'mascot-antenna-pulse 2.5s ease-in-out infinite' }} />
          </g>

          {/* ── Left Wing ── */}
          <g className="origin-[55px_115px] motion-reduce:![animation:none]" style={{ animation: 'mascot-wing-left 2.8s ease-in-out infinite' }}>
            <path
              d="M55 100 L18 85 L10 110 L30 125 L55 130 Z"
              fill="url(#mascot-wing-l)"
              stroke="url(#mascot-outline)"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            {/* Wing detail lines */}
            <line x1="50" y1="108" x2="22" y2="98" stroke="#1b3a6b" strokeWidth="1" opacity="0.4" />
            <line x1="48" y1="118" x2="28" y2="115" stroke="#1b3a6b" strokeWidth="1" opacity="0.3" />
          </g>

          {/* ── Right Wing ── */}
          <g className="origin-[145px_115px] motion-reduce:![animation:none]" style={{ animation: 'mascot-wing-right 2.8s ease-in-out infinite' }}>
            <path
              d="M145 100 L182 85 L190 110 L170 125 L145 130 Z"
              fill="url(#mascot-wing-r)"
              stroke="url(#mascot-outline)"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <line x1="150" y1="108" x2="178" y2="98" stroke="#1b3a6b" strokeWidth="1" opacity="0.4" />
            <line x1="152" y1="118" x2="172" y2="115" stroke="#1b3a6b" strokeWidth="1" opacity="0.3" />
          </g>

          {/* ── Star Body (derived from logo shape) ── */}
          <g>
            {/* Main star/diamond body – the central pointed shape from the logo */}
            <path
              d="M100 55 L140 90 L145 140 L130 170 L100 185 L70 170 L55 140 L60 90 Z"
              fill="url(#mascot-body)"
              stroke="url(#mascot-outline)"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            {/* Top point accent (like the logo's upper spike) */}
            <path
              d="M100 55 L110 72 L100 68 L90 72 Z"
              fill="#7de3ff"
              opacity="0.5"
            />
            {/* Bottom point accent */}
            <path
              d="M100 185 L110 170 L100 175 L90 170 Z"
              fill="#1b3a6b"
              opacity="0.4"
            />
            {/* Highlight / shine on body */}
            <path
              d="M100 60 L130 88 L128 110 L100 95 L72 110 L70 88 Z"
              fill="white"
              opacity="0.1"
            />
          </g>

          {/* ── Face ── */}
          <g>
            {/* ── Eyes ── */}
            <g className="motion-reduce:![animation:none]" style={{ animation: 'mascot-blink 4.5s ease-in-out infinite' }}>
              {/* Left eye */}
              <ellipse cx="82" cy="115" rx="10" ry="12" fill="white" />
              <ellipse cx="82" cy="115" rx="10" ry="12" fill="url(#eye-shine)" />
              <circle cx="84" cy="114" r="5.5" fill="#0e2351" />
              <circle cx="86" cy="111" r="2" fill="white" opacity="0.9" />

              {/* Right eye */}
              <ellipse cx="118" cy="115" rx="10" ry="12" fill="white" />
              <ellipse cx="118" cy="115" rx="10" ry="12" fill="url(#eye-shine)" />
              <circle cx="120" cy="114" r="5.5" fill="#0e2351" />
              <circle cx="122" cy="111" r="2" fill="white" opacity="0.9" />
            </g>

            {/* ── Cheeks ── */}
            <ellipse cx="68" cy="130" rx="10" ry="7" fill="url(#cheek-blush)" />
            <ellipse cx="132" cy="130" rx="10" ry="7" fill="url(#cheek-blush)" />

            {/* ── Mouth ── */}
            <path
              d="M92 138 Q100 148 108 138"
              fill="none"
              stroke="#0e2351"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </g>

          {/* ── Small sparkles around the character ── */}
          <circle cx="48" cy="75" r="2.5" fill="#7de3ff" opacity="0.5" className="motion-reduce:![animation:none]" style={{ animation: 'mascot-sparkle 3s ease-in-out infinite' }} />
          <circle cx="155" cy="70" r="2" fill="#7de3ff" opacity="0.4" className="motion-reduce:![animation:none]" style={{ animation: 'mascot-sparkle 3s ease-in-out infinite 0.8s' }} />
          <circle cx="42" cy="145" r="1.5" fill="#a78bfa" opacity="0.4" className="motion-reduce:![animation:none]" style={{ animation: 'mascot-sparkle 3s ease-in-out infinite 1.5s' }} />
          <circle cx="160" cy="150" r="2" fill="#a78bfa" opacity="0.35" className="motion-reduce:![animation:none]" style={{ animation: 'mascot-sparkle 3s ease-in-out infinite 2s' }} />
        </g>

        {/* Keyframe animations injected via <style> inside SVG */}
        <style>{`
          @keyframes mascot-float {
            0%, 100% { transform: translateY(0); }
            50% { transform: translateY(-6px); }
          }
          @keyframes mascot-blink {
            0%, 42%, 46%, 100% { transform: scaleY(1); }
            44% { transform: scaleY(0.08); }
          }
          @keyframes mascot-wing-left {
            0%, 100% { transform: rotate(0deg); }
            50% { transform: rotate(-8deg); }
          }
          @keyframes mascot-wing-right {
            0%, 100% { transform: rotate(0deg); }
            50% { transform: rotate(8deg); }
          }
          @keyframes mascot-antenna-pulse {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.5; }
          }
          @keyframes mascot-sparkle {
            0%, 100% { opacity: 0; transform: scale(0.5); }
            50% { opacity: 0.7; transform: scale(1.2); }
          }
          @media (prefers-reduced-motion: reduce) {
            * { animation: none !important; }
          }
        `}</style>
      </svg>
    </div>
  );
};
