import { Feather } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { colors, radii, sizes } from '../theme/tokens';

interface TeamBadgeProps {
  uri?: string;
  size?: number;
}

export function TeamBadge({ uri, size = sizes.badge }: TeamBadgeProps) {
  return (
    <View style={[styles.wrap, { width: size, height: size }]}>
      {uri ? (
        <Image
          source={{ uri }}
          style={styles.image}
          contentFit="contain"
          transition={200}
          accessibilityIgnoresInvertColors
        />
      ) : (
        <Feather name="shield" size={size / 2} color={colors.textMuted} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    borderRadius: radii.md,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 6,
  },
  image: { width: '100%', height: '100%' },
});
