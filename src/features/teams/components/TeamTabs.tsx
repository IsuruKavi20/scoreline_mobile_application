import { Feather } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { Pressable, Text, View } from 'react-native';

import { Skeleton } from '../../../components/Skeleton';
import { StateView } from '../../../components/StateView';
import { radii, spacing, typography } from '../../../theme/tokens';
import type { Player } from '../mapExtras';
import { useTeamMatchesQuery, useTeamPlayersQuery } from '../sportsApi';
import { MatchCard } from './MatchCard';
import { createThemedStyles, useTheme } from '../../../theme/ThemeProvider';

/** "Matches" tab: last result and next fixture. Loads only when the tab is opened. */
export function MatchesTab({ teamId }: { teamId: string }) {
  const styles = useStyles();
  const { data, isLoading, isError, refetch } = useTeamMatchesQuery(teamId);
  if (isLoading) {
    return (
      <View style={styles.stack}>
        <Skeleton height={150} radius={radii.lg} />
        <Skeleton height={150} radius={radii.lg} />
      </View>
    );
  }
  if (isError || !data) {
    return <StateView kind="error" title="Couldn't load matches" onRetry={() => refetch()} />;
  }
  if (!data.last && !data.next) {
    return <StateView kind="empty" icon="calendar" title="No matches listed" message="There are no recent or upcoming fixtures for this team." />;
  }
  return (
    <View style={styles.stack}>
      {data.next ? <MatchCard title="NEXT MATCH" match={data.next} teamId={teamId} /> : null}
      {data.last ? <MatchCard title="LAST RESULT" match={data.last} teamId={teamId} /> : null}
    </View>
  );
}

function PlayerRow({ player, onPress }: { player: Player; onPress: (id: string) => void }) {
  const { colors } = useTheme();
  const styles = useStyles();
  const details = [player.nationality, player.age ? `${player.age} yrs` : undefined].filter(Boolean).join(' · ');
  return (
    <Pressable
      onPress={() => onPress(player.id)}
      style={({ pressed }) => [styles.player, pressed && styles.pressed]}
      accessibilityRole="button"
      accessibilityLabel={`${player.name}, ${player.position}${details ? `, ${details}` : ''}`}
      accessibilityHint="Opens the player profile"
    >
      <View style={styles.avatar}>
        {player.photo ? (
          <Image source={{ uri: player.photo }} style={styles.avatarImg} contentFit="cover" transition={200} />
        ) : (
          <Feather name="user" size={22} color={colors.textMuted} />
        )}
      </View>
      <View style={styles.playerText}>
        <Text style={styles.playerName} numberOfLines={1}>
          {player.name}
        </Text>
        <Text style={styles.playerMeta} numberOfLines={1}>
          {player.position}
          {details ? `  ·  ${details}` : ''}
        </Text>
      </View>
      {player.number ? <Text style={styles.number}>#{player.number}</Text> : null}
      <Feather name="chevron-right" size={18} color={colors.textMuted} />
    </Pressable>
  );
}

/** "Squad" tab: players and staff from TheSportsDB. */
export function SquadTab({ teamId, onOpenPlayer }: { teamId: string; onOpenPlayer: (playerId: string) => void }) {
  const styles = useStyles();
  const { data, isLoading, isError, refetch } = useTeamPlayersQuery(teamId);
  if (isLoading) {
    return (
      <View style={styles.stack}>
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} height={64} radius={radii.md} />
        ))}
      </View>
    );
  }
  if (isError) return <StateView kind="error" title="Couldn't load the squad" onRetry={() => refetch()} />;
  if (!data || data.length === 0) {
    return <StateView kind="empty" icon="users" title="No squad listed" message="TheSportsDB has no players for this team yet." />;
  }
  return (
    <View style={styles.list}>
      <Text style={styles.caption}>{data.length} people listed · free API shows a partial squad</Text>
      {data.map((p) => (
        <PlayerRow key={p.id} player={p} onPress={onOpenPlayer} />
      ))}
    </View>
  );
}

const useStyles = createThemedStyles((colors) => ({
  stack: { gap: spacing.sm },
  list: { backgroundColor: colors.surface, borderRadius: radii.lg, paddingVertical: spacing.xs, borderWidth: 1, borderColor: colors.border },
  caption: { ...typography.caption, color: colors.textMuted, paddingHorizontal: spacing.md, paddingVertical: spacing.xs },
  player: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingHorizontal: spacing.md, paddingVertical: spacing.xs, minHeight: 64 },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceAlt,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarImg: { width: '100%', height: '100%' },
  playerText: { flex: 1 },
  playerName: { ...typography.bodyStrong, color: colors.ink },
  playerMeta: { ...typography.caption, color: colors.textMuted },
  number: { ...typography.subtitle, color: colors.primary },
  pressed: { backgroundColor: colors.surfaceAlt },
}));
