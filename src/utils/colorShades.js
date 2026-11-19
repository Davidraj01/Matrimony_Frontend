// Generates a Tailwind-style shade ramp from a single admin-picked hex
// color, so the admin panel only needs one color picker per palette (not
// eight) while src/index.css's @theme still gets a full set of CSS
// variables to drive every bg-brand-*/text-brand-* utility in the app.
function hexToHsl(hex) {
  const m = hex.replace("#", "").match(/^([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i);
  if (!m) return null;
  const [r, g, b] = m.slice(1).map((h) => parseInt(h, 16) / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  const l = (max + min) / 2;
  const d = max - min;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  if (d !== 0) {
    switch (max) {
      case r:
        h = ((g - b) / d) % 6;
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      default:
        h = (r - g) / d + 4;
    }
    h *= 60;
    if (h < 0) h += 360;
  }
  return { h, s, l };
}

const hslToHex = (h, s, l) => {
  const a = s * Math.min(l, 1 - l);
  const f = (n) => {
    const k = (n + h / 30) % 12;
    const c = l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return Math.round(255 * c)
      .toString(16)
      .padStart(2, "0");
  };
  return `#${f(0)}${f(8)}${f(4)}`;
};

// Lightness target for each step, tuned so *-500 ≈ the input color itself.
const STEPS = {
  50: 0.96,
  100: 0.91,
  200: 0.82,
  300: 0.7,
  400: 0.52,
  500: null, // the color as picked
  600: null, // darkened below 500
  700: null, // darkened further
};

export function generateShades(hex) {
  const hsl = hexToHsl(hex);
  if (!hsl) return null;
  const { h, s, l: baseL } = hsl;
  const shades = { 500: hex };
  for (const [step, lightness] of Object.entries(STEPS)) {
    if (step === "500") continue;
    if (Number(step) < 500) {
      shades[step] = hslToHex(h, Math.max(s * 0.6, 0.25), lightness);
    }
  }
  shades[600] = hslToHex(h, s, Math.max(baseL - 0.1, 0.08));
  shades[700] = hslToHex(h, s, Math.max(baseL - 0.18, 0.05));
  return shades;
}

// Applies a shade ramp to CSS custom properties, e.g. applyShades("brand",
// shades) sets --color-brand-50 .. --color-brand-700 on the document root —
// this is what makes every Tailwind brand-*/gold-* utility in the app
// reflect the admin's chosen color live, with no rebuild.
export function applyShades(prefix, shades) {
  if (!shades) return;
  const root = document.documentElement;
  for (const [step, value] of Object.entries(shades)) {
    root.style.setProperty(`--color-${prefix}-${step}`, value);
  }
}
