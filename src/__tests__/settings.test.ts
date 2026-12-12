import {
  deviceSettingsSchema,
  initialSettingsState,
  onboardingCompleted,
  settingsReducer,
  themeModeChanged,
  toPersistedSettings,
} from '../features/settings/settingsSlice';

describe('device settings', () => {
  test('repairs unknown persisted values to safe defaults', () => {
    expect(deviceSettingsSchema.parse({ themeMode: 'neon', onboardingDone: 'yes' })).toEqual({
      themeMode: 'system',
      onboardingDone: false,
    });
  });

  test('changes theme and marks onboarding done', () => {
    const s1 = settingsReducer(initialSettingsState, themeModeChanged('dark'));
    const s2 = settingsReducer(s1, onboardingCompleted());
    expect(s2.themeMode).toBe('dark');
    expect(s2.onboardingDone).toBe(true);
  });

  test('never persists the runtime-only hydrated flag', () => {
    expect(toPersistedSettings({ ...initialSettingsState, hydrated: true })).toEqual({
      themeMode: 'system',
      onboardingDone: false,
    });
  });
});
