import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';

import { haptics } from '../../../lib/haptics';
import { colors, radii, sizes, spacing, typography } from '../../../theme/tokens';
import type { League } from '../leagues';

interface LeagueChipsProps {
  leagues: readonly League[];
  selected: string;
  onSelect: (league: string) => void;
}

export function LeagueChips({ leagues, selected, onSelect }: LeagueChipsProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
      accessibilityRole="tablist"
    >
      {leagues.map((league) => {
        const active = league.name === selected;
        return (
          <Pressable
            key={league.name}
            onPress={() => {
              if (active) return;
              haptics.selection();
              onSelect(league.name);
            }}
            accessibilityRole="tab"
            accessibilityLabel={league.label}
            accessibilityState={{ selected: active }}
            style={({ pressed }) => [styles.chip, active && styles.chipActive, pressed && styles.pressed]}
          >
            <Text style={[styles.label, active && styles.labelActive]}>{league.label}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { gap: spacing.xs, paddingHorizontal: spacing.md, paddingVertical: spacing.xs },
  chip: {
    minHeight: sizes.touch - 4,
    minWidth: sizes.touch,
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  chipActive: { backgroundColor: colors.ink, borderColor: colors.ink },
  pressed: { opacity: 0.7 },
  label: { ...typography.caption, fontSize: 14, color: colors.text },
  labelActive: { color: colors.textOnPrimary },
});
