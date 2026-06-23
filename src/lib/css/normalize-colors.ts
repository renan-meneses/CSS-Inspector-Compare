const HEX_SHORTHAND = /^#([0-9a-f])([0-9a-f])([0-9a-f])$/i;
const HEX_FULL = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i;
const HEX_ALPHA = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i;
const RGB = /^rgb\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*\)$/i;
const RGBA = /^rgba\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*,\s*([\d.]+)\s*\)$/i;
const HSL = /^hsl\(\s*(\d+)\s*,\s*(\d+)%\s*,\s*(\d+)%\s*\)$/i;
const HSLA = /^hsla\(\s*(\d+)\s*,\s*(\d+)%\s*,\s*(\d+)%\s*,\s*([\d.]+)\s*\)$/i;

const NAMED_COLORS: Record<string, [number, number, number]> = {
  black: [0, 0, 0],
  white: [255, 255, 255],
  red: [255, 0, 0],
  green: [0, 128, 0],
  blue: [0, 0, 255],
  yellow: [255, 255, 0],
  transparent: [0, 0, 0],
  gray: [128, 128, 128],
  grey: [128, 128, 128],
  silver: [192, 192, 192],
  maroon: [128, 0, 0],
  purple: [128, 0, 128],
  fuchsia: [255, 0, 255],
  lime: [0, 255, 0],
  olive: [128, 128, 0],
  navy: [0, 0, 128],
  teal: [0, 128, 128],
  aqua: [0, 255, 255],
  orange: [255, 165, 0],
  pink: [255, 192, 203],
  coral: [255, 127, 80],
  tomato: [255, 99, 71],
  salmon: [250, 128, 114],
  chocolate: [210, 105, 30],
  brown: [165, 42, 42],
  crimson: [220, 20, 60],
  indianred: [205, 92, 92],
  darkred: [139, 0, 0],
  firebrick: [178, 34, 34],
  deeppink: [255, 20, 147],
  hotpink: [255, 105, 180],
  lightpink: [255, 182, 193],
  palevioletred: [219, 112, 147],
  mediumvioletred: [199, 21, 133],
  violet: [238, 130, 238],
  plum: [221, 160, 221],
  orchid: [218, 112, 214],
  thistle: [216, 191, 216],
  lavender: [230, 230, 250],
  magenta: [255, 0, 255],
  darkmagenta: [139, 0, 139],
  indigo: [75, 0, 130],
  darkslateblue: [72, 61, 139],
  slateblue: [106, 90, 205],
  mediumslateblue: [123, 104, 238],
  mediumpurple: [147, 112, 219],
  rebeccapurple: [102, 51, 153],
  blueviolet: [138, 43, 226],
  darkviolet: [148, 0, 211],
  darkorchid: [153, 50, 204],
  mediumorchid: [186, 85, 211],
  darkblue: [0, 0, 139],
  mediumblue: [0, 0, 205],
  royalblue: [65, 105, 225],
  dodgerblue: [30, 144, 255],
  cornflowerblue: [100, 149, 237],
  deepskyblue: [0, 191, 255],
  lightskyblue: [135, 206, 250],
  skyblue: [135, 206, 235],
  lightblue: [173, 216, 230],
  powderblue: [176, 224, 230],
  paleturquoise: [175, 238, 238],
  mediumturquoise: [72, 209, 204],
  turquoise: [64, 224, 208],
  darkturquoise: [0, 206, 209],
  lightseagreen: [32, 178, 170],
  mediumspringgreen: [0, 250, 154],
  springgreen: [0, 255, 127],
  seagreen: [46, 139, 87],
  mediumseagreen: [60, 179, 113],
  darkseagreen: [143, 188, 143],
  lightgreen: [144, 238, 144],
  palegreen: [152, 251, 152],
  lawngreen: [124, 252, 0],
  chartreuse: [127, 255, 0],
  greenyellow: [173, 255, 47],
  yellowgreen: [154, 205, 50],
  darkolivegreen: [85, 107, 47],
  olivedrab: [107, 142, 35],
  darkgreen: [0, 100, 0],
  forestgreen: [34, 139, 34],
  darkkhaki: [189, 183, 107],
  khaki: [240, 230, 140],
  palegoldenrod: [238, 232, 170],
  lightyellow: [255, 255, 224],
  lightgoldenrodyellow: [250, 250, 210],
  lemonchiffon: [255, 250, 205],
  wheat: [245, 222, 179],
  burlywood: [222, 184, 135],
  tan: [210, 180, 140],
  rosybrown: [188, 143, 143],
  sandybrown: [244, 164, 96],
  goldenrod: [218, 165, 32],
  darkgoldenrod: [184, 134, 11],
  peru: [205, 133, 63],
  darkorange: [255, 140, 0],
  navajowhite: [255, 222, 173],
  peachpuff: [255, 218, 185],
  bisque: [255, 228, 196],
  blanchedalmond: [255, 235, 205],
  papayawhip: [255, 239, 213],
  moccasin: [255, 228, 181],
  cornsilk: [255, 248, 220],
  oldlace: [253, 245, 230],
  floralwhite: [255, 250, 240],
  seashell: [255, 245, 238],
  ivory: [255, 255, 240],
  honeydew: [240, 255, 240],
  mintcream: [245, 255, 250],
  azure: [240, 255, 255],
  aliceblue: [240, 248, 255],
  ghostwhite: [248, 248, 255],
  whitesmoke: [245, 245, 245],
  snow: [255, 250, 250],
  mistyrose: [255, 228, 225],
  antiquewhite: [250, 235, 215],
  linen: [250, 240, 230],
  beige: [245, 245, 220],
  gainsboro: [220, 220, 220],
  lightgray: [211, 211, 211],
  lightgrey: [211, 211, 211],
  darkgray: [169, 169, 169],
  darkgrey: [169, 169, 169],
  dimgray: [105, 105, 105],
  dimgrey: [105, 105, 105],
  slategray: [112, 128, 144],
  slategrey: [112, 128, 144],
  lightslategray: [119, 136, 153],
  lightslategrey: [119, 136, 153],
  darkslategray: [47, 79, 79],
  darkslategrey: [47, 79, 79],
};

function hexToRgb(hex: string): [number, number, number, number] | null {
  let match = hex.match(HEX_SHORTHAND);
  if (match) {
    return [
      parseInt(match[1] + match[1], 16),
      parseInt(match[2] + match[2], 16),
      parseInt(match[3] + match[3], 16),
      1,
    ];
  }
  match = hex.match(HEX_FULL);
  if (match) {
    return [
      parseInt(match[1], 16),
      parseInt(match[2], 16),
      parseInt(match[3], 16),
      1,
    ];
  }
  match = hex.match(HEX_ALPHA);
  if (match) {
    return [
      parseInt(match[1], 16),
      parseInt(match[2], 16),
      parseInt(match[3], 16),
      parseInt(match[4], 16) / 255,
    ];
  }
  return null;
}

function namedToRgb(name: string): [number, number, number, number] | null {
  const rgb = NAMED_COLORS[name.toLowerCase()];
  if (rgb) {
    return [...rgb, name.toLowerCase() === 'transparent' ? 0 : 1];
  }
  return null;
}

export function parseColor(value: string): { r: number; g: number; b: number; a: number } | null {
  const trimmed = value.trim();

  const hexMatch = hexToRgb(trimmed);
  if (hexMatch) {
    return { r: hexMatch[0], g: hexMatch[1], b: hexMatch[2], a: hexMatch[3] };
  }

  const rgbMatch = trimmed.match(RGB);
  if (rgbMatch) {
    return {
      r: parseInt(rgbMatch[1], 10),
      g: parseInt(rgbMatch[2], 10),
      b: parseInt(rgbMatch[3], 10),
      a: 1,
    };
  }

  const rgbaMatch = trimmed.match(RGBA);
  if (rgbaMatch) {
    return {
      r: parseInt(rgbaMatch[1], 10),
      g: parseInt(rgbaMatch[2], 10),
      b: parseInt(rgbaMatch[3], 10),
      a: parseFloat(rgbaMatch[4]),
    };
  }

  const hslMatch = trimmed.match(HSL);
  if (hslMatch) {
    return hslToRgb(
      parseInt(hslMatch[1], 10),
      parseInt(hslMatch[2], 10),
      parseInt(hslMatch[3], 10),
    );
  }

  const hslaMatch = trimmed.match(HSLA);
  if (hslaMatch) {
    const rgb = hslToRgb(
      parseInt(hslaMatch[1], 10),
      parseInt(hslaMatch[2], 10),
      parseInt(hslaMatch[3], 10),
    );
    if (rgb) {
      return { ...rgb, a: parseFloat(hslaMatch[4]) };
    }
  }

  const namedMatch = namedToRgb(trimmed);
  if (namedMatch) {
    return { r: namedMatch[0], g: namedMatch[1], b: namedMatch[2], a: namedMatch[3] };
  }

  return null;
}

function hslToRgb(h: number, s: number, l: number): { r: number; g: number; b: number; a: number } {
  h /= 360;
  s /= 100;
  l /= 100;
  let r: number, g: number, b: number;
  if (s === 0) {
    r = g = b = l;
  } else {
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1 / 3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1 / 3);
  }
  return {
    r: Math.round(r * 255),
    g: Math.round(g * 255),
    b: Math.round(b * 255),
    a: 1,
  };
}

export function normalizeColor(value: string): string {
  const color = parseColor(value);
  if (!color) return value.trim().toLowerCase();
  if (color.a === 1) {
    return `rgb(${color.r}, ${color.g}, ${color.b})`;
  }
  return `rgba(${color.r}, ${color.g}, ${color.b}, ${color.a})`;
}

export function colorsAreEquivalent(a: string, b: string): boolean {
  const parsedA = parseColor(a);
  const parsedB = parseColor(b);
  if (!parsedA || !parsedB) return false;
  return (
    parsedA.r === parsedB.r &&
    parsedA.g === parsedB.g &&
    parsedA.b === parsedB.b &&
    Math.abs(parsedA.a - parsedB.a) < 0.01
  );
}
