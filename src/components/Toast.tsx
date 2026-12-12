import { Feather } from '@expo/vector-icons';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AccessibilityInfo, Animated, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { radii, sizes, spacing, typography } from '../theme/tokens';
import { createThemedStyles, useTheme } from '../theme/ThemeProvider';

interface ToastOptions {
  message: string;
  icon?: 'check-circle' | 'heart' | 'trash-2' | 'info';
  actionLabel?: string;
  onAction?: () => void;
}

interface ToastApi {
  show: (options: ToastOptions) => void;
}

const ToastContext = createContext<ToastApi>({ show: () => undefined });
const VISIBLE_MS = 4000;
/** Clears the bottom tab bar. */
const BOTTOM_OFFSET = 64;

export function useToast(): ToastApi {
  return useContext(ToastContext);
}

/** Snackbar-style feedback with an optional action (e.g. Undo). */
export function ToastProvider({ children }: { children: ReactNode }) {
  const { colors } = useTheme();
  const styles = useStyles();
  const [toast, setToast] = useState<(ToastOptions & { id: number }) | null>(null);
  const [anim] = useState(() => new Animated.Value(0));
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const insets = useSafeAreaInsets();

  const hide = useCallback(() => {
    Animated.timing(anim, { toValue: 0, duration: 180, useNativeDriver: true }).start(() => setToast(null));
  }, [anim]);

  const show = useCallback(
    (options: ToastOptions) => {
      clearTimeout(timer.current);
      setToast({ ...options, id: Date.now() });
      AccessibilityInfo.announceForAccessibility(options.message);
      Animated.spring(anim, { toValue: 1, useNativeDriver: true, speed: 18 }).start();
      timer.current = setTimeout(hide, VISIBLE_MS);
    },
    [anim, hide],
  );

  useEffect(() => () => clearTimeout(timer.current), []);
  const api = useMemo(() => ({ show }), [show]);

  return (
    <ToastContext.Provider value={api}>
      {children}
      {toast ? (
        <Animated.View
          pointerEvents="box-none"
          style={[
            styles.host,
            { bottom: insets.bottom + BOTTOM_OFFSET },
            {
              opacity: anim,
              transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [24, 0] }) }],
            },
          ]}
        >
          <View style={styles.toast} accessibilityLiveRegion="polite">
            <Feather name={toast.icon ?? 'check-circle'} size={18} color={colors.onInverse} />
            <Text style={styles.message} numberOfLines={2}>
              {toast.message}
            </Text>
            {toast.actionLabel && toast.onAction ? (
              <Pressable
                onPress={() => {
                  toast.onAction?.();
                  hide();
                }}
                accessibilityRole="button"
                accessibilityLabel={toast.actionLabel}
                style={styles.action}
              >
                <Text style={styles.actionText}>{toast.actionLabel}</Text>
              </Pressable>
            ) : null}
          </View>
        </Animated.View>
      ) : null}
    </ToastContext.Provider>
  );
}

const useStyles = createThemedStyles((colors) => ({
  host: { position: 'absolute', left: spacing.md, right: spacing.md, alignItems: 'center' },
  toast: {
    width: '100%',
    maxWidth: 480,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingLeft: spacing.md,
    paddingRight: spacing.xs,
    minHeight: sizes.touch + spacing.xs,
    borderRadius: radii.md,
    backgroundColor: colors.inverse,
    shadowColor: colors.shadow,
    shadowOpacity: 0.25,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
  message: { ...typography.body, color: colors.onInverse, flex: 1 },
  action: { minHeight: sizes.touch, paddingHorizontal: spacing.md, justifyContent: 'center' },
  actionText: { ...typography.button, color: colors.inverseAccent },
}));
