import { Feather } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { IconButton } from '../../components/IconButton';
import { Skeleton } from '../../components/Skeleton';
import { StateView } from '../../components/StateView';
import { TeamBadge } from '../../components/TeamBadge';
import { haptics } from '../../lib/haptics';
import type { AppStackScreenProps } from '../../navigation/types';
import { useAppSelector } from '../../store';
import { createThemedStyles, useTheme } from '../../theme/ThemeProvider';
import { radii, sizes, spacing, typography } from '../../theme/tokens';
import { selectFavourites, type Favourite } from '../favourites/favouritesSlice';
import { useTeamByIdQuery, useTeamMatchesQuery } from '../teams/sportsApi';
import { compareTeams, countEdges, type Side } from './compareTeams';

function Picker({
  label,
  favourites,
  selected,
  disabledId,
  onSelect,
}: {
  label: string;
  favourites: Favourite[];
  selected?: string;
  disabledId?: string;
  onSelect: (id: string) => void;
}) {
  const styles = useStyles();
  return (
    <View style={styles.picker}>
      <Text style={styles.pickerLabel}>{label}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.pickerRow}>
        {favourites.map((f) => {
          const active = f.id === selected;
          const disabled = f.id === disabledId;
          return (
            <Pressable
              key={f.id}
              disabled={disabled}
              onPress={() => {
                haptics.selection();
                onSelect(f.id);
              }}
              accessibilityRole="radio"
              accessibilityState={{ selected: active, disabled }}
              accessibilityLabel={`${label}: ${f.name}`}
              style={[styles.option, active && styles.optionActive, disabled && styles.optionDisabled]}
            >
              <TeamBadge uri={f.badge} size={40} />
              <Text style={[styles.optionText, active && styles.optionTextActive]} numberOfLines={1}>
                {f.name}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

function Comparison({ aId, bId }: { aId: string; bId: string }) {
  const { colors } = useTheme();
  const styles = useStyles();
  const a = useTeamByIdQuery(aId);
  const b = useTeamByIdQuery(bId);
  const am = useTeamMatchesQuery(aId);
  const bm = useTeamMatchesQuery(bId);

  if (a.isLoading || b.isLoading) {
    return (
      <View style={styles.stack}>
        <Skeleton height={120} />
        <Skeleton height={240} />
      </View>
    );
  }
  if (!a.data || !b.data) {
    return (
      <StateView
        kind="error"
        title="Couldn't load both teams"
        onRetry={() => {
          a.refetch();
          b.refetch();
        }}
      />
    );
  }

  const rows = compareTeams({ team: a.data, last: am.data?.last }, { team: b.data, last: bm.data?.last });
  const edges = countEdges(rows);
  const cell = (side: Side, value: string | undefined, edge?: Side) => (
    <View style={[styles.cell, edge === side && styles.cellWin]}>
      <Text style={[styles.cellText, edge === side && styles.cellTextWin]} numberOfLines={3}>
        {value ?? '—'}
      </Text>
    </View>
  );

  return (
    <View style={styles.stack}>
      <View style={styles.versus} accessible accessibilityLabel={`${a.data.name} ${edges.a}, ${b.data.name} ${edges.b}`}>
        <View style={styles.vsSide}>
          <TeamBadge uri={a.data.badge} size={64} />
          <Text style={styles.vsName} numberOfLines={2}>
            {a.data.name}
          </Text>
        </View>
        <View style={styles.vsScore}>
          <Text style={styles.vsNumber}>
            {edges.a} <Text style={styles.vsDash}>–</Text> {edges.b}
          </Text>
          <Text style={styles.vsCaption}>edges</Text>
        </View>
        <View style={styles.vsSide}>
          <TeamBadge uri={b.data.badge} size={64} />
          <Text style={styles.vsName} numberOfLines={2}>
            {b.data.name}
          </Text>
        </View>
      </View>

      <View style={styles.table}>
        {rows.map((r) => (
          <View key={r.label} style={styles.row} accessible accessibilityLabel={`${r.label}: ${r.a ?? 'unknown'} versus ${r.b ?? 'unknown'}`}>
            {cell('a', r.a, r.edge)}
            <View style={styles.rowLabel}>
              {r.edge ? <Feather name={r.edge === 'a' ? 'chevron-left' : 'chevron-right'} size={14} color={colors.success} /> : null}
              <Text style={styles.rowLabelText}>{r.label}</Text>
            </View>
            {cell('b', r.b, r.edge)}
          </View>
        ))}
      </View>
      <Text style={styles.footnote}>Green marks the edge: the older club, or the better last result.</Text>
    </View>
  );
}

/** Pick two favourites and see them side by side. */
export function CompareScreen({ route, navigation }: AppStackScreenProps<'Compare'>) {
  const { colors } = useTheme();
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const favourites = useAppSelector(selectFavourites);
  const [aId, setAId] = useState<string | undefined>(route.params?.firstId ?? favourites[0]?.id);
  const [bId, setBId] = useState<string | undefined>(favourites.find((f) => f.id !== aId)?.id);

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.title} accessibilityRole="header">
          Head to head
        </Text>
        <IconButton icon="x" accessibilityLabel="Close" onPress={navigation.goBack} color={colors.ink} />
      </View>
      {favourites.length < 2 ? (
        <StateView
          kind="empty"
          icon="columns"
          title="Pick two favourites"
          message="Save at least two teams to compare them side by side."
          actionLabel="Close"
          onAction={navigation.goBack}
        />
      ) : (
        <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + spacing.xl }]}>
          <Picker label="Team A" favourites={favourites} selected={aId} disabledId={bId} onSelect={setAId} />
          <Picker label="Team B" favourites={favourites} selected={bId} disabledId={aId} onSelect={setBId} />
          {aId && bId ? <Comparison aId={aId} bId={bId} /> : null}
        </ScrollView>
      )}
    </View>
  );
}

const useStyles = createThemedStyles((colors) => ({
  screen: { flex: 1, backgroundColor: colors.bg },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  title: { ...typography.title, color: colors.ink },
  content: { padding: spacing.md, gap: spacing.md, width: '100%', maxWidth: sizes.maxContentWidth, alignSelf: 'center' },
  stack: { gap: spacing.md },
  picker: { gap: spacing.xs },
  pickerLabel: { ...typography.overline, color: colors.textMuted },
  pickerRow: { gap: spacing.xs },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    minHeight: sizes.touch + 8,
    paddingLeft: spacing.xxs,
    paddingRight: spacing.md,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    maxWidth: 220,
  },
  optionActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  optionDisabled: { opacity: 0.35 },
  optionText: { ...typography.bodyStrong, color: colors.ink, flexShrink: 1 },
  optionTextActive: { color: colors.textOnPrimary },
  versus: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    borderRadius: radii.lg,
    backgroundColor: colors.heroFallback,
  },
  vsSide: { flex: 1, alignItems: 'center', gap: spacing.xs },
  vsName: { ...typography.bodyStrong, color: colors.textOnPrimary, textAlign: 'center' },
  vsScore: { alignItems: 'center', paddingHorizontal: spacing.sm },
  vsNumber: { fontSize: 34, lineHeight: 40, fontWeight: '900', fontStyle: 'italic', color: colors.textOnPrimary },
  vsDash: { color: colors.accentBright },
  vsCaption: { ...typography.overline, color: colors.textOnDarkMuted },
  table: { backgroundColor: colors.surface, borderRadius: radii.lg, borderWidth: 1, borderColor: colors.border, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'stretch', borderBottomWidth: 1, borderBottomColor: colors.border, minHeight: 56 },
  rowLabel: { width: 96, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 2 },
  rowLabelText: { ...typography.overline, color: colors.textMuted, textAlign: 'center' },
  cell: { flex: 1, justifyContent: 'center', padding: spacing.sm },
  cellWin: { backgroundColor: colors.successSoft },
  cellText: { ...typography.caption, fontSize: 14, color: colors.text, textAlign: 'center' },
  cellTextWin: { color: colors.success, fontWeight: '700' },
  footnote: { ...typography.caption, color: colors.textMuted, textAlign: 'center' },
}));
