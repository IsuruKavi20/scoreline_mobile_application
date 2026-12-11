import { useEffect, useState } from 'react';
import { AccessibilityInfo, Animated, StyleSheet, type DimensionValue } from 'react-native';

import { colors, radii } from '../theme/tokens';

interface SkeletonProps {
  width?: DimensionValue;
  height: number;
  radius?: number;
}

/** Pulsing placeholder; honours the OS "reduce motion" setting. */
export function Skeleton({ width = '100%', height, radius = radii.sm }: SkeletonProps) {
  const [opacity] = useState(() => new Animated.Value(0.6));

  useEffect(() => {
    let loop: Animated.CompositeAnimation | undefined;
    let cancelled = false;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((reduce) => {
        if (reduce || cancelled) return;
        loop = Animated.loop(
          Animated.sequence([
            Animated.timing(opacity, { toValue: 1, duration: 700, useNativeDriver: true }),
            Animated.timing(opacity, { toValue: 0.6, duration: 700, useNativeDriver: true }),
          ]),
        );
        loop.start();
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
      loop?.stop();
    };
  }, [opacity]);

  return (
    <Animated.View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.block, { width, height, borderRadius: radius, opacity }]}
    />
  );
}

const styles = StyleSheet.create({
  block: { backgroundColor: colors.skeleton },
});
