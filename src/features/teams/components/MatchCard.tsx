import { Text, View } from 'react-native';

import { TeamBadge } from '../../../components/TeamBadge';
import { radii, spacing, typography } from '../../../theme/tokens';
import { matchOutcome, type Match, type MatchOutcome, type MatchSide } from '../mapExtras';
import type { Palette } from '../../../theme/palettes';
import { createThemedStyles, useTheme } from '../../../theme/ThemeProvider';

interface MatchCardProps {
  title: string;
  match: Match;
  teamId: string;
}

const outcomeStyle = (colors: Palette): Record<MatchOutcome, { label: string; bg: string; fg: string }> => ({
  win: { label: 'WIN', bg: colors.successSoft, fg: colors.success },
  loss: { label: 'LOSS', bg: colors.dangerSoft, fg: colors.danger },
  draw: { label: 'DRAW', bg: colors.surfaceAlt, fg: colors.textMuted },
  upcoming: { label: 'UPCOMING', bg: colors.primarySoft, fg: colors.primary },
});

function formatKickoff(ms: number | undefined): string | undefined {
  if (!ms) return undefined;
  return new Date(ms).toLocaleString(undefined, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function Side({ side, align }: { side: MatchSide; align: 'left' | 'right' }) {
  const styles = useStyles();
  return (
    <View style={[styles.side, align === 'right' && styles.sideRight]}>
      <TeamBadge uri={side.badge} size={44} />
      <Text style={[styles.sideName, align === 'right' && styles.textRight]} numberOfLines={2}>
        {side.name}
      </Text>
    </View>
  );
}

export function MatchCard({ title, match, teamId }: MatchCardProps) {
  const styles = useStyles();
  const { colors } = useTheme();
  const outcome = matchOutcome(match, teamId);
  const tag = outcomeStyle(colors)[outcome];
  const hasScore = outcome !== 'upcoming';
  const when = formatKickoff(match.kickoff);
  const summary = hasScore
    ? `${match.home.name} ${match.home.score} – ${match.away.score} ${match.away.name}`
    : `${match.home.name} versus ${match.away.name}${when ? `, ${when}` : ''}`;

  return (
    <View style={styles.card} accessible accessibilityLabel={`${title}: ${summary}. ${tag.label.toLowerCase()}`}>
      <View style={styles.header}>
        <Text style={styles.title}>{title}</Text>
        <View style={[styles.tag, { backgroundColor: tag.bg }]}>
          <Text style={[styles.tagText, { color: tag.fg }]}>{tag.label}</Text>
        </View>
      </View>
      <View style={styles.row}>
        <Side side={match.home} align="left" />
        <View style={styles.center}>
          {hasScore ? (
            <Text style={styles.score}>
              {match.home.score} <Text style={styles.dash}>–</Text> {match.away.score}
            </Text>
          ) : (
            <Text style={styles.vs}>VS</Text>
          )}
        </View>
        <Side side={match.away} align="right" />
      </View>
      <Text style={styles.meta} numberOfLines={2}>
        {[match.league, when, match.venue].filter(Boolean).join('  ·  ')}
      </Text>
    </View>
  );
}

const useStyles = createThemedStyles((colors) => ({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: spacing.md,
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { ...typography.overline, color: colors.textMuted },
  tag: { paddingHorizontal: spacing.xs, paddingVertical: 2, borderRadius: radii.pill },
  tagText: { ...typography.overline, fontSize: 10 },
  row: { flexDirection: 'row', alignItems: 'center' },
  side: { flex: 1, alignItems: 'flex-start', gap: spacing.xxs },
  sideRight: { alignItems: 'flex-end' },
  sideName: { ...typography.bodyStrong, color: colors.ink },
  textRight: { textAlign: 'right' },
  center: { paddingHorizontal: spacing.sm, alignItems: 'center' },
  score: { ...typography.display, color: colors.ink },
  dash: { color: colors.textMuted },
  vs: { ...typography.subtitle, color: colors.textMuted },
  meta: { ...typography.caption, color: colors.textMuted, textAlign: 'center' },
}));
