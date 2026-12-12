import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type {
  CompositeScreenProps,
  NavigatorScreenParams,
} from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

export type AuthStackParamList = {
  Onboarding: undefined;
  Login: { registeredUsername?: string } | undefined;
  Register: undefined;
};

/** Details only ever receives an id — it loads its own data. */
export type HomeStackParamList = {
  Home: undefined;
  TeamDetails: { teamId: string };
  PlayerDetails: { playerId: string };
};

export type FavouritesStackParamList = {
  Favourites: undefined;
  TeamDetails: { teamId: string };
  PlayerDetails: { playerId: string };
};

export type AppTabParamList = {
  HomeTab: NavigatorScreenParams<HomeStackParamList>;
  FavouritesTab: NavigatorScreenParams<FavouritesStackParamList>;
  ProfileTab: undefined;
};

export type AppStackParamList = {
  Tabs: NavigatorScreenParams<AppTabParamList>;
  NoteEditor: { teamId: string; teamName: string };
  EditProfile: undefined;
  Compare: { firstId?: string } | undefined;
};

export type AuthScreenProps<T extends keyof AuthStackParamList> = NativeStackScreenProps<
  AuthStackParamList,
  T
>;

export type HomeScreenProps<T extends keyof HomeStackParamList> = CompositeScreenProps<
  NativeStackScreenProps<HomeStackParamList, T>,
  CompositeScreenProps<
    BottomTabScreenProps<AppTabParamList>,
    NativeStackScreenProps<AppStackParamList>
  >
>;

export type FavouritesScreenProps<T extends keyof FavouritesStackParamList> = CompositeScreenProps<
  NativeStackScreenProps<FavouritesStackParamList, T>,
  CompositeScreenProps<
    BottomTabScreenProps<AppTabParamList>,
    NativeStackScreenProps<AppStackParamList>
  >
>;

export type AppStackScreenProps<T extends keyof AppStackParamList> = NativeStackScreenProps<
  AppStackParamList,
  T
>;

/** Details is mounted in both Home and Favourites stacks with identical params. */
export type PlayerDetailsProps = HomeScreenProps<'PlayerDetails'> | FavouritesScreenProps<'PlayerDetails'>;

export type TeamDetailsProps = HomeScreenProps<'TeamDetails'> | FavouritesScreenProps<'TeamDetails'>;
