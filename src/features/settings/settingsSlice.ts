import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { z } from 'zod';

import { readJson, storageKeys } from '../../lib/storage';

/**
 * Device-level preferences: they apply before anyone signs in (login screen
 * follows the theme, onboarding shows once per install), so they are not
 * scoped to a user like favourites/notes/profile.
 */
export const deviceSettingsSchema = z.object({
  themeMode: z.enum(['system', 'light', 'dark']).catch('system'),
  onboardingDone: z.boolean().catch(false),
});

export type DeviceSettings = z.infer<typeof deviceSettingsSchema>;
export type ThemeMode = DeviceSettings['themeMode'];

export interface SettingsState extends DeviceSettings {
  hydrated: boolean;
}

export const initialSettingsState: SettingsState = { themeMode: 'system', onboardingDone: false, hydrated: false };

export const loadDeviceSettings = createAsyncThunk('settings/load', (): Promise<DeviceSettings> =>
  readJson(storageKeys.device, deviceSettingsSchema, { themeMode: 'system', onboardingDone: false }),
);

const settingsSlice = createSlice({
  name: 'settings',
  initialState: initialSettingsState,
  reducers: {
    themeModeChanged(state, action: PayloadAction<ThemeMode>) {
      state.themeMode = action.payload;
    },
    onboardingCompleted(state) {
      state.onboardingDone = true;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(loadDeviceSettings.fulfilled, (_state, action) => ({ ...action.payload, hydrated: true }));
    builder.addCase(loadDeviceSettings.rejected, (state) => ({ ...state, hydrated: true }));
  },
});

export const { themeModeChanged, onboardingCompleted } = settingsSlice.actions;
export const settingsReducer = settingsSlice.reducer;

export const toPersistedSettings = ({ themeMode, onboardingDone }: SettingsState): DeviceSettings => ({
  themeMode,
  onboardingDone,
});
