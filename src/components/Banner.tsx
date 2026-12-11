import { Feather } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { colors, radii, spacing, typography } from '../theme/tokens';

type Tone = 'info' | 'success' | 'danger';

const TONES: Record<Tone, { bg: string; fg: string; icon: 'info' | 'check-circle' | 'alert-triangle' }> = {
  info: { bg: colors.primarySoft, fg: colors.primary, icon: 'info' },
  success: { bg: colors.successSoft, fg: colors.success, icon: 'check-circle' },
  danger: { bg: colors.dangerSoft, fg: colors.danger, icon: 'alert-triangle' },
};

export function Banner({ tone, message }: { tone: Tone; message: string }) {
  const t = TONES[tone];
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

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'flex-start',
    padding: spacing.md,
    borderRadius: radii.md,
  },
  text: { ...typography.caption, fontSize: 14, flex: 1 },
});
