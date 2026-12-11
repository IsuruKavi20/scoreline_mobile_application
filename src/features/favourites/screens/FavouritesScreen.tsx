import { useCallback } from 'react';
import { FlatList, StyleSheet, View, type ListRenderItem } from 'react-native';

import { HeroHeader } from '../../../components/HeroHeader';
import { StateView } from '../../../components/StateView';
import type { FavouritesScreenProps } from '../../../navigation/types';
import { useAppSelector } from '../../../store';
import { colors, sizes, spacing } from '../../../theme/tokens';
import { TeamCard } from '../../teams/components/TeamCard';
import { selectFavourites, type Favourite } from '../favouritesSlice';

export function FavouritesScreen({ navigation }: FavouritesScreenProps<'Favourites'>) {
  const favourites = useAppSelector(selectFavourites);
  const notes = useAppSelector((s) => s.notes.byTeamId);

  const openTeam = useCallback(
    (teamId: string) => navigation.navigate('TeamDetails', { teamId }),
    [navigation],
  );

  const renderItem: ListRenderItem<Favourite> = useCallback(
    ({ item }) => <TeamCard team={item} onPress={openTeam} hasNote={Boolean(notes[item.id])} />,
    [openTeam, notes],
  );

  return (
    <View style={styles.safe}>
      <HeroHeader
        eyebrow="Your collection"
        title="Favourites"
        subtitle={
          favourites.length === 0
            ? 'Teams you love, all in one place.'
            : `${favourites.length} ${favourites.length === 1 ? 'team' : 'teams'} · tap one to add a note & photo`
        }
      />
      <FlatList
        data={favourites}
        keyExtractor={(f) => f.id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <StateView
            kind="empty"
            icon="heart"
            title="No favourites yet"
            message="Tap the heart on any team to save it here. Favourites stay on this device for your account."
            actionLabel="Browse teams"
            onAction={() => navigation.navigate('HomeTab', { screen: 'Home' })}
          />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  list: {
    padding: spacing.md,
    gap: spacing.sm,
    flexGrow: 1,
    width: '100%',
    maxWidth: sizes.maxContentWidth,
    alignSelf: 'center',
  },
});
