import { Feather } from '@expo/vector-icons';
import { useEffect, useRef } from 'react';
import { Pressable } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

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

/**
 * Add/remove logic shared by the heart button and swipe-to-remove:
 * toast with Undo, and a confirm when a note/photo would be lost.
 */
export function useFavouriteToggle(team: FavouriteButtonProps['team']) {
  const dispatch = useAppDispatch();
  const isFavourite = useAppSelector(selectIsFavourite(team.id));
  const note = useAppSelector(selectNote(team.id));
  const userId = useAppSelector((s) => s.auth.user?.id);
  const toast = useToast();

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

  return { isFavourite, handlePress };
}

export function FavouriteButton({ team, onDark = false }: FavouriteButtonProps) {
  const { colors } = useTheme();
  const styles = useStyles();
  const { isFavourite, handlePress } = useFavouriteToggle(team);
  const reduceMotion = useReducedMotion();
  const scale = useSharedValue(1);
  const burst = useSharedValue(0);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (reduceMotion) return;
    // Pop the heart; when it becomes a favourite, also send out a ring "burst".
    scale.value = withSequence(withSpring(1.35, { damping: 6, stiffness: 400 }), withSpring(1, { damping: 10 }));
    if (isFavourite) {
      burst.value = 0;
      burst.value = withTiming(1, { duration: 450, easing: Easing.out(Easing.cubic) });
    }
  }, [isFavourite, reduceMotion, scale, burst]);

  const heartStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const ringStyle = useAnimatedStyle(() => ({
    opacity: burst.value === 0 ? 0 : 1 - burst.value,
    transform: [{ scale: 0.6 + burst.value * 0.9 }],
  }));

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
      <Animated.View pointerEvents="none" style={[styles.ring, { borderColor: colors.accent }, ringStyle]} />
      <Animated.View style={heartStyle}>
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
  ring: {
    position: 'absolute',
    width: sizes.touch,
    height: sizes.touch,
    borderRadius: radii.pill,
    borderWidth: 2,
  },
}));
