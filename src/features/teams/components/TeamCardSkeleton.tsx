import { StyleSheet, View } from 'react-native';

import { Skeleton } from '../../../components/Skeleton';
import { colors, radii, sizes, spacing } from '../../../theme/tokens';

export function TeamCardSkeleton() {
  return (
    <View style={styles.card}>
      <Skeleton width={sizes.badge} height={sizes.badge} radius={radii.md} />
      <View style={styles.lines}>
        <Skeleton width="30%" height={10} />
        <Skeleton width="70%" height={16} />
        <Skeleton width="50%" height={12} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
  },
  lines: { flex: 1, gap: spacing.xs },
});
