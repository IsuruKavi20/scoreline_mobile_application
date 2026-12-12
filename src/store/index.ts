import { combineReducers, configureStore } from '@reduxjs/toolkit';
import { useDispatch, useSelector } from 'react-redux';

import { authApi } from '../features/auth/authApi';
import { authReducer } from '../features/auth/authSlice';
import { favouritesReducer } from '../features/favourites/favouritesSlice';
import { notesReducer } from '../features/notes/notesSlice';
import { profileReducer } from '../features/profile/profileSlice';
import { settingsReducer } from '../features/settings/settingsSlice';
import { sportsApi } from '../features/teams/sportsApi';
import { listenerMiddleware } from './listeners';

export const rootReducer = combineReducers({
  auth: authReducer,
  favourites: favouritesReducer,
  notes: notesReducer,
  profile: profileReducer,
  settings: settingsReducer,
  [authApi.reducerPath]: authApi.reducer,
  [sportsApi.reducerPath]: sportsApi.reducer,
});

export type RootState = ReturnType<typeof rootReducer>;

export function makeStore(preloadedState?: Partial<RootState>) {
  return configureStore({
    reducer: rootReducer,
    preloadedState,
    middleware: (getDefault) =>
      getDefault()
        .prepend(listenerMiddleware.middleware)
        .concat(authApi.middleware, sportsApi.middleware),
  });
}

export const store = makeStore();

export type AppStore = ReturnType<typeof makeStore>;
export type AppDispatch = AppStore['dispatch'];

export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();
