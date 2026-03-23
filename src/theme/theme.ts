// VISIONA Design System — "The Curated Sanctuary"
// Based on stitch_minimalist_architect_prd/canvas_hearth/DESIGN.md
// Palette: Terracotta + Oat + Cream · Typography: Newsreader (serif) + Jakarta Sans
// Rules: No 1px borders · Tonal layering · XL rounded corners · Ambient shadows only

export const colors = {
  // Primary — Terracotta
  primary: '#95442e',
  primaryLight: '#b45b44',
  primaryDark: '#7a3623',
  primaryContainer: '#fec4b6',
  primaryFixed: '#ffdbd2',
  primaryGlow: 'rgba(149, 68, 46, 0.12)',

  // Backgrounds — Cream/Oat
  background: '#fcf9f3',
  backgroundDark: '#1c1c18',

  // Surface hierarchy (tonal layering — no borders needed)
  surfaceLowest: '#ffffff',
  surfaceLow: '#f6f3ed',
  surface: '#f0eee8',
  surfaceHigh: '#eae8e2',
  surfaceHighest: '#e5e2dc',

  // Cards
  cardLight: '#ffffff',
  cardDark: '#1a1a2e',

  // Text
  textPrimary: '#1c1c18',
  textSecondary: '#55433e',
  textMuted: '#8a7e79',
  textLight: '#ffffff',
  onPrimary: '#ffffff',

  // Semantic
  success: '#2e7d5b',
  warning: '#c4841d',
  error: '#b3261e',
  info: '#1b6ab0',

  // Borders — ghost borders only (15% opacity outline-variant)
  border: '#f0eee8',
  borderAccent: 'rgba(219, 193, 187, 0.15)',
  borderDark: '#374151',
  outlineVariant: '#dbc1bb',

  // Glass & Overlay
  overlay: 'rgba(28, 28, 24, 0.5)',
  glass: 'rgba(252, 249, 243, 0.88)',
  glassDark: 'rgba(26, 26, 46, 0.88)',

  // Aliases for backward compat
  backgroundLight: '#fcf9f3',
  surfaceLight: '#f6f3ed',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  '2xl': 32,
  '3xl': 40,
  '4xl': 48,
  '5xl': 56,
  '6xl': 72,
};

export const borderRadius = {
  sm: 8,
  md: 12,
  base: 16,
  lg: 24,
  xl: 32,
  '2xl': 48,
  full: 9999,
};

export const shadows = {
  // Ambient shadow — blur ≥40px, opacity 6%, tinted not black
  soft: {
    shadowColor: '#55433e',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 40,
    elevation: 3,
  },
  // Float — for FABs / modals
  float: {
    shadowColor: '#55433e',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 48,
    elevation: 6,
  },
  // Glow — primary-tinted for CTAs
  glow: {
    shadowColor: '#95442e',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 4,
  },
  // None — rely on tonal layering
  none: {
    shadowColor: 'transparent',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
  },
};

export const typography = {
  // Editorial serif (Newsreader / Fraunces) — headlines & storytelling
  displayLg: { fontSize: 36, fontWeight: '700' as const, letterSpacing: -0.7, fontFamily: 'System' },
  displayMd: { fontSize: 30, fontWeight: '600' as const, letterSpacing: -0.5, fontFamily: 'System' },
  // Functional headings (Plus Jakarta Sans / DM Sans)
  h1: { fontSize: 28, fontWeight: '700' as const, letterSpacing: -0.5 },
  h2: { fontSize: 22, fontWeight: '600' as const, letterSpacing: -0.3 },
  h3: { fontSize: 18, fontWeight: '600' as const },
  // Body
  body: { fontSize: 15, fontWeight: '400' as const, lineHeight: 22 },
  bodyBold: { fontSize: 15, fontWeight: '600' as const },
  // Labels
  caption: { fontSize: 13, fontWeight: '400' as const },
  captionBold: { fontSize: 13, fontWeight: '600' as const },
  small: { fontSize: 11, fontWeight: '500' as const },
  tiny: { fontSize: 10, fontWeight: '700' as const, letterSpacing: 1.2, textTransform: 'uppercase' as const },
  // Overline — editorial label
  overline: { fontSize: 11, fontWeight: '700' as const, letterSpacing: 1.5, textTransform: 'uppercase' as const },
};
