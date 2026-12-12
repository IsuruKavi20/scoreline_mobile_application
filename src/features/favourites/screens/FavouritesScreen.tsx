import { Feather } from '@expo/vector-icons';
import { useCallback, useMemo, useState } from 'react';
import { FlatList, Pressable, Text, View, type ListRenderItem } from 'react-native';

import { HeroHeader } from '../../../components/HeroHeader';
import { Segmented } from '../../../components/Segmented';
import { StateView } from '../../../components/StateView';
import type { FavouritesScreenProps } from '../../../navigation/types';
import { useAppDispatch, useAppSelector } from '../../../store';
import { radii, sizes, spacing, typography } from '../../../theme/tokens';
import { favouriteSortChanged, type FavouriteSort } from '../../profile/profileSlice';
import { SwipeableFavourite } from '../SwipeableFavourite';
import { selectFavourites, type Favourite } from '../favouritesSlice';
import { sortFavourites } from '../sortFavourites';
import { createThemedStyles, useTheme } from '../../../theme/ThemeProvider';

const SORTS: readonly { value: FavouriteSort; label: string }[] = [
  { value: 'recent', label: 'Recent' },
  { value: 'name', label: 'A–Z' },
  { value: 'league', label: 'League' },
];

export function FavouritesScreen({ navigation }: FavouritesScreenProps<'Favourites'>) {
  const { colors } = useTheme();
  const styles = useStyles();
  const dispatch = useAppDispatch();
  const favourites = useAppSelector(selectFavourites);
  const notes = useAppSelector((s) => s.notes.byTeamId);
  const sort = useAppSelector((s) => s.profile.favouriteSort);
  const [onlyWithNotes, setOnlyWithNotes] = useState(false);

  const notedIds = useMemo(() => new Set(Object.keys(notes)), [notes]);
  const visible = useMemo(
    () => sortFavourites(favourites, sort, { onlyWithNotes, notedIds }),
    [favourites, sort, onlyWithNotes, notedIds],
  );

  const openTeam = useCallback(
    (teamId: string) => navigation.navigate('TeamDetails', { teamId }),
    [navigation],
  );

  const renderItem: ListRenderItem<Favourite> = useCallback(
    ({ item }) => <SwipeableFavourite item={item} onPress={openTeam} hasNote={notedIds.has(item.id)} />,
    [openTeam, notedIds],
  );

  const controls =
    favourites.length > 0 ? (
      <View style={styles.controls}>
        <Segmented
          options={SORTS}
          value={sort}
          onChange={(v) => dispatch(favouriteSortChanged(v))}
          accessibilityLabel="Sort favourites"
        />
        <View style={styles.pills}>
        <Pressable
          onPress={() => setOnlyWithNotes((v) => !v)}
          accessibilityRole="switch"
          accessibilityState={{ checked: onlyWithNotes }}
          accessibilityLabel="Only show teams with notes"
          style={[styles.filter, onlyWithNotes && styles.filterOn]}
        >
          <Feather name="edit-3" size={16} color={onlyWithNotes ? colors.textOnPrimary : colors.primary} />
          <Text style={[styles.filterText, onlyWithNotes && styles.filterTextOn]}>
            With notes{notedIds.size ? ` (${notedIds.size})` : ''}
          </Text>
        </Pressable>
        {favourites.length >= 2 ? (
          <Pressable
            onPress={() => navigation.navigate('Compare')}
            accessibilityRole="button"
            accessibilityLabel="Compare two favourites head to head"
            style={styles.filter}
          >
            <Feather name="columns" size={16} color={colors.primary} />
            <Text style={styles.filterText}>Head to head</Text>
          </Pressable>
        ) : null}
        </View>
      </View>
    ) : undefined;

  return (
    <View style={styles.safe}>
      <HeroHeader
        eyebrow="Your collection"
        title="Favourites"
        subtitle={
          favourites.length === 0
            ? 'Teams you love, all in one place.'
            : `${favourites.length} ${favourites.length === 1 ? 'team' : 'teams'} · ${notedIds.size} with notes · swipe left to remove`
        }
      />
      <FlatList
        data={visible}
        keyExtractor={(f) => f.id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        ListHeaderComponent={controls}
        ListEmptyComponent={
          favourites.length > 0 ? (
            <StateView
              kind="empty"
              icon="edit-3"
              title="No notes yet"
              message="Open a favourite and tap “Add note & photo” to remember a match or a stadium visit."
              actionLabel="Show all favourites"
              onAction={() => setOnlyWithNotes(false)}
            />
          ) : (
            <StateView
              kind="empty"
              icon="heart"
              title="No favourites yet"
              message="Tap the heart on any team to save it here. Favourites stay on this device for your account."
              actionLabel="Browse teams"
              onAction={() => navigation.navigate('HomeTab', { screen: 'Home' })}
            />
          )
        }
      />
    </View>
  );
}

const useStyles = createThemedStyles((colors) => ({
  safe: { flex: 1, backgroundColor: colors.bg },
  list: {
    padding: spacing.md,
    gap: spacing.sm,
    flexGrow: 1,
    width: '100%',
    maxWidth: sizes.maxContentWidth,
    alignSelf: 'center',
  },
  controls: { gap: spacing.sm, marginBottom: spacing.xxs },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  filter: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    minHeight: sizes.touch - 4,
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.primarySoft,
    backgroundColor: colors.surface,
  },
  filterOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  filterText: { ...typography.caption, fontSize: 14, color: colors.primary },
  filterTextOn: { color: colors.textOnPrimary },
}));
