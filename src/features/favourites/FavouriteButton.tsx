import { Feather } from '@expo/vector-icons';
import { useEffect, useRef, useState } from 'react';
import { Animated, Pressable } from 'react-native';

import { useToast } from '../../components/Toast';
import { confirmDestructive } from '../../lib/confirm';
import { haptics } from '../../lib/haptics';
import { noteDeleted, selectNote } from '../notes/notesSlice';
import { deletePhoto } from '../notes/photoService';
import { useAppDispatch, useAppSelector } from '../../store';
import { radii, sizes } from '../../theme/tokens';
import type { Team } from '../teams/types';
import { favouriteToggled, selectIsFavourite, toFavourite } from './favouritesSlice';
import { createThemedStyles, useTheme } from '../../theme/ThemeProvider';

interface FavouriteButtonProps {
  team: Pick<Team, 'id' | 'name' | 'league' | 'badge'>;
  /** Lighter look when placed on a photo/hero. */
  onDark?: boolean;
}

export function FavouriteButton({ team, onDark = false }: FavouriteButtonProps) {
  const { colors } = useTheme();
  const styles = useStyles();
  const dispatch = useAppDispatch();
  const isFavourite = useAppSelector(selectIsFavourite(team.id));
  const note = useAppSelector(selectNote(team.id));
  const userId = useAppSelector((s) => s.auth.user?.id);
  const toast = useToast();
  const [scale] = useState(() => new Animated.Value(1));
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    Animated.sequence([
      Animated.spring(scale, { toValue: 1.25, useNativeDriver: true, speed: 40 }),
      Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 20 }),
    ]).start();
  }, [isFavourite, scale]);

  const toggle = () => {
    haptics.selection();
    dispatch(favouriteToggled(toFavourite(team)));
  };

  const handlePress = () => {
    if (!isFavourite) {
      toggle();
      toast.show({ message: `${team.name} added to favourites`, icon: 'heart' });
      return;
    }
    if (!note) {
      const snapshot = toFavourite(team);
      toggle();
      toast.show({
        message: `${team.name} removed`,
        icon: 'trash-2',
        actionLabel: 'Undo',
        onAction: () => dispatch(favouriteToggled(snapshot)),
      });
      return;
    }
    // Notes belong to favourites — warn before removing one that has a note attached.
    confirmDestructive({
      title: 'Remove from favourites?',
      message: `Your note and photo for ${team.name} will also be deleted.`,
      confirmLabel: 'Remove',
      cancelLabel: 'Keep',
      onConfirm: () => {
        deletePhoto(userId, note.photoUri);
        dispatch(noteDeleted(team.id));
        toggle();
      },
    });
  };

  const tint = isFavourite ? colors.accent : onDark ? colors.textOnPrimary : colors.textMuted;
  const background = isFavourite ? colors.accentSoft : onDark ? colors.overlay : colors.surfaceAlt;

  return (
    <Pressable
      onPress={handlePress}
      accessibilityRole="button"
      accessibilityLabel={
        isFavourite ? `Remove ${team.name} from favourites` : `Add ${team.name} to favourites`
      }
      accessibilityState={{ selected: isFavourite }}
      hitSlop={4}
      style={({ pressed }) => [styles.base, { backgroundColor: background }, pressed && styles.pressed]}
    >
      <Animated.View style={{ transform: [{ scale }] }}>
        <Feather name="heart" size={sizes.icon} color={tint} />
      </Animated.View>
    </Pressable>
  );
}

const useStyles = createThemedStyles(() => ({
  base: {
    width: sizes.touch,
    height: sizes.touch,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.7 },
}));
