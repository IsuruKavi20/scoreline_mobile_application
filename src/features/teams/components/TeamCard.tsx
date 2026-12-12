import { Feather } from '@expo/vector-icons';
import { memo } from 'react';
import { Pressable, Text, View } from 'react-native';

import { TeamBadge } from '../../../components/TeamBadge';
import { radii, shadow, sizes, spacing, typography } from '../../../theme/tokens';
import { FavouriteButton } from '../../favourites/FavouriteButton';
import type { Team } from '../types';
import { createThemedStyles, useTheme } from '../../../theme/ThemeProvider';

interface TeamCardProps {
  team: Pick<Team, 'id' | 'name' | 'league' | 'badge'> & Partial<Team>;
  onPress: (teamId: string) => void;
  /** Small marker shown when the user has a personal note on this team. */
  hasNote?: boolean;
}

function TeamCardBase({ team, onPress, hasNote = false }: TeamCardProps) {
  const { colors } = useTheme();
  const styles = useStyles();
  const meta = [team.stadium, team.formedYear ? `Est. ${team.formedYear}` : undefined]
    .filter(Boolean)
    .join('  ·  ');

  return (
    <View style={styles.card}>
      <View style={[styles.accent, { backgroundColor: team.colour ?? colors.primary }]} />
      <Pressable
        onPress={() => onPress(team.id)}
        accessibilityRole="button"
        accessibilityLabel={`${team.name}, ${team.league}`}
        accessibilityHint="Opens team details"
        android_ripple={{ color: colors.surfaceAlt }}
        style={({ pressed }) => [styles.body, pressed && styles.pressed]}
      >
        <TeamBadge uri={team.badge} />
        <View style={styles.text}>
          <Text style={styles.overline} numberOfLines={1}>
            {(team.country ?? team.league).toUpperCase()}
          </Text>
          <Text style={styles.name} numberOfLines={1}>
            {team.name}
          </Text>
          {meta ? (
            <View style={styles.metaRow}>
              <Feather name="map-pin" size={12} color={colors.textMuted} />
              <Text style={styles.meta} numberOfLines={1}>
                {meta}
              </Text>
            </View>
          ) : (
            <Text style={styles.meta} numberOfLines={1}>
              {team.league}
            </Text>
          )}
          {hasNote ? (
            <View style={styles.noteTag}>
              <Feather name="edit-3" size={11} color={colors.primary} />
              <Text style={styles.noteTagText}>Your note</Text>
            </View>
          ) : null}
        </View>
      </Pressable>
      <View style={styles.action}>
        <FavouriteButton team={team} />
      </View>
    </View>
  );
}

export const TeamCard = memo(TeamCardBase);

const useStyles = createThemedStyles((colors) => ({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    overflow: 'hidden',
    ...shadow.card, shadowColor: colors.shadow,
  },
  accent: { width: 4, alignSelf: 'stretch' },
  body: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
    paddingLeft: spacing.md,
    minHeight: sizes.touch + spacing.xl,
  },
  pressed: { opacity: 0.75 },
  text: { flex: 1, gap: 2 },
  overline: { ...typography.overline, color: colors.textMuted },
  name: { ...typography.subtitle, color: colors.ink },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xxs },
  meta: { ...typography.caption, color: colors.textMuted, flexShrink: 1 },
  noteTag: {
    marginTop: spacing.xxs,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xxs,
    paddingHorizontal: spacing.xs,
    paddingVertical: 2,
    borderRadius: radii.pill,
    backgroundColor: colors.primarySoft,
  },
  noteTagText: { ...typography.caption, fontSize: 11, color: colors.primary },
  action: { paddingHorizontal: spacing.sm },
}));
