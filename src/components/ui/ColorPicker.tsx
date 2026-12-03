import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

function clamp(n: number, min = 0, max = 1) { return Math.min(max, Math.max(min, n)); }

function hsvToRgb(h: number, s: number, v: number) {
  let f = (n: number, k = (n + h * 6) % 6) => v - v * s * Math.max(Math.min(k, 4 - k, 1), 0);
  const r = Math.round(f(5) * 255), g = Math.round(f(3) * 255), b = Math.round(f(1) * 255);
  return { r, g, b };
}
function rgbToHex(r: number, g: number, b: number) {
  return '#' + [r, g, b].map((x) => x.toString(16).padStart(2, '0')).join('');
}
function hexToRgb(hex: string) {
  const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!m) return null;
  return { r: parseInt(m[1], 16), g: parseInt(m[2], 16), b: parseInt(m[3], 16) };
}
function rgbToHsv(r: number, g: number, b: number) {
  r /= 255; g /= 255; b /= 255;
  const v = Math.max(r, g, b), n = v - Math.min(r, g, b);
  const h = n === 0 ? 0 : n && (v === r) ? (g - b) / n : v === g ? 2 + (b - r) / n : 4 + (r - g) / n;
  const hue = (60 * (h < 0 ? h + 6 : h)) / 360;
  const s = v === 0 ? 0 : n / v;
  return { h: hue, s, v };
}

export interface ColorPickerProps {
  value: string | null; // hex like #3498db
  onChange: (hex: string | null) => void;
  label?: string;
  className?: string;
}

export const ColorPicker: React.FC<ColorPickerProps> = ({ value, onChange, label, className }) => {
  const initialHex = value && /^#?[0-9a-fA-F]{6}$/.test(value) ? (value.startsWith('#') ? value : `#${value}`) : '#3498db';
  const rgbInit = hexToRgb(initialHex)!;
  const hsvInit = rgbToHsv(rgbInit.r, rgbInit.g, rgbInit.b);

  const [h, setH] = useState(hsvInit.h);
  const [s, setS] = useState(hsvInit.s);
  const [v, setV] = useState(hsvInit.v);
  const hex = useMemo(() => {
    const { r, g, b } = hsvToRgb(h, s, v);
    return rgbToHex(r, g, b);
  }, [h, s, v]);

  useEffect(() => { onChange(hex); }, [hex]);

  const satRef = useRef<HTMLDivElement>(null);
  const onSatDrag = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    const el = satRef.current; if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = ('touches' in e ? e.touches[0].clientX : (e as React.MouseEvent).clientX) - rect.left;
    const cy = ('touches' in e ? e.touches[0].clientY : (e as React.MouseEvent).clientY) - rect.top;
    setS(clamp(cx / rect.width));
    setV(clamp(1 - cy / rect.height));
  }, []);

  const startDrag = (handler: (e: any) => void) => (e: any) => {
    handler(e);
    const move = (ev: any) => handler(ev);
    const up = () => { window.removeEventListener('mousemove', move); window.removeEventListener('mouseup', up); window.removeEventListener('touchmove', move); window.removeEventListener('touchend', up); };
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseup', up);
    window.addEventListener('touchmove', move, { passive: false });
    window.addEventListener('touchend', up);
  };

  const onHue = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setH(parseFloat(e.target.value));
  }, []);

  const onHexInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.startsWith('#') ? e.target.value : `#${e.target.value}`;
    const rgb = hexToRgb(val);
    if (rgb) {
      const hsv = rgbToHsv(rgb.r, rgb.g, rgb.b);
      setH(hsv.h); setS(hsv.s); setV(hsv.v);
    }
    onChange(val);
  }, [onChange]);

  const hueBg = 'linear-gradient(90deg, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00)';
  const { r, g, b } = hsvToRgb(h, 1, 1);
  const satBg = `linear-gradient(0deg, #000, rgba(0,0,0,0)), linear-gradient(90deg, #fff, rgb(${r},${g},${b}))`;

  return (
    <div className={cn('w-full', className)}>
      {label && <p className="text-[0.88rem] font-medium text-[#c1c7de] mb-2">{label}</p>}
      <div className="flex items-stretch gap-3">
        <div className="flex-1 min-w-0">
          <div
            ref={satRef}
            className="w-full h-36 rounded-lg cursor-crosshair relative"
            style={{ backgroundImage: satBg }}
            onMouseDown={startDrag(onSatDrag)}
            onTouchStart={startDrag(onSatDrag)}
          >
            <div
              className="absolute h-4 w-4 rounded-full border-2 border-white shadow -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${s * 100}%`, top: `${(1 - v) * 100}%` }}
            />
          </div>
          <div className="mt-3 h-3 rounded-full" style={{ backgroundImage: hueBg }}>
            <input
              type="range"
              min={0}
              max={1}
              step={0.001}
              value={h}
              onChange={onHue}
              className="w-full h-3 appearance-none bg-transparent cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:shadow"
            />
          </div>
        </div>
        <div className="w-28 shrink-0 flex flex-col gap-2">
          <div className="h-9 rounded-md border border-[#2d3246] bg-[#0b0e1a] px-2 flex items-center text-sm text-[#c1c7de]">
            <span className="opacity-60 mr-1">#</span>
            <input
              className="bg-transparent outline-none w-full text-[#c1c7de] placeholder-[#7d84a8]"
              value={hex.replace('#', '')}
              onChange={onHexInput}
              maxLength={6}
              spellCheck={false}
            />
          </div>
          <div className="h-9 rounded-md border border-[#2d3246] overflow-hidden">
            <div className="h-full w-full" style={{ background: hex }} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ColorPicker;
