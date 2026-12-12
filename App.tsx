import { StatusBar } from 'expo-status-bar';
import { Provider } from 'react-redux';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ToastProvider } from './src/components/Toast';
import { RootNavigator } from './src/navigation/RootNavigator';
import { store, useAppSelector } from './src/store';
import { ThemeProvider } from './src/theme/ThemeProvider';

/** Reads the persisted theme choice from the store and provides the palette. */
function ThemedApp() {
  const mode = useAppSelector((s) => s.settings.themeMode);
  return (
    <ThemeProvider mode={mode}>
      <ToastProvider>
        <StatusBar style="light" />
        <RootNavigator />
      </ToastProvider>
    </ThemeProvider>
  );
}

export default function App() {
  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <ThemedApp />
      </SafeAreaProvider>
    </Provider>
  );
}
