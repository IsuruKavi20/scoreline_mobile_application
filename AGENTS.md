This is an Expo SDK 58 / React Native app (IN3210 Assignment 2 — "Scoreline").

- Navigation uses **React Navigation 7** (typed ParamLists in `src/navigation/types.ts`), as the assignment brief and lectures require — not Expo Router.
- Feature-based folders under `src/features/*`; design tokens only in `src/theme/tokens.ts`; Feather icons only.
- Tokens go in `expo-secure-store` only (`src/lib/secureSession.ts`), never AsyncStorage.
- Always install native deps with `npx expo install <pkg>`.
- Before finishing: `npm run typecheck`, `npm run lint`, `npm test`.
- Expo docs for this SDK: https://docs.expo.dev/versions/v58.0.0/
