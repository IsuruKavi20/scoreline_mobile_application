# AI Usage

AI tool used: **Claude (Claude Code)**, used as a pair-programmer. I reviewed, ran and tested every file before committing it.

## What AI was used for

- **Planning.** Turning the assignment brief into a feature-by-feature plan: folder structure, navigation tree, slice design and commit order.
- **Research.** Checking the Expo SDK 58 docs for `expo-secure-store`, `expo-image-picker` (the new `mediaTypes: ['images']` array form) and the new `File` / `Directory` API in `expo-file-system`, plus the ESLint flat config and `jest-expo` setup.
- **Boilerplate.** First drafts of the shared UI components, the RTK Query API definitions and the Zod schemas.
- **Tests.** Suggesting test cases for the reducers, schemas, sanitiser and session thunks.
- **Documentation.** Drafting the README structure.

## Cases where I corrected or changed the AI output

1. **The TheSportsDB API key.** The first draft used the well-known free key `3`. When I tested the endpoint with `curl`, it returned *"The old '3' Free Sports API key is permanently disabled, please use the new test key 123"*. I changed the base URL to key `123` and noted in the README that this key returns at most 10 teams per league. That limit is why I used league chips rather than infinite scroll.

2. **Refs read during render.** The draft created animation values with `useRef(new Animated.Value(1)).current`. ESLint (`react-hooks/refs`) flagged this as reading a ref during render. I replaced it with `useState(() => new Animated.Value(1))`, which creates the value once and is allowed during render.

3. **Typing the dispatch helper.** A helper that loaded the favourites and notes took a loosely typed `dispatch: (a: unknown) => unknown` parameter. That did not type-check against `ThunkDispatch`. I changed it to return the actions so the thunk dispatches them itself (`loadUserData`), which also makes it easier to test.

4. **Jest with ESM packages.** The suggested `transformIgnorePatterns` from the Expo docs did not cover `immer` and `@reduxjs/toolkit`, which ship ESM. I added them to the pattern. React Native Testing Library v14 also made `render` and `fireEvent` async, so I updated the component tests to `await` them.

5. **Deleting a favourite that has a note.** At first, removing a favourite left its note and photo behind in storage. I added a confirmation dialog: "Your note and photo will also be deleted". On confirm, both the note and the photo file are removed, and file deletion is limited to the app's own notes folder.
