import { render, PeleError } from 'pele';

// Measure and rasterize in the same browser so line breaks use the actual font.
export async function renderDiagram({ source, maxWidth, theme }) {
  const { fontFamily, fontFamilyMono, palette, cornerRadius } = theme;
  let result;
  try {
    result = render(source, {
      fontFamily, fontFamilyMono, maxWidth, responsive: false, padding: 28,
      images: false, links: false,
    });
  } catch (error) {
    if (error instanceof PeleError) throw new Error(`${error.code}: ${error.message}`);
    throw error;
  }
  const document = new DOMParser().parseFromString(result.svg, 'image/svg+xml');
  const root = document.documentElement;
  if (root.localName !== 'svg') throw new Error('Invalid SVG returned by Pele');
  for (const [name, value] of Object.entries(palette)) {
    root.style.setProperty(`--pele-${name}`, value);
  }
  root.style.setProperty('--pele-radius', `${cornerRadius}px`);

  // A transparent SVG would lose contrast when embedded on a different page color.
  const background = document.createElementNS(root.namespaceURI, 'rect');
  background.setAttribute('width', '100%');
  background.setAttribute('height', '100%');
  background.setAttribute('fill', palette.bg);
  root.prepend(background);
  const width = Math.min(maxWidth, Math.ceil(result.width));
  const height = Math.ceil(width * result.height / result.width);
  if (result.width > maxWidth) {
    root.setAttribute('width', width);
    root.setAttribute('height', width * result.height / result.width);
  }
  const svg = new XMLSerializer().serializeToString(root);
  const image = new Image();
  image.src = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  await image.decode();
  const canvas = window.document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
  const pngBase64 = canvas.toDataURL('image/png').split(',')[1];
  if (!pngBase64) throw new Error('PNG export failed. Split the diagram into smaller views.');
  return { svg, pngBase64 };
}
