import { toUnicodeFont, type UnicodeFontKey } from './unicodeFonts';

export type BBCodeEffect = 'horizontal' | 'three-color' | 'solid';

interface GenerateBBCodeOptions {
  text: string;
  effect: BBCodeEffect;
  startColor: string;
  middleColor: string;
  endColor: string;
  font: UnicodeFontKey;
  size: string; // "None" | "50" | "85" | "100" | "150"
  bold: boolean;
  italic: boolean;
}

const ALLOWED_SIZES = new Set(['50', '85', '100', '150']);

function sanitizeHexColor(hex: string, fallback = '#000000'): string {
  const trimmed = hex.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(trimmed)) return trimmed;
  if (/^#[0-9a-fA-F]{3}$/.test(trimmed)) {
    const [, r, g, b] = trimmed;
    return `#${r}${r}${g}${g}${b}${b}`;
  }
  return fallback;
}

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = sanitizeHexColor(hex).slice(1);
  const value = parseInt(clean, 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (v: number) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function interpolateColor(start: string, end: string, t: number): string {
  const [r1, g1, b1] = hexToRgb(start);
  const [r2, g2, b2] = hexToRgb(end);
  return rgbToHex(r1 + (r2 - r1) * t, g1 + (g2 - g1) * t, b1 + (b2 - b1) * t);
}

export interface BBCodePreviewToken {
  char: string;
  color: string | null;
}

export function generatePreviewTokens(opts: GenerateBBCodeOptions): BBCodePreviewToken[] {
  const { text, effect, font } = opts;
  if (!text) return [];

  const startColor = sanitizeHexColor(opts.startColor);
  const middleColor = sanitizeHexColor(opts.middleColor);
  const endColor = sanitizeHexColor(opts.endColor);

  const transformed = toUnicodeFont(text, font);
  const chars = Array.from(transformed);
  const n = chars.length;

  return chars.map((ch, i) => {
    if (ch.trim() === '') return { char: ch, color: null };

    let color: string;
    if (effect === 'solid' || n <= 1) {
      color = startColor;
    } else if (effect === 'three-color') {
      const t = i / (n - 1);
      color = t <= 0.5
        ? interpolateColor(startColor, middleColor, t / 0.5)
        : interpolateColor(middleColor, endColor, (t - 0.5) / 0.5);
    } else {
      const t = i / (n - 1);
      color = interpolateColor(startColor, endColor, t);
    }

    return { char: ch, color };
  });
}

export function generateBBCode(opts: GenerateBBCodeOptions): string {
  const { size, bold, italic } = opts;
  const tokens = generatePreviewTokens(opts);
  if (tokens.length === 0) return '';

  const colored = tokens
    .map(({ char, color }) => (color ? `[color=${color}]${char}[/color]` : char))
    .join('');

  let result = colored;
  if (italic) result = `[i]${result}[/i]`;
  if (bold) result = `[b]${result}[/b]`;
  if (ALLOWED_SIZES.has(size)) result = `[size=${size}]${result}[/size]`;

  return result;
}

// Converts the BBCode this module generates into an HTML preview.
// Escapes all HTML entities first and strictly allowlists hex colors and
// supported font-size values so untrusted text can never inject markup.
export function generatePreviewHTML(bbcode: string): string {
  return escapeHtml(bbcode)
    .replace(/\[color=(#[0-9a-fA-F]{6})\]/g, '<span style="color:$1">')
    .replace(/\[\/color\]/g, '</span>')
    .replace(/\[size=(50|85|100|150)\]/g, '<span style="font-size:$1%">')
    .replace(/\[\/size\]/g, '</span>')
    .replace(/\[b\]/g, '<strong>')
    .replace(/\[\/b\]/g, '</strong>')
    .replace(/\[i\]/g, '<em>')
    .replace(/\[\/i\]/g, '</em>');
}
