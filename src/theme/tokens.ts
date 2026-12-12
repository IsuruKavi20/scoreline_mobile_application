/**
 * Design tokens — the single source of truth for colour, spacing,
 * typography, radii and sizing. No hex values should appear outside this file.
 */
export const colors = {
  bg: '#F5F6FA',
  surface: '#FFFFFF',
  surfaceAlt: '#EEF0F7',
  ink: '#0B1220',
  text: '#1C2333',
  textMuted: '#667085',
  textOnPrimary: '#FFFFFF',
  primary: '#3730A3',
  primarySoft: '#E0E7FF',
  accent: '#E11D48',
  accentSoft: '#FFE4E6',
  accentBright: '#A5F3FC',
  success: '#047857',
  successSoft: '#D1FAE5',
  danger: '#B42318',
  dangerSoft: '#FEE4E2',
  warning: '#B54708',
  border: '#E4E7EC',
  skeleton: '#E6E8F0',
  overlay: 'rgba(11, 18, 32, 0.55)',
  heroFallback: '#1E1B4B',
  heroStart: '#312E81',
  heroEnd: '#0B1220',
  glass: 'rgba(255, 255, 255, 0.10)',
  glassBorder: 'rgba(255, 255, 255, 0.18)',
  textOnDarkMuted: 'rgba(255, 255, 255, 0.72)',
  transparent: 'transparent',
} as const;

export const spacing = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const radii = {
  sm: 8,
  md: 12,
  lg: 20,
  xl: 28,
  pill: 999,
} as const;

type Weight = '400' | '500' | '600' | '700' | '800';
interface TypeRole {
  fontSize: number;
  lineHeight: number;
  fontWeight: Weight;
  letterSpacing?: number;
}

export const typography: Record<
  'display' | 'title' | 'subtitle' | 'body' | 'bodyStrong' | 'caption' | 'button' | 'overline',
  TypeRole
> = {
  display: { fontSize: 30, lineHeight: 36, fontWeight: '800', letterSpacing: -0.5 },
  title: { fontSize: 22, lineHeight: 28, fontWeight: '700', letterSpacing: -0.2 },
  subtitle: { fontSize: 17, lineHeight: 24, fontWeight: '600' },
  body: { fontSize: 15, lineHeight: 22, fontWeight: '400' },
  bodyStrong: { fontSize: 15, lineHeight: 22, fontWeight: '600' },
  caption: { fontSize: 13, lineHeight: 18, fontWeight: '500' },
  button: { fontSize: 16, lineHeight: 20, fontWeight: '600' },
  overline: { fontSize: 11, lineHeight: 14, fontWeight: '700', letterSpacing: 1.2 },
};

export const sizes = {
  /** Minimum touch target (48dp Android / ≥44pt iOS). */
  touch: 48,
  icon: 20,
  iconLg: 24,
  badge: 56,
  avatar: 88,
  maxContentWidth: 720,
  wideBreakpoint: 600,
} as const;

export const shadow = {
  card: {
    shadowColor: colors.ink,
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
} as const;

export const theme = { colors, spacing, radii, typography, sizes, shadow };
export type Theme = typeof theme;
