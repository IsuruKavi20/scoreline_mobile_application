import { Feather } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { DarkTheme, DefaultTheme, NavigationContainer, type Theme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useEffect, useMemo } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { LoginScreen } from '../features/auth/screens/LoginScreen';
import { RegisterScreen } from '../features/auth/screens/RegisterScreen';
import { FavouritesScreen } from '../features/favourites/screens/FavouritesScreen';
import { CompareScreen } from '../features/compare/CompareScreen';
import { OnboardingScreen } from '../features/onboarding/OnboardingScreen';
import { NoteEditorScreen } from '../features/notes/screens/NoteEditorScreen';
import { ProfileScreen } from '../features/profile/ProfileScreen';
import { EditProfileScreen } from '../features/profile/screens/EditProfileScreen';
import { HomeScreen } from '../features/teams/screens/HomeScreen';
import { PlayerDetailsScreen } from '../features/teams/screens/PlayerDetailsScreen';
import { TeamDetailsScreen } from '../features/teams/screens/TeamDetailsScreen';
import { useAppDispatch, useAppSelector } from '../store';
import { restoreSession } from '../store/session';
import { loadDeviceSettings } from '../features/settings/settingsSlice';
import { typography } from '../theme/tokens';
import type {
  AppStackParamList,
  AppTabParamList,
  AuthStackParamList,
  FavouritesStackParamList,
  HomeStackParamList,
} from './types';
import type { Palette } from '../theme/palettes';
import { createThemedStyles, useTheme } from '../theme/ThemeProvider';

const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const AppStack = createNativeStackNavigator<AppStackParamList>();
const Tabs = createBottomTabNavigator<AppTabParamList>();
const HomeStack = createNativeStackNavigator<HomeStackParamList>();
const FavStack = createNativeStackNavigator<FavouritesStackParamList>();

function buildNavTheme(colors: Palette, isDark: boolean): Theme {
  const base = isDark ? DarkTheme : DefaultTheme;
  return {
  ...base,
  dark: isDark,
  colors: {
    ...base.colors,
    primary: colors.primary,
    background: colors.bg,
    card: colors.surface,
    text: colors.ink,
    border: colors.border,
  },
  };
}

const noHeader = { headerShown: false } as const;

function HomeStackScreen() {
  return (
    <HomeStack.Navigator screenOptions={noHeader}>
      <HomeStack.Screen name="Home" component={HomeScreen} />
      <HomeStack.Screen name="TeamDetails" component={TeamDetailsScreen} />
      <HomeStack.Screen name="PlayerDetails" component={PlayerDetailsScreen} />
    </HomeStack.Navigator>
  );
}

function FavouritesStackScreen() {
  return (
    <FavStack.Navigator screenOptions={noHeader}>
      <FavStack.Screen name="Favourites" component={FavouritesScreen} />
      <FavStack.Screen name="TeamDetails" component={TeamDetailsScreen} />
      <FavStack.Screen name="PlayerDetails" component={PlayerDetailsScreen} />
    </FavStack.Navigator>
  );
}

const TAB_ICONS: Record<keyof AppTabParamList, 'home' | 'heart' | 'user'> = {
  HomeTab: 'home',
  FavouritesTab: 'heart',
  ProfileTab: 'user',
};

function TabsScreen() {
  const { colors } = useTheme();
  const styles = useStyles();
  const favouriteCount = useAppSelector((s) => s.favourites.items.length);
  return (
    <Tabs.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: { ...typography.caption, fontSize: 12 },
        tabBarStyle: styles.tabBar,
        tabBarIcon: ({ color, size }) => <Feather name={TAB_ICONS[route.name]} size={size} color={color} />,
      })}
    >
      <Tabs.Screen name="HomeTab" component={HomeStackScreen} options={{ title: 'Home' }} />
      <Tabs.Screen
        name="FavouritesTab"
        component={FavouritesStackScreen}
        options={{
          title: 'Favourites',
          tabBarBadge: favouriteCount > 0 ? favouriteCount : undefined,
          tabBarBadgeStyle: styles.badge,
        }}
      />
      <Tabs.Screen name="ProfileTab" component={ProfileScreen} options={{ title: 'Profile' }} />
    </Tabs.Navigator>
  );
}

function Splash() {
  const { colors } = useTheme();
  const styles = useStyles();
  return (
    <View style={styles.splash} accessibilityLabel="Loading Scoreline">
      <Feather name="activity" size={40} color={colors.primary} />
      <ActivityIndicator color={colors.primary} />
    </View>
  );
}

export function RootNavigator() {
  const dispatch = useAppDispatch();
  const status = useAppSelector((s) => s.auth.status);
  const settingsReady = useAppSelector((s) => s.settings.hydrated);
  const onboardingDone = useAppSelector((s) => s.settings.onboardingDone);
  const { colors, isDark } = useTheme();
  const navTheme = useMemo(() => buildNavTheme(colors, isDark), [colors, isDark]);

  useEffect(() => {
    dispatch(loadDeviceSettings());
    dispatch(restoreSession());
  }, [dispatch]);

  if (status === 'restoring' || !settingsReady) return <Splash />;

  return (
    <NavigationContainer theme={navTheme}>
      {status === 'signedIn' ? (
        // Auth flow is a separate tree: once signed out these screens do not exist,
        // so "back" can never return into the app.
        <AppStack.Navigator screenOptions={noHeader}>
          <AppStack.Screen name="Tabs" component={TabsScreen} />
          <AppStack.Screen
            name="NoteEditor"
            component={NoteEditorScreen}
            options={{ presentation: 'modal', animation: 'slide_from_bottom' }}
          />
          <AppStack.Screen
            name="Compare"
            component={CompareScreen}
            options={{ presentation: 'modal', animation: 'slide_from_bottom' }}
          />
          <AppStack.Screen
            name="EditProfile"
            component={EditProfileScreen}
            options={{ presentation: 'modal', animation: 'slide_from_bottom' }}
          />
        </AppStack.Navigator>
      ) : (
        <AuthStack.Navigator screenOptions={{ ...noHeader, animation: 'fade' }}>
          {/* Conditional screen: once onboarding is done it unmounts and Login shows. */}
          {!onboardingDone ? <AuthStack.Screen name="Onboarding" component={OnboardingScreen} /> : null}
          <AuthStack.Screen name="Login" component={LoginScreen} />
          <AuthStack.Screen name="Register" component={RegisterScreen} options={{ animation: 'slide_from_right' }} />
        </AuthStack.Navigator>
      )}
    </NavigationContainer>
  );
}

const useStyles = createThemedStyles((colors) => ({
  splash: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, backgroundColor: colors.bg },
  tabBar: { borderTopColor: colors.border, backgroundColor: colors.surface },
  badge: { backgroundColor: colors.accent, color: colors.textOnPrimary, fontSize: 11 },
}));
