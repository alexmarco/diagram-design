import { resolveDesign } from './resolve_design.js';

const FONT_STACKS = {
  1: 'Comic Sans MS, cursive',
  2: 'Arial, sans-serif',
  3: 'Cascadia Mono, Consolas, monospace',
  5: 'Comic Sans MS, cursive',
  6: 'Nunito, Segoe UI, sans-serif',
};

// Categorical colors have independent meanings from the semantic design tokens.
const SERIES_COLORS = ['#4272ad', '#ad611c', '#38834c', '#b64a4f', '#7959a2', '#1d8289', '#866343', '#a44d82'];

export function resolvePeleTheme({ explicitPath, projectDir } = {}) {
  const { colors, diagrams } = resolveDesign({ explicitPath, projectDir, defaultProfile: 'technical-minimal' });
  const palette = {
    bg: diagrams.viewBackgroundColor, fg: colors.foreground, muted: colors.muted,
    line: colors.foreground, surface: colors.surface, 'surface-alt': colors['blue-100'],
    border: colors.border, accent: colors.accent, critical: colors.danger, error: colors.danger,
  };
  SERIES_COLORS.forEach((value, i) => { palette[`series-${i + 1}`] = value; });
  for (const [name, value] of Object.entries(palette)) {
    if (!/^#[a-f0-9]{6}$/i.test(value)) throw new Error(`Expected a six-digit hex color for --pele-${name}`);
  }
  const { cornerRadius } = diagrams;
  if (!Number.isFinite(cornerRadius) || cornerRadius < 0) throw new Error('Invalid corner radius');
  return {
    fontFamily: FONT_STACKS[diagrams.fontFamily] ?? 'sans-serif',
    fontFamilyMono: FONT_STACKS[3],
    palette,
    cornerRadius,
  };
}
