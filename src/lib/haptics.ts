import * as Haptics from 'expo-haptics';

let enabled = true;

/** Controlled by the user's "Haptic feedback" preference. */
export function setHapticsEnabled(value: boolean): void {
  enabled = value;
}

/** Haptic feedback is a nicety — failures (e.g. unsupported device/web) are ignored on purpose. */
export const haptics = {
  selection: () => {
    if (enabled) Haptics.selectionAsync().catch(() => undefined);
  },
  success: () => {
    if (enabled) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
  },
  warning: () => {
    if (enabled) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => undefined);
  },
};
