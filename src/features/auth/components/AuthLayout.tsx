import { Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState, type ReactNode } from 'react';
import {
  AccessibilityInfo,
  Animated,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { radii, spacing, typography } from '../../../theme/tokens';
import { createThemedStyles, useTheme } from '../../../theme/ThemeProvider';

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  /** Short, punchy line shown above the wordmark. */
  kicker?: string;
  children: ReactNode;
}

const SPORT_ICONS = ['activity', 'award', 'target', 'zap'] as const;
const ENTRANCE_MS = 520;

/** Pitch markings drawn with plain views — decorative only, hidden from screen readers. */
function PitchMarkings() {
  const styles = useStyles();
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={styles.halfway} />
      <View style={styles.centreCircle} />
      <View style={styles.centreSpot} />
      <View style={styles.boxTop} />
      <View style={styles.boxTopSmall} />
      <View style={styles.stripeA} />
      <View style={styles.stripeB} />
    </View>
  );
}

/**
 * Stadium-style auth screen: dark gradient "pitch" backdrop with a brand
 * wordmark, and the form on a white sheet that slides up on mount.
 */
export function AuthLayout({ title, subtitle, kicker = 'EVERY TEAM · EVERY MATCH', children }: AuthLayoutProps) {
  const { colors } = useTheme();
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const [enter] = useState(() => new Animated.Value(0));

  useEffect(() => {
    let cancelled = false;
    AccessibilityInfo.isReduceMotionEnabled()
      .catch(() => false)
      .then((reduce) => {
        if (cancelled) return;
        if (reduce) {
          enter.setValue(1);
          return;
        }
        Animated.timing(enter, { toValue: 1, duration: ENTRANCE_MS, useNativeDriver: true }).start();
      });
    return () => {
      cancelled = true;
    };
  }, [enter]);

  const sheetStyle = {
    opacity: enter,
    transform: [{ translateY: enter.interpolate({ inputRange: [0, 1], outputRange: [40, 0] }) }],
  };
  const brandStyle = {
    opacity: enter,
    transform: [{ scale: enter.interpolate({ inputRange: [0, 1], outputRange: [0.92, 1] }) }],
  };

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <LinearGradient
        colors={[colors.heroStart, colors.heroEnd]}
        start={{ x: 0.1, y: 0 }}
        end={{ x: 0.9, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <PitchMarkings />
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={[styles.scroll, { paddingTop: insets.top + spacing.xl, paddingBottom: insets.bottom + spacing.lg }]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Animated.View style={[styles.brand, brandStyle]}>
            <View style={styles.iconRow} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
              {SPORT_ICONS.map((name) => (
                <View key={name} style={styles.iconBubble}>
                  <Feather name={name} size={18} color={colors.textOnPrimary} />
                </View>
              ))}
            </View>
            <Text style={styles.kicker}>{kicker}</Text>
            <Text style={styles.wordmark} accessibilityRole="header" accessibilityLabel="Scoreline">
              SCORE<Text style={styles.wordmarkAccent}>LINE</Text>
            </Text>
            <View style={styles.scoreChip} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
              <Text style={styles.scoreText}>FT</Text>
              <View style={styles.scoreDivider} />
              <Text style={styles.scoreText}>Your teams, your notes, your story.</Text>
            </View>
          </Animated.View>

          <Animated.View style={[styles.sheet, sheetStyle]}>
            <View style={styles.sheetHeader}>
              <Text style={styles.title}>{title}</Text>
              <Text style={styles.subtitle}>{subtitle}</Text>
            </View>
            {children}
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const LINE = 'rgba(255, 255, 255, 0.09)';
const CIRCLE = 240;

const useStyles = createThemedStyles((colors) => ({
  root: { flex: 1, backgroundColor: colors.heroEnd },
  flex: { flex: 1 },
  scroll: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: spacing.md, gap: spacing.lg },
  halfway: { position: 'absolute', left: 0, right: 0, top: '42%', height: 2, backgroundColor: LINE },
  centreCircle: {
    position: 'absolute',
    alignSelf: 'center',
    top: '42%',
    marginTop: -CIRCLE / 2,
    width: CIRCLE,
    height: CIRCLE,
    borderRadius: CIRCLE / 2,
    borderWidth: 2,
    borderColor: LINE,
  },
  centreSpot: { position: 'absolute', alignSelf: 'center', top: '42%', marginTop: -5, width: 10, height: 10, borderRadius: 5, backgroundColor: LINE },
  boxTop: { position: 'absolute', alignSelf: 'center', top: -2, width: '64%', height: 120, borderWidth: 2, borderColor: LINE },
  boxTopSmall: { position: 'absolute', alignSelf: 'center', top: -2, width: '30%', height: 48, borderWidth: 2, borderColor: LINE },
  stripeA: { position: 'absolute', left: 0, right: 0, top: '60%', height: 90, backgroundColor: 'rgba(255, 255, 255, 0.025)' },
  stripeB: { position: 'absolute', left: 0, right: 0, top: '80%', height: 90, backgroundColor: 'rgba(255, 255, 255, 0.025)' },
  brand: { alignItems: 'center', gap: spacing.sm },
  iconRow: { flexDirection: 'row', gap: spacing.xs },
  iconBubble: {
    width: 40,
    height: 40,
    borderRadius: radii.pill,
    backgroundColor: colors.glass,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  kicker: { ...typography.overline, color: colors.textOnDarkMuted, letterSpacing: 3 },
  wordmark: { fontSize: 44, lineHeight: 48, fontWeight: '800', fontStyle: 'italic', letterSpacing: -1, color: colors.textOnPrimary },
  wordmarkAccent: { color: colors.accentBright },
  scoreChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radii.pill,
    backgroundColor: colors.glass,
    borderWidth: 1,
    borderColor: colors.glassBorder,
  },
  scoreText: { ...typography.caption, color: colors.textOnPrimary },
  scoreDivider: { width: 1, height: 14, backgroundColor: colors.glassBorder },
  sheet: {
    width: '100%',
    maxWidth: 440,
    alignSelf: 'center',
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radii.xl,
    backgroundColor: colors.surface,
    shadowColor: colors.ink,
    shadowOpacity: 0.35,
    shadowRadius: 30,
    shadowOffset: { width: 0, height: 16 },
    elevation: 10,
  },
  sheetHeader: { gap: spacing.xxs },
  title: { ...typography.title, color: colors.ink },
  subtitle: { ...typography.body, color: colors.textMuted },
}));
