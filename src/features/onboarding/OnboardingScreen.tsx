import { Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useRef, useState, type ComponentProps } from 'react';
import {
  FlatList,
  Pressable,
  Text,
  useWindowDimensions,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '../../components/Button';
import { haptics } from '../../lib/haptics';
import { useAppDispatch } from '../../store';
import { createThemedStyles, useTheme } from '../../theme/ThemeProvider';
import { radii, sizes, spacing, typography } from '../../theme/tokens';
import { onboardingCompleted } from '../settings/settingsSlice';

interface Slide {
  key: string;
  icon: ComponentProps<typeof Feather>['name'];
  kicker: string;
  title: string;
  body: string;
}

const SLIDES: readonly Slide[] = [
  {
    key: 'discover',
    icon: 'compass',
    kicker: 'DISCOVER',
    title: 'Every league,\none tap away',
    body: 'Browse football, basketball and American football teams, with results, fixtures and squads.',
  },
  {
    key: 'collect',
    icon: 'heart',
    kicker: 'COLLECT',
    title: 'Keep the teams\nyou love close',
    body: 'Save favourites, sort them your way and put two head to head.',
  },
  {
    key: 'remember',
    icon: 'camera',
    kicker: 'REMEMBER',
    title: 'Your notes,\nyour photos',
    body: 'Add a note and a photo to any favourite: a stadium trip, a last-minute winner. They stay on this device.',
  },
];

/** Three intro slides shown once per install, before sign-in. */
export function OnboardingScreen() {
  const { colors } = useTheme();
  const styles = useStyles();
  const dispatch = useAppDispatch();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const listRef = useRef<FlatList<Slide>>(null);
  const [index, setIndex] = useState(0);
  const isLast = index === SLIDES.length - 1;

  const finish = () => {
    haptics.success();
    dispatch(onboardingCompleted());
  };

  const goTo = (i: number) => {
    listRef.current?.scrollToIndex({ index: i, animated: true });
    setIndex(i);
  };

  const onScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const next = Math.round(e.nativeEvent.contentOffset.x / width);
    if (next !== index) {
      haptics.selection();
      setIndex(next);
    }
  };

  return (
    <LinearGradient colors={[colors.heroStart, colors.heroEnd]} style={[styles.screen, { paddingTop: insets.top, paddingBottom: insets.bottom + spacing.md }]}>
      <StatusBar style="light" />
      <View style={styles.top}>
        <Text style={styles.brand}>
          SCORE<Text style={styles.brandAccent}>LINE</Text>
        </Text>
        {!isLast ? (
          <Pressable onPress={finish} style={styles.skip} accessibilityRole="button" accessibilityLabel="Skip introduction">
            <Text style={styles.skipText}>Skip</Text>
          </Pressable>
        ) : null}
      </View>

      <FlatList
        ref={listRef}
        data={SLIDES}
        keyExtractor={(s) => s.key}
        horizontal
        pagingEnabled
        bounces={false}
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={onScrollEnd}
        getItemLayout={(_d, i) => ({ length: width, offset: width * i, index: i })}
        renderItem={({ item }) => (
          <View style={[styles.slide, { width }]} accessible accessibilityLabel={`${item.title.replace('\n', ' ')}. ${item.body}`}>
            <View style={styles.ringOuter}>
              <View style={styles.ringInner}>
                <Feather name={item.icon} size={56} color={colors.accentBright} />
              </View>
            </View>
            <Text style={styles.kicker}>{item.kicker}</Text>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.body}>{item.body}</Text>
          </View>
        )}
      />

      <View style={styles.bottom}>
        <View style={styles.dots} accessibilityRole="adjustable" accessibilityLabel={`Slide ${index + 1} of ${SLIDES.length}`}>
          {SLIDES.map((s, i) => (
            <Pressable
              key={s.key}
              onPress={() => goTo(i)}
              hitSlop={12}
              accessibilityRole="button"
              accessibilityLabel={`Go to slide ${i + 1}`}
              style={[styles.dot, i === index && styles.dotActive]}
            />
          ))}
        </View>
        <Button
            label={isLast ? 'Get started' : 'Next'}
            icon={isLast ? 'arrow-right' : undefined}
            onPress={isLast ? finish : () => goTo(index + 1)}
          />
      </View>
    </LinearGradient>
  );
}

const useStyles = createThemedStyles((colors) => ({
  screen: { flex: 1 },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    minHeight: sizes.touch,
  },
  brand: { fontSize: 20, fontWeight: '900', fontStyle: 'italic', letterSpacing: 1, color: colors.textOnPrimary },
  brandAccent: { color: colors.accentBright },
  skip: { minHeight: sizes.touch, minWidth: sizes.touch, alignItems: 'flex-end', justifyContent: 'center' },
  skipText: { ...typography.button, color: colors.textOnDarkMuted },
  slide: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: spacing.xl, gap: spacing.sm },
  ringOuter: {
    width: 180,
    height: 180,
    borderRadius: 90,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  ringInner: {
    width: 128,
    height: 128,
    borderRadius: 64,
    backgroundColor: colors.glass,
    alignItems: 'center',
    justifyContent: 'center',
  },
  kicker: { ...typography.overline, color: colors.accentBright },
  title: { ...typography.display, color: colors.textOnPrimary, textAlign: 'center' },
  body: { ...typography.body, color: colors.textOnDarkMuted, textAlign: 'center', maxWidth: 360 },
  bottom: { paddingHorizontal: spacing.lg, gap: spacing.lg, width: '100%', maxWidth: 480, alignSelf: 'center' },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: spacing.xs },
  dot: { width: 8, height: 8, borderRadius: radii.pill, backgroundColor: colors.glassBorder },
  dotActive: { width: 28, backgroundColor: colors.accentBright },
}));
