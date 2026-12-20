// Utility functions to normalize backend values into strict, predictable types
// Keep these helpers minimal and side‑effect free.

export function toBool(value: unknown): boolean {
  if (typeof value === 'boolean') return value;
  if (typeof value === 'number') return value !== 0;
  if (typeof value === 'string') {
    const v = value.trim().toLowerCase();
    return v === 'true' || v === '1' || v === 'yes' || v === 'on' || v === 'enabled';
  }
  return false;
}

export function toIdOrNull(value: unknown): string | null {
  if (value == null) return null;
  if (typeof value === 'number') return value > 0 ? String(value) : null;
  if (typeof value === 'string') {
    const v = value.trim();
    if (!v || v === '0' || v.toLowerCase() === 'null' || v.toLowerCase() === 'undefined') return null;
    return v;
  }
  return null;
}

export function toNumber(value: unknown, fallback = 0): number {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string') {
    const n = Number(value);
    return Number.isFinite(n) ? n : fallback;
  }
  return fallback;
}
