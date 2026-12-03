
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Pipette, RotateCcw } from 'lucide-react';
import { cn } from '@/lib/utils';

type HSV = {
  h: number;
  s: number;
  v: number;
};

export interface ColorPickerProps {
  value: string | null;
  onChange: (hex: string | null) => void;
  label?: string;
  className?: string;
}

const DEFAULT_COLOR = '#4b46c8';

const PRESETS = [
  '#4b46c8',
  '#7de3ff',
  '#8b5cf6',
  '#ec4899',
  '#ef4444',
  '#f97316',
  '#eab308',
  '#22c55e',
  '#14b8a6',
  '#3b82f6',
  '#64748b',
  '#ffffff',
];

function clamp(n: number, min = 0, max = 1) {
  return Math.min(max, Math.max(min, n));
}

function hsvToRgb({ h, s, v }: HSV) {
  const f = (n: number, k = (n + h * 6) % 6) =>
      v - v * s * Math.max(Math.min(k, 4 - k, 1), 0);

  return {
    r: Math.round(f(5) * 255),
    g: Math.round(f(3) * 255),
    b: Math.round(f(1) * 255),
  };
}

function rgbToHex(r: number, g: number, b: number) {
  return (
      '#' +
      [r, g, b]
          .map((x) => x.toString(16).padStart(2, '0'))
          .join('')
  );
}

function hexToRgb(hex: string) {
  const match = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);

  if (!match) return null;

  return {
    r: parseInt(match[1], 16),
    g: parseInt(match[2], 16),
    b: parseInt(match[3], 16),
  };
}

function rgbToHsv(r: number, g: number, b: number): HSV {
  r /= 255;
  g /= 255;
  b /= 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;

  let h = 0;

  if (delta !== 0) {
    if (max === r) h = ((g - b) / delta) % 6;
    else if (max === g) h = (b - r) / delta + 2;
    else h = (r - g) / delta + 4;
  }

  return {
    h: (h < 0 ? h + 6 : h) / 6,
    s: max === 0 ? 0 : delta / max,
    v: max,
  };
}

function normalizeHex(value: string) {
  const normalized = value.startsWith('#') ? value : `#${value}`;

  return /^#[a-f\d]{6}$/i.test(normalized)
      ? normalized.toLowerCase()
      : null;
}

function colorToHsv(color: string): HSV {
  const rgb = hexToRgb(color);

  if (!rgb) return rgbToHsv(75, 70, 200);

  return rgbToHsv(rgb.r, rgb.g, rgb.b);
}

export const ColorPicker: React.FC<ColorPickerProps> = ({
                                                          value,
                                                          onChange,
                                                          label,
                                                          className,
                                                        }) => {
  const currentColor = normalizeHex(value ?? '') ?? DEFAULT_COLOR;

  const [hsv, setHsv] = useState<HSV>(() => colorToHsv(currentColor));
  const [hexInput, setHexInput] = useState(currentColor.slice(1));
  const [expanded, setExpanded] = useState(false);

  const saturationRef = useRef<HTMLDivElement>(null);

  const hex = useMemo(() => {
    const { r, g, b } = hsvToRgb(hsv);
    return rgbToHex(r, g, b);
  }, [hsv]);

  const hueColor = useMemo(
      () => rgbToHex(...Object.values(hsvToRgb({ h: hsv.h, s: 1, v: 1 })) as [number, number, number]),
      [hsv.h]
  );

  useEffect(() => {
    const normalized = normalizeHex(value ?? '');

    if (normalized) {
      setHsv(colorToHsv(normalized));
      setHexInput(normalized.slice(1));
    }
  }, [value]);

  const updateColor = (next: HSV) => {
    const normalized = {
      h: clamp(next.h),
      s: clamp(next.s),
      v: clamp(next.v),
    };

    setHsv(normalized);

    const { r, g, b } = hsvToRgb(normalized);
    const nextHex = rgbToHex(r, g, b);

    setHexInput(nextHex.slice(1));
    onChange(nextHex);
  };

  const updateSaturation = (event: React.PointerEvent<HTMLDivElement>) => {
    const element = saturationRef.current;
    if (!element) return;

    const rect = element.getBoundingClientRect();

    const saturation = clamp((event.clientX - rect.left) / rect.width);
    const brightness = clamp(1 - (event.clientY - rect.top) / rect.height);

    updateColor({
      ...hsv,
      s: saturation,
      v: brightness,
    });
  };

  const handleHexChange = (input: string) => {
    const cleaned = input.replace(/[^a-fA-F0-9]/g, '').slice(0, 6);
    setHexInput(cleaned);

    if (cleaned.length !== 6) return;

    const normalized = normalizeHex(cleaned);
    if (!normalized) return;

    const next = colorToHsv(normalized);
    setHsv(next);
    onChange(normalized);
  };

  const handleReset = () => {
    setHsv(colorToHsv(DEFAULT_COLOR));
    setHexInput(DEFAULT_COLOR.slice(1));
    onChange(null);
  };

  const hueBackground =
      'linear-gradient(90deg, #ff0000 0%, #ffff00 16.66%, #00ff00 33.33%, #00ffff 50%, #0000ff 66.66%, #ff00ff 83.33%, #ff0000 100%)';

  return (
      <div className={cn('w-full space-y-3', className)}>
        {label && (
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-[#dce0f5]">
                {label}
              </label>

              <button
                  type="button"
                  onClick={handleReset}
                  className="flex items-center gap-1 text-[11px] text-[#858ca8] transition-colors hover:text-white"
              >
                <RotateCcw className="h-3 w-3" />
                Zurücksetzen
              </button>
            </div>
        )}

        <div className="rounded-xl border border-[#292e46] bg-[#111522] p-3 shadow-lg shadow-black/10">
          {/* Aktuelle Farbe + Hex-Eingabe (kompakt, immer sichtbar) */}
          <div className="flex items-center gap-2.5">
            <div
                className="h-9 w-9 shrink-0 rounded-lg border border-white/10 shadow-sm"
                style={{ backgroundColor: hex }}
            />

            <div className="min-w-0 flex-1">
              <div className="flex h-8 items-center rounded-lg border border-[#30364f] bg-[#0b0e18] px-2.5 transition-colors focus-within:border-[#4b46c8] focus-within:ring-1 focus-within:ring-[#4b46c8]/20">
                <span className="mr-1 text-xs text-[#747c9c]">#</span>
                <input
                    value={hexInput}
                    onChange={(event) => handleHexChange(event.target.value)}
                    onBlur={() => setHexInput(hex.slice(1))}
                    maxLength={6}
                    spellCheck={false}
                    aria-label="HEX-Farbcode eingeben"
                    className="w-full bg-transparent font-mono text-xs font-medium uppercase text-[#e1e5f7] outline-none placeholder:text-[#535b79]"
                    placeholder="4B46C8"
                />
                {hexInput.length === 6 && normalizeHex(hexInput) && (
                    <Check className="h-3.5 w-3.5 shrink-0 text-[#7de3ff]" />
                )}
              </div>
            </div>
          </div>

          {/* Schnellfarben (immer sichtbar) */}
          <div className="mt-3 flex flex-wrap gap-1.5">
            {PRESETS.map((preset) => {
              const selected = hex.toLowerCase() === preset.toLowerCase();

              return (
                  <button
                      key={preset}
                      type="button"
                      onClick={() => updateColor(colorToHsv(preset))}
                      aria-label={`Farbe ${preset} auswählen`}
                      aria-pressed={selected}
                      className={cn(
                          'flex h-7 w-7 items-center justify-center rounded-full border transition-all duration-150',
                          'hover:scale-110 hover:border-white/60',
                          selected
                              ? 'scale-110 border-[#7de3ff] ring-2 ring-[#7de3ff]/25'
                              : 'border-white/10'
                      )}
                      style={{ backgroundColor: preset }}
                  >
                    {selected && (
                        <Check className="h-3 w-3 text-white drop-shadow-md" />
                    )}
                  </button>
              );
            })}
          </div>

          {/* Aufklapp-Button für erweiterten Picker */}
          <button
              type="button"
              onClick={() => setExpanded(!expanded)}
              className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-lg border border-[#292e46] bg-[#0d1020] py-1.5 text-[11px] font-medium text-[#858ca8] transition-colors hover:border-[#3a4060] hover:text-[#c1c7de]"
          >
            <Pipette className="h-3 w-3" />
            Eigene Farbe wählen
            <ChevronDown className={cn('h-3 w-3 transition-transform duration-200', expanded && 'rotate-180')} />
          </button>

          {/* Erweiterter Picker (aufklappbar) */}
          {expanded && (
            <div className="mt-3 space-y-3">
              {/* Saturation/Brightness */}
              <div
                  ref={saturationRef}
                  role="application"
                  aria-label="Farbintensität und Helligkeit auswählen"
                  className="relative h-36 w-full cursor-crosshair touch-none rounded-lg border border-white/5"
                  style={{
                    backgroundColor: hueColor,
                    backgroundImage:
                        'linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, transparent)',
                  }}
                  onPointerDown={(event) => {
                    event.currentTarget.setPointerCapture(event.pointerId);
                    updateSaturation(event);
                  }}
                  onPointerMove={(event) => {
                    if (event.buttons === 1) updateSaturation(event);
                  }}
              >
                <div
                    className="pointer-events-none absolute h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_0_0_1.5px_rgba(0,0,0,0.3),0_1px_4px_rgba(0,0,0,0.5)]"
                    style={{
                      left: `${hsv.s * 100}%`,
                      top: `${(1 - hsv.v) * 100}%`,
                    }}
                />
              </div>

              {/* Hue slider */}
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="text-[10px] font-medium text-[#9299b5]">Farbton</span>
                  <span className="font-mono text-[10px] text-[#7de3ff]">{Math.round(hsv.h * 360)}°</span>
                </div>

                <div className="relative h-3 rounded-full" style={{ background: hueBackground }}>
                  <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.001}
                      value={hsv.h}
                      onChange={(event) =>
                          updateColor({
                            ...hsv,
                            h: Number(event.target.value),
                          })
                      }
                      aria-label="Farbton"
                      className="absolute inset-0 h-full w-full cursor-pointer appearance-none rounded-full bg-transparent
                      [&::-webkit-slider-runnable-track]:bg-transparent
                      [&::-webkit-slider-runnable-track]:rounded-full
                      [&::-webkit-slider-thumb]:h-[18px]
                      [&::-webkit-slider-thumb]:w-[18px]
                      [&::-webkit-slider-thumb]:appearance-none
                      [&::-webkit-slider-thumb]:rounded-full
                      [&::-webkit-slider-thumb]:border-2
                      [&::-webkit-slider-thumb]:border-white
                      [&::-webkit-slider-thumb]:bg-[#111522]
                      [&::-webkit-slider-thumb]:shadow-[0_0_0_1px_rgba(0,0,0,0.3),0_1px_4px_rgba(0,0,0,0.5)]
                      [&::-webkit-slider-thumb]:cursor-pointer
                      [&::-moz-range-track]:bg-transparent
                      [&::-moz-range-thumb]:h-4
                      [&::-moz-range-thumb]:w-4
                      [&::-moz-range-thumb]:rounded-full
                      [&::-moz-range-thumb]:border-2
                      [&::-moz-range-thumb]:border-white
                      [&::-moz-range-thumb]:bg-[#111522]
                      [&::-moz-range-thumb]:shadow-[0_0_0_1px_rgba(0,0,0,0.3),0_1px_4px_rgba(0,0,0,0.5)]
                      [&::-moz-range-thumb]:cursor-pointer"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
  );
};

export default ColorPicker;
