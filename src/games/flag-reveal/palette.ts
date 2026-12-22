// The only pixels sampled are inside open tiles. Flag artwork is displayed
// with object-fit: cover, so use the same centred crop as the rendered image.
const colours = {
  black: ['black', 'negro'],
  white: ['white', 'blanco'],
  grey: ['grey', 'gris'],
  red: ['red', 'rojo'],
  orange: ['orange', 'naranja'],
  yellow: ['yellow', 'amarillo'],
  green: ['green', 'verde'],
  cyan: ['turquoise', 'turquesa'],
  blue: ['blue', 'azul'],
  purple: ['purple', 'morado'],
  pink: ['pink', 'rosa'],
};
type Colour = keyof typeof colours;
function classify(r: number, g: number, b: number): Colour {
  const max = Math.max(r, g, b);
  const delta = max - Math.min(r, g, b);
  if (max < 42) return 'black';
  if (delta < 24) return max > 210 ? 'white' : max < 80 ? 'black' : 'grey';
  const h =
    ((max === r ? (g - b) / delta : max === g ? 2 + (b - r) / delta : 4 + (r - g) / delta) * 60 +
      360) %
    360;
  if (h < 15 || h >= 344) return 'red';
  if (h < 40) return 'orange';
  if (h < 73) return 'yellow';
  if (h < 167) return 'green';
  if (h < 193) return 'cyan';
  if (h < 258) return 'blue';
  if (h < 311) return 'purple';
  return 'pink';
}
export function mainColours(pixels: Uint8ClampedArray, lang: 'en' | 'es') {
  const counts = new Map<Colour, number>();
  for (let i = 0; i < pixels.length; i += 4) {
    if (pixels[i + 3]! < 128) continue;
    const c = classify(pixels[i]!, pixels[i + 1]!, pixels[i + 2]!);
    counts.set(c, (counts.get(c) ?? 0) + 1);
  }
  return [...counts]
    .filter(([, n]) => n >= (pixels.length / 4) * 0.05)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([key]) => colours[key][lang === 'es' ? 1 : 0]);
}

const positions = {
  en: ['top left', 'top centre', 'top right', 'bottom left', 'bottom centre', 'bottom right'],
  es: [
    'arriba a la izquierda',
    'arriba en el centro',
    'arriba a la derecha',
    'abajo a la izquierda',
    'abajo en el centro',
    'abajo a la derecha',
  ],
};
export function describeTiles(img: HTMLImageElement, open: ReadonlySet<number>, lang: 'en' | 'es') {
  if (
    !open.size ||
    !img.naturalWidth ||
    !img.naturalHeight ||
    !img.clientWidth ||
    !img.clientHeight
  )
    return [];
  const canvas = document.createElement('canvas');
  // Some bundled SVGs have only a viewBox. Give the rasterizer a concrete
  // destination size before sampling, rather than a source crop in SVG units.
  canvas.width = 180;
  canvas.height = Math.round((canvas.width * img.clientHeight) / img.clientWidth);
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) return [];
  const scale = Math.max(canvas.width / img.naturalWidth, canvas.height / img.naturalHeight);
  const w = img.naturalWidth * scale,
    h = img.naturalHeight * scale;
  context.drawImage(img, (canvas.width - w) / 2, (canvas.height - h) / 2, w, h);
  const width = canvas.width / 3,
    height = Math.floor(canvas.height / 2);
  return Array.from(open, (tile) => {
    const label = positions[lang][tile]!;
    const x = (tile % 3) * width,
      y = Math.floor(tile / 3) * height;
    // Leave two pixels inside each open tile to avoid touching its neighbours.
    const names = mainColours(context.getImageData(x + 2, y + 2, width - 4, height - 4).data, lang);
    return [label, ...names].join(' · ');
  });
}
