import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { radii, spacing, typography } from '../theme/tokens';
import { createThemedStyles, useTheme } from '../theme/ThemeProvider';

interface HeroHeaderProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  children?: ReactNode;
}

/** Dark gradient header shared by the main tabs — gives every tab the same identity. */
export function HeroHeader({ eyebrow, title, subtitle, children }: HeroHeaderProps) {
  const { colors } = useTheme();
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  return (
    <LinearGradient
      colors={[colors.heroStart, colors.heroEnd]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.hero, { paddingTop: insets.top + spacing.md }]}
    >
      {/* Decorative "pitch" circle — purely visual, hidden from screen readers. */}
      <View style={styles.circle} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" />
      <View style={styles.text}>
        {eyebrow ? <Text style={styles.eyebrow}>{eyebrow}</Text> : null}
        <Text style={styles.title} accessibilityRole="header">
          {title}
        </Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
      {children}
    </LinearGradient>
  );
}

const useStyles = createThemedStyles((colors) => ({
  hero: {
    paddingBottom: spacing.md,
    borderBottomLeftRadius: radii.xl,
    borderBottomRightRadius: radii.xl,
    overflow: 'hidden',
    gap: spacing.sm,
  },
  circle: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 110,
    borderWidth: 2,
    borderColor: colors.glassBorder,
    right: -60,
    top: -40,
  },
  text: { paddingHorizontal: spacing.md, gap: 2 },
  eyebrow: { ...typography.caption, color: colors.textOnDarkMuted },
  title: { ...typography.display, color: colors.textOnPrimary },
  subtitle: { ...typography.caption, color: colors.textOnDarkMuted },
}));
