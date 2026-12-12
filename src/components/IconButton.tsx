import { Feather } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { Pressable } from 'react-native';

import { radii, sizes } from '../theme/tokens';
import { createThemedStyles, useTheme } from '../theme/ThemeProvider';

interface IconButtonProps {
  icon: ComponentProps<typeof Feather>['name'];
  /** Required: icon-only buttons have no visible text for screen readers. */
  accessibilityLabel: string;
  onPress: () => void;
  color?: string;
  background?: string;
  selected?: boolean;
  testID?: string;
}

export function IconButton({
  icon,
  accessibilityLabel,
  onPress,
  color,
  background,
  selected,
  testID,
}: IconButtonProps) {
  const styles = useStyles();
  const { colors } = useTheme();
  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={selected === undefined ? undefined : { selected }}
      hitSlop={4}
      style={({ pressed }) => [styles.base, { backgroundColor: background ?? colors.transparent }, pressed && styles.pressed]}
    >
      <Feather name={icon} size={sizes.iconLg} color={color ?? colors.text} />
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
  pressed: { opacity: 0.6, transform: [{ scale: 0.94 }] },
}));
