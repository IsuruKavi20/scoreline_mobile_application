import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { StyleSheet, useColorScheme, type ImageStyle, type TextStyle, type ViewStyle } from 'react-native';

import { darkColors, lightColors, type Palette } from './palettes';

import type { ThemeMode } from '../features/settings/settingsSlice';

export type { ThemeMode };

interface ThemeValue {
  colors: Palette;
  isDark: boolean;
}

const ThemeContext = createContext<ThemeValue>({ colors: lightColors, isDark: false });

/** Resolves the user's choice ("system" follows the OS setting) into a palette. */
export function ThemeProvider({ mode, children }: { mode: ThemeMode; children: ReactNode }) {
  const system = useColorScheme();
  const isDark = mode === 'dark' || (mode === 'system' && system === 'dark');
  const value = useMemo(() => ({ colors: isDark ? darkColors : lightColors, isDark }), [isDark]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeValue {
  return useContext(ThemeContext);
}

/**
 * Builds a `useStyles()` hook from a factory of the palette. Styles are
 * created once per palette (cached), so switching theme costs one rebuild.
 */
type NamedStyles = Record<string, ViewStyle | TextStyle | ImageStyle>;

export function createThemedStyles<T extends NamedStyles>(factory: (colors: Palette) => T): () => T {
  const cache = new WeakMap<Palette, T>();
  return function useStyles(): T {
    const { colors } = useTheme();
    const cached = cache.get(colors);
    if (cached) return cached;
    const created = StyleSheet.create(factory(colors));
    cache.set(colors, created);
    return created;
  };
}
