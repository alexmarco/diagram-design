import { render, PeleError } from 'pele';

const fonts = {
  1: 'Comic Sans MS, cursive',
  2: 'Arial, sans-serif',
  3: 'Cascadia Mono, Consolas, monospace',
  5: 'Comic Sans MS, cursive',
  6: 'Nunito, Segoe UI, sans-serif',
};

// Measure and rasterize in the same browser so line breaks use the actual font.
export async function renderDiagram({ source, maxWidth, colors, diagrams }) {
  const fontFamily = fonts[diagrams.fontFamily] ?? 'sans-serif';
  let result;
  try {
    result = render(source, {
      fontFamily, fontFamilyMono: fonts[3], maxWidth, responsive: false, padding: 28,
      images: false, links: false,
    });
  } catch (error) {
    if (error instanceof PeleError) throw new Error(`${error.code}: ${error.message}`);
    throw error;
  }
  const document = new DOMParser().parseFromString(result.svg, 'image/svg+xml');
  const root = document.documentElement;
  if (root.localName !== 'svg') throw new Error('Invalid SVG returned by Pele');
  const palette = {
    bg: diagrams.viewBackgroundColor, fg: colors.foreground, muted: colors.muted,
    line: colors.foreground, surface: colors.surface, 'surface-alt': colors['blue-100'],
    border: colors.border, accent: colors.accent, critical: colors.danger, error: colors.danger,
  };
  const series = [colors.accent, colors.warning, colors.success, colors.danger,
    colors['violet-700'], colors.muted, colors['orange-700'], colors['teal-700']];
  series.forEach((value, i) => { palette[`series-${i + 1}`] = value; });
  for (const [name, value] of Object.entries(palette)) {
    if (!/^#[a-f0-9]{6}$/i.test(value)) throw new Error(`Expected a six-digit hex color for --pele-${name}`);
    root.style.setProperty(`--pele-${name}`, value);
  }
  if (!Number.isFinite(diagrams.cornerRadius) || diagrams.cornerRadius < 0) throw new Error('Invalid corner radius');
  root.style.setProperty('--pele-radius', `${diagrams.cornerRadius}px`);

  // A transparent SVG would lose contrast when embedded on a different page color.
  const background = document.createElementNS(root.namespaceURI, 'rect');
  background.setAttribute('width', '100%');
  background.setAttribute('height', '100%');
  background.setAttribute('fill', palette.bg);
  root.prepend(background);
  const svg = new XMLSerializer().serializeToString(root);
  const image = new Image();
  image.src = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  await image.decode();
  const canvas = window.document.createElement('canvas');
  canvas.width = Math.min(maxWidth, Math.ceil(result.width));
  canvas.height = Math.ceil(canvas.width * result.height / result.width);
  canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
  const png = canvas.toDataURL('image/png').split(',')[1];
  if (!png) throw new Error('PNG export failed. Split the diagram into smaller views.');
  return { svg, png };
}
