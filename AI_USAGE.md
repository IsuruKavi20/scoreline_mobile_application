# AI Usage

AI tool used: **Claude (Claude Code)**. I used it as a coding assistant alongside my own work. The sections below show which parts I did myself and which parts the AI helped with.

## What I did myself

- Chose the app idea (sports teams with personal notes and photos) and decided which features to include from the assignment brief.
- Ran the app on my device / emulator, tested each screen, and reported bugs and problems back to the AI to fix.
- Reviewed the generated code and asked for changes when something did not match what I wanted.
- Decided on the final look and behaviour of the app (screens, navigation flow, what to keep or remove).
- Edited parts of the code by hand when I wanted small changes or fixes.

## What the AI helped with

- **Planning:** turning the brief into a feature list, folder structure, navigation tree and commit order.
- **Research:** checking the Expo SDK 58 docs (`expo-secure-store`, `expo-image-picker`, `expo-file-system`), the ESLint flat config and the `jest-expo` setup.
- **Code:** much of the first versions of the screens, shared UI components, Redux slices, RTK Query API and Zod schemas.
- **Tests:** writing unit and component tests for reducers, schemas and the session logic.
- **Documentation:** drafting the README and this file.

## Problems found and fixed during development

These came up while testing, and the code was changed to fix them:

1. **API key:** the free TheSportsDB key `3` was disabled, so the app was switched to the test key `123`. That key returns at most 10 teams per league, which is why league chips are used instead of infinite scroll.
2. **Lint error with animation refs:** `useRef(new Animated.Value(1)).current` was flagged by ESLint, so it was replaced with `useState(() => new Animated.Value(1))`.
3. **Jest with ESM packages:** `immer` and `@reduxjs/toolkit` had to be added to `transformIgnorePatterns`, and the tests were updated for the async `render` in React Native Testing Library v14.
4. **Deleting a favourite left its note behind:** a confirmation dialog was added, and the note and photo are now deleted together.
5. **Theme reset on sign-out:** the theme and "onboarding seen" settings were moved into a separate device-level slice so they stay after logout.
6. **Reanimated crashed the tests:** the official mock was replaced with a small custom mock in `jest.setup.ts`.

## Reflection

The AI made the work much faster, especially for setup, boilerplate and tests. But the code still had to be run and checked, and several problems above only showed up when the app was tested.

Through this project I learned how a React Native app is structured: navigation, Redux state, secure storage and API calls. I also learned that AI-generated code always has to be tested, because several bugs only appeared when I ran the app.
