import { Feather } from '@expo/vector-icons';
import { useRef } from 'react';
import { Text } from 'react-native';
import ReanimatedSwipeable, { type SwipeableMethods } from 'react-native-gesture-handler/ReanimatedSwipeable';
import Animated, { interpolate, useAnimatedStyle, type SharedValue } from 'react-native-reanimated';

import { createThemedStyles, useTheme } from '../../theme/ThemeProvider';
import { radii, spacing, typography } from '../../theme/tokens';
import { TeamCard } from '../teams/components/TeamCard';
import { useFavouriteToggle } from './FavouriteButton';
import type { Favourite } from './favouritesSlice';

const ACTION_WIDTH = 96;

function RemoveAction({ progress }: { progress: SharedValue<number> }) {
  const { colors } = useTheme();
  const styles = useStyles();
  // Icon grows and fades in as the card is dragged open (runs on the UI thread).
  const iconStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0, 0.6, 1], [0, 0.6, 1]),
    transform: [{ scale: interpolate(progress.value, [0, 1], [0.6, 1], 'clamp') }],
  }));
  return (
    <Animated.View style={[styles.action, iconStyle]}>
      <Feather name="trash-2" size={22} color={colors.textOnPrimary} />
      <Text style={styles.actionText}>Remove</Text>
    </Animated.View>
  );
}

interface SwipeableFavouriteProps {
  item: Favourite;
  hasNote: boolean;
  onPress: (teamId: string) => void;
}

/** Favourite card that can be swiped left to remove (same Undo/confirm as the heart). */
export function SwipeableFavourite({ item, hasNote, onPress }: SwipeableFavouriteProps) {
  const styles = useStyles();
  const ref = useRef<SwipeableMethods>(null);
  const { handlePress } = useFavouriteToggle(item);

  return (
    <ReanimatedSwipeable
      ref={ref}
      friction={1.6}
      rightThreshold={ACTION_WIDTH * 0.6}
      overshootRight={false}
      containerStyle={styles.container}
      renderRightActions={(progress) => <RemoveAction progress={progress} />}
      onSwipeableWillOpen={() => {
        handlePress();
        // If removal was cancelled (note confirm), the row stays: snap it back.
        ref.current?.close();
      }}
    >
      <TeamCard team={item} onPress={onPress} hasNote={hasNote} />
    </ReanimatedSwipeable>
  );
}

const useStyles = createThemedStyles((colors) => ({
  container: { borderRadius: radii.lg, backgroundColor: colors.danger },
  action: { width: ACTION_WIDTH, alignItems: 'center', justifyContent: 'center', gap: spacing.xxs },
  actionText: { ...typography.caption, color: colors.textOnPrimary, fontWeight: '700' },
}));
