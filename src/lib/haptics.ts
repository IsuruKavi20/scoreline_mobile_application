import * as Haptics from 'expo-haptics';

/** Haptic feedback is a nicety — failures (e.g. unsupported device) are ignored on purpose. */
export const haptics = {
  selection: () => {
    Haptics.selectionAsync().catch(() => undefined);
  },
  success: () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
  },
  warning: () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => undefined);
  },
};
