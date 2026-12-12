import { Feather } from '@expo/vector-icons';
import { Text, View } from 'react-native';

import { radii, spacing, typography } from '../theme/tokens';
import type { Palette } from '../theme/palettes';
import { createThemedStyles, useTheme } from '../theme/ThemeProvider';

type Tone = 'info' | 'success' | 'danger';

const tones = (colors: Palette): Record<Tone, { bg: string; fg: string; icon: 'info' | 'check-circle' | 'alert-triangle' }> => ({
  info: { bg: colors.primarySoft, fg: colors.primary, icon: 'info' },
  success: { bg: colors.successSoft, fg: colors.success, icon: 'check-circle' },
  danger: { bg: colors.dangerSoft, fg: colors.danger, icon: 'alert-triangle' },
});

export function Banner({ tone, message }: { tone: Tone; message: string }) {
  const styles = useStyles();
  const { colors } = useTheme();
  const t = tones(colors)[tone];
  return (
    <View
      style={[styles.banner, { backgroundColor: t.bg }]}
      accessibilityRole={tone === 'danger' ? 'alert' : 'text'}
      accessibilityLiveRegion="polite"
    >
      <Feather name={t.icon} size={18} color={t.fg} />
      <Text style={[styles.text, { color: t.fg }]}>{message}</Text>
    </View>
  );
}

const useStyles = createThemedStyles(() => ({
  banner: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'flex-start',
    padding: spacing.md,
    borderRadius: radii.md,
  },
  text: { ...typography.caption, fontSize: 14, flex: 1 },
}));
