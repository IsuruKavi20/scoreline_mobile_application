import { Pressable, ScrollView, Text } from 'react-native';

import { haptics } from '../../../lib/haptics';
import { radii, sizes, spacing, typography } from '../../../theme/tokens';
import type { League } from '../leagues';
import { createThemedStyles } from '../../../theme/ThemeProvider';

interface LeagueChipsProps {
  /** Light chips for use on the dark hero header. */
  onDark?: boolean;
  leagues: readonly League[];
  selected: string;
  onSelect: (league: string) => void;
}

export function LeagueChips({ leagues, selected, onSelect, onDark = false }: LeagueChipsProps) {
  const styles = useStyles();
  return (
    <ScrollView
      horizontal
      style={styles.scroller}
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
            style={({ pressed }) => [
              styles.chip,
              onDark && styles.chipDark,
              active && (onDark ? styles.chipActiveDark : styles.chipActive),
              pressed && styles.pressed,
            ]}
          >
            <Text
              style={[
                styles.label,
                onDark && styles.labelDark,
                active && (onDark ? styles.labelActiveDark : styles.labelActive),
              ]}
            >{league.label}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const useStyles = createThemedStyles((colors) => ({
  scroller: { flexGrow: 0, flexShrink: 0 },
  row: { alignItems: 'center', gap: spacing.xs, paddingHorizontal: spacing.md, paddingVertical: spacing.xs },
  chip: {
    height: sizes.touch - 4,
    minWidth: sizes.touch,
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  chipActive: { backgroundColor: colors.inverse, borderColor: colors.inverse },
  chipDark: { backgroundColor: colors.glass, borderColor: colors.glassBorder },
  chipActiveDark: { backgroundColor: colors.surface, borderColor: colors.surface },
  pressed: { opacity: 0.7 },
  label: { ...typography.caption, fontSize: 14, color: colors.text },
  labelActive: { color: colors.onInverse },
  labelDark: { color: colors.textOnPrimary },
  labelActiveDark: { color: colors.ink, fontWeight: '700' },
}));
