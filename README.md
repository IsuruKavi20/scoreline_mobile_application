# Scoreline — Sports Discovery App

IN3210 Mobile Applications Development · Assignment 2
Index **234244M**: last digit **4** → *Sports* domain, second-last digit **4** → *Personal notes & photos* twist.

Scoreline lets you sign in, browse football, basketball and American-football teams by league, open a team's details, save favourites and attach a **personal note and photo** to any favourite.

**Features at a glance**
- Three **onboarding slides** on first launch (shown once per install).
- Sporty login and registration, with a one-tap demo-account fill.
- Home: browse by league with chips, or use the **debounced live team search**. It includes pull-to-refresh, skeleton loaders, and error and empty states.
- Team details: a hero image and three tabs: **Overview**, **Matches** (next fixture and last result with WIN/LOSS/DRAW) and **Squad** (players with photo, position and age). Tap a player for a **player profile** (photo, nation, age, height, bio).
- Favourites: sort by **Recent / A–Z / League**, filter to teams **with notes**, **swipe left to remove** (Reanimated), **Undo** right after removing a team, and **Head to head**: compare two favourites side by side.
- Twist: a personal note and a camera or gallery photo on any favourite.
- Profile:
  - **Edit profile** (name, bio, avatar)
  - **Preferences** (home league, **Light / Dark / System appearance**, haptic feedback)
  - Security status
  - **Clear my data** on this device
  - Sign out

## Demo video

[Watch the demo video (docs/demo.mp4)](docs/demo.mp4)

GitHub repository: <https://github.com/IsuruKavi20/scoreline_mobile_application>

## Screenshots

| Login | Home | Team matches | Team squad |
|---|---|---|---|
| <img src="docs/screenshots/login.jpg" width="200" /> | <img src="docs/screenshots/home.jpg" width="200" /> | <img src="docs/screenshots/details.jpg" width="200" /> | <img src="docs/screenshots/squad.jpg" width="200" /> |

| Favourites | Note & photo (twist) | Profile | Edit profile |
|---|---|---|---|
| <img src="docs/screenshots/favourites.jpg" width="200" /> | <img src="docs/screenshots/note.jpg" width="200" /> | <img src="docs/screenshots/profile.jpg" width="200" /> | <img src="docs/screenshots/edit-profile.jpg" width="200" /> |

## Setup

Requirements: Node 20+ and either the **Expo Go** app on a phone or an Android emulator / iOS simulator.

```bash
npm install
npm start            # then scan the QR code with Expo Go, or press "a" for Android
```

Demo login (DummyJSON public test user): **`emilys` / `emilyspass`**.
Registration calls `POST /users/add`, which DummyJSON *simulates*. The new user is not stored, so after signing up you are sent to the login screen with the username pre-filled and a message explaining this.

| Script | What it does |
|---|---|
| `npm run lint` | ESLint (`eslint-config-expo` + `no-console` as an error) |
| `npm run typecheck` | `tsc --noEmit` in strict mode |
| `npm test` | Jest unit tests and React Native Testing Library component tests |
| `npm run test:coverage` | Tests with a coverage report |

## Tech stack

| Concern | Library | Where |
|---|---|---|
| Framework | Expo SDK 58, React Native 0.88, TypeScript (strict) | whole app |
| Navigation | React Navigation 7 (native-stack + bottom-tabs) | `src/navigation/` |
| State | Redux Toolkit | `src/store/`, `*Slice.ts` |
| Async / API | RTK Query (2 APIs) + `createAsyncThunk` for session flows | `features/auth/authApi.ts`, `features/teams/sportsApi.ts`, `store/session.ts` |
| Forms | react-hook-form + Zod | `features/auth/schemas.ts`, `features/auth/screens/` |
| Secure storage | `expo-secure-store` (iOS Keychain / Android Keystore) | `lib/secureSession.ts` |
| Persistence | AsyncStorage (favourites and notes, scoped per user) | `lib/storage.ts`, `store/listeners.ts` |
| Photos | `expo-image-picker` + `expo-file-system` | `features/notes/photoService.ts` |
| Images and icons | `expo-image`, Feather (`@expo/vector-icons`) for **every** icon | components |
| Testing | Jest (`jest-expo`) + React Native Testing Library | `src/__tests__/` |

APIs:
- [TheSportsDB](https://www.thesportsdb.com/free_sports_api) with the free test key `123`. The old key `3` has been permanently disabled. Endpoints used: `search_all_teams.php?l=` and `lookupteam.php?id=`.
- [DummyJSON](https://dummyjson.com/docs/auth) for authentication: `/auth/login`, `/auth/me`, `/users/add`.

## Architecture

```
App.tsx                      Providers: Redux → SafeArea → RootNavigator
src/
  config/env.ts              HTTPS base URLs and limits (note length, session TTL)
  theme/tokens.ts            ALL colours, spacing, radii, typography, sizes (touch = 48)
  lib/                       Framework-free helpers: secureSession, storage, sanitize, logger, haptics
  components/                Shared UI: Button, IconButton, TextField, StateView, Skeleton, Banner…
  navigation/                types.ts (typed ParamLists) + RootNavigator.tsx
  store/                     configureStore, typed hooks, session thunks, persistence listeners
  features/
    auth/                    authApi, authSlice, schemas, Login/Register screens
    teams/                   sportsApi, mapTeam (DTO → safe model), Home/Details screens, cards, chips
    favourites/              favouritesSlice, FavouriteButton, Favourites screen
    notes/                   notesSlice, photoService, noteValidation, NoteEditor screen, NoteSection
    profile/                 Profile screen with stats and sign-out
  __tests__/                 Unit and component tests
```

Navigation tree:

```
signed out ─ AuthStack: Login ⇄ Register
signed in  ─ AppStack ─ Tabs ─ HomeTab (stack): Home → TeamDetails {teamId}
                      │      ├ FavouritesTab (stack): Favourites → TeamDetails {teamId}
                      │      └ ProfileTab
                      └ NoteEditor {teamId, teamName}   (modal)
```

The data flow is one-directional: **screens → hooks (RTK Query, `useAppSelector`) → store → API/storage modules**. Screens never call `fetch`, AsyncStorage or SecureStore directly.

## State management choice

**Redux Toolkit + RTK Query, with a few `createAsyncThunk`s.**

- **RTK Query** owns *server state* (team lists, team details, auth endpoints). It provides caching (5 minutes for teams), request de-duplication, `isLoading` / `isFetching` / `isError` flags for the loading, error and empty states, and `refetch` for retry and pull-to-refresh. Hand-written thunks would need reducers for all of that.
- **Slices** hold *client state* that RTK Query should not own: `auth` (status, user, in-memory token), `favourites` and `notes`.
- **`createAsyncThunk`** is used only where a flow coordinates several systems at once. `signIn`, `restoreSession` and `signOut` touch the keystore, the API, AsyncStorage and several slices together, so putting them in one thunk keeps the sequence readable and testable.
- **Listener middleware** persists favourites and notes after they change. Reducers stay pure, and persistence is a separate side effect.

## Key decisions

1. **Two RTK Query APIs instead of one.** DummyJSON and TheSportsDB have different hosts, lifetimes and security needs. Only `authApi` attaches the `Authorization` header, so the token is never sent to a third-party sports API. Only `authApi` reacts to `401` by signing the user out. On logout both caches are reset with `resetApiState()`, so no previous user's data stays in memory.

2. **The token lives only in the keystore, and the server stays the source of truth.** The token goes into `expo-secure-store` with `WHEN_UNLOCKED_THIS_DEVICE_ONLY`, so it is encrypted at rest and is not migrated to backups or other devices. It is never written to AsyncStorage, and a test enforces this. On launch the app does **not** trust a cached profile: it checks the stored expiry, then calls `/auth/me` with the token. An expired or rejected token is wiped and the user sees "Your session has expired".

3. **Favourites and notes are scoped to the user and validated with Zod when read back.** Storage keys include the user id (`@scoreline/favourites/v1/<userId>`), so two accounts on the same phone never see each other's data. Data read back from AsyncStorage is treated as untrusted and parsed with Zod; corrupt data falls back to empty instead of crashing. A favourite is saved as a small snapshot (id, name, league, badge), so the Favourites tab renders instantly without a network call.

4. **How the twist (notes & photos) works.**
   - **Permissions:** the editor asks for camera or gallery permission **only when the user taps the button** (least privilege). There are three outcomes:
     - granted: the photo is picked
     - denied: an explanation and a *Try again* button
     - permanently blocked (`canAskAgain === false`): an explanation and an *Open Settings* button
   - **Saving a photo:**
     - The picked image sits in a temporary cache, so on save it is **copied into the app's private document directory** (`notes/<userId>/<teamId>-<time>.jpg`) using the new `File` / `Directory` API of `expo-file-system`.
     - Only the `file://` URI and the text go into Redux, and from there into AsyncStorage.
     - EXIF data (including GPS) is not requested, so location never leaves the photo.
   - **Editing and deleting:** replacing or removing a photo deletes the old file. Deleting only runs inside the notes folder, so a forged URI cannot remove other files.
   - **Unfavouriting:** removing a favourite that has a note asks for confirmation first, because the note and photo are deleted too.
   - **Missing files:** if the file is gone (for example after a reinstall), the text still shows and the broken image is skipped.

5. **Sanitising API data at the boundary.** `mapTeam` converts every raw TheSportsDB row into a `Team` before the UI sees it:
   - HTML is stripped.
   - Image URLs must be `https://`. Insecure or `javascript:` URLs are dropped.
   - Website domains are upgraded to `https`.
   - Colours must match `#RRGGBB`.
   - The team id must be numeric. It is validated before `lookupteam` is even called, which protects the request from path or query injection.

6. **Theme as data, not as constants.** Colours live in two palettes with identical keys (`src/theme/palettes.ts`). Components build styles with `createThemedStyles((colors) => …)`, which creates one `StyleSheet` per palette and caches it, so switching theme costs one rebuild and normal renders allocate nothing. The theme choice and the "onboarding seen" flag are **device settings**, not user data, so they live in their own slice and key (`@scoreline/device/v1`). That way the login screen already follows the chosen theme and onboarding is not shown again after sign-out.

7. **Feature-based folders.** Each feature (auth, teams, favourites, notes, profile, compare, onboarding, settings) owns its API, slice, schemas, components and screens. Shared building blocks live in `components/`, `lib/` and `theme/`. Changing a feature means touching one folder, and the pure modules (`schemas`, `mapTeam`, slices, `noteValidation`) can be tested without React.

## Security summary (mapped to the lecture's CIA triad)

| Area | What the app does |
|---|---|
| Confidentiality: data at rest | Token in Keychain / Keystore only. `android.allowBackup: false`. Photos stay in the private app sandbox. |
| Confidentiality: data in transit | HTTPS-only base URLs and image URLs. The token is only sent to DummyJSON. |
| Integrity | Zod validation of every form, of persisted JSON and of the session blob. API strings are sanitised. Team ids are validated. Note text has control characters stripped and a 280-character limit. |
| Availability | Cached queries, retry buttons, pull-to-refresh. Favourites and notes work offline from local storage. |
| Authentication | Session expiry is enforced on the client and by the server. A `401` triggers a full sign-out. Logout clears the keystore, both API caches and all user slices. |
| Least privilege | Camera and photos are requested only when needed, with clear usage strings. Microphone is blocked. No location. |
| Error hygiene | Generic login errors ("Incorrect username or password"). No stack traces in the UI. A dev-only logger redacts `token` and `password` keys. `no-console` is a lint error. |

**Limitations:**
- DummyJSON's refresh token is not used, so when the session expires (60 minutes) the user signs in again.
- The TheSportsDB free key returns at most 10 teams per league.
- Registration is simulated by DummyJSON.

## UX notes

Lecture UI principles applied:

- **Clarity:** one primary action per screen and a strong type scale.
- **Consistency:** shared Button, Card and StateView components, tokens, and Feather icons everywhere.
- **Feedback:**
  - skeleton loaders
  - pull-to-refresh
  - button spinners
  - haptics on favourite and save
  - an animated heart
- **Simplicity:** league chips instead of a search form.
- **Affordance:** pressed states, chevrons, a filled heart, and dashed photo placeholders.

Accessibility and layout:

- Every control is at least 48 dp and has an `accessibilityRole` and label.
- Chips and tabs expose `selected` state.
- Skeletons respect *Reduce motion*.
- Layouts are capped at a readable width and switch Home to two columns on tablets (≥ 600 dp).

## Testing

`npm test` runs **43 tests in 8 suites**:

- `schemas.test.ts`: login and register validation rules, note validation.
- `favouritesSlice.test.ts`: reducer toggling, ordering, immutability, hydrate and reset.
- `sanitize.test.ts`: URL, colour and HTML sanitising, DTO → Team mapping, de-duplication.
- `session.test.ts`: the token goes to SecureStore and never to AsyncStorage; sign-out wipes everything; an expired session is rejected; restore validates with `/auth/me`.
- `features.test.ts`: match and squad mapping, match result logic, favourites sorting, profile reducer and schema repair.
- `compare.test.ts`: head-to-head edges (older club, better last result), missing data.
- `settings.test.ts`: theme/onboarding reducer, schema repair, the runtime-only `hydrated` flag is never persisted.
- `components.test.tsx` (**bonus**, React Native Testing Library):
  - StateView retry
  - password show and hide
  - the TeamCard favourite toggle updates the store and the accessibility label
  - the empty login form shows errors without any network call

## Bonus feature

All three suggested bonus items are implemented:

1. **Dark mode toggle that persists** (Profile → Appearance: System / Light / Dark). Saved on the device and applied before sign-in.
2. **Reanimated interactions:** swipe-to-remove on favourites (`ReanimatedSwipeable`, the remove icon scales in with the drag on the UI thread) and a spring "pop" plus ring burst on the heart. Both respect *Reduce motion*.
3. **RNTL component tests** (`src/__tests__/components.test.tsx`), in addition to the required unit tests.
