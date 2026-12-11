import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { Provider } from 'react-redux';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { StateView } from '../components/StateView';
import { TextField } from '../components/TextField';
import { LoginScreen } from '../features/auth/screens/LoginScreen';
import { TeamCard } from '../features/teams/components/TeamCard';
import type { AuthScreenProps } from '../navigation/types';
import { makeStore } from '../store';

const metrics = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};

async function renderWithStore(ui: ReactElement, store = makeStore()) {
  await render(
    <Provider store={store}>
      <SafeAreaProvider initialMetrics={metrics}>{ui}</SafeAreaProvider>
    </Provider>,
  );
  return store;
}

describe('StateView', () => {
  it('calls onRetry when the user taps "Try again" in the error state', async () => {
    const onRetry = jest.fn();
    await render(<StateView kind="error" message="Network down" onRetry={onRetry} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Try again' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});

describe('TextField', () => {
  it('masks a secret field and lets the user reveal it', async () => {
    await render(<TextField label="Password" secret value="hunter22" />);
    expect(screen.getByLabelText('Password').props.secureTextEntry).toBe(true);
    await fireEvent.press(screen.getByRole('button', { name: 'Show password' }));
    expect(screen.getByLabelText('Password').props.secureTextEntry).toBe(false);
  });
});

describe('TeamCard', () => {
  const team = { id: '133604', name: 'Arsenal', league: 'English Premier League' };

  it('toggles the favourite in the store and updates its accessible label', async () => {
    const store = await renderWithStore(<TeamCard team={team} onPress={jest.fn()} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Add Arsenal to favourites' }));
    expect(store.getState().favourites.items.map((f) => f.id)).toEqual(['133604']);
    expect(screen.getByRole('button', { name: 'Remove Arsenal from favourites' })).toBeTruthy();
  });

  it('opens details with only the team id', async () => {
    const onPress = jest.fn();
    await renderWithStore(<TeamCard team={team} onPress={onPress} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Arsenal, English Premier League' }));
    expect(onPress).toHaveBeenCalledWith('133604');
  });
});

describe('LoginScreen', () => {
  it('shows validation errors and does not call the API when the form is empty', async () => {
    const fetchSpy = jest.spyOn(globalThis, 'fetch');
    const props = {
      navigation: { navigate: jest.fn() },
      route: { key: 'Login', name: 'Login', params: undefined },
    } as unknown as AuthScreenProps<'Login'>;
    await renderWithStore(<LoginScreen {...props} />);

    await fireEvent.press(screen.getByRole('button', { name: 'Sign in' }));

    await waitFor(() => {
      expect(screen.getByText('Username must be at least 3 characters')).toBeTruthy();
    });
    expect(screen.getByText('Password is required')).toBeTruthy();
    expect(fetchSpy).not.toHaveBeenCalled();
    fetchSpy.mockRestore();
  });
});
