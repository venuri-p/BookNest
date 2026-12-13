# AGENTS.md

## 📚 Project Overview

BookNest is a cross-platform mobile application built with **React Native, Expo, and TypeScript**. It helps users discover books, explore book details, manage favourites, and access previously loaded content while offline.

The project follows an **offline-first** approach.

### Main Technologies

- React Native with Expo
- TypeScript
- React Navigation
- Redux Toolkit and RTK Query
- Open Library API
- DummyJSON Authentication API
- Expo SecureStore
- AsyncStorage
- React Hook Form and Zod
- Jest

---

## 🏗️ Project Architecture

Follow the existing feature-based folder structure.

```text
src/
├── api/
│   ├── baseApi.ts
│   └── booksApi.ts
│
├── app/
│   ├── hooks.ts
│   ├── store.ts
│   └── persistance.ts
│
├── components/
│   ├── splash/
│   └── ui/
│
├── features/
│   ├── auth/
│   │   ├── api/
│   │   ├── components/
│   │   ├── screens/
│   │   ├── storage/
│   │   ├── validation/
│   │   ├── AuthBootstrap.tsx
│   │   ├── authSlice.ts
│   │   └── types.ts
│   │
│   ├── books/
│   │   ├── components/
│   │   ├── screens/
│   │   ├── books.types.ts
│   │   └── booksSlice.ts
│   │
│   ├── favourites/
│   │   ├── screens/
│   │   └── favouriteSlice.ts
│   │
│   └── offline/
│       ├── components/
│       └── useConnectivity.ts
│
├── navigation/
│   ├── AuthNavigator.tsx
│   ├── HomeNavigator.tsx
│   ├── MainTabNavigator.tsx
│   ├── RootNavigator.tsx
│   └── types.ts
│
├── services/
│   └── storage.ts
│
└── theme/
    ├── ThemeContext.tsx
    ├── colors.ts
    ├── palettes.ts
    ├── spacing.ts
    └── typography.ts
```

### Architecture Rules

- Keep code organized by feature.
- Keep API logic separate from UI components.
- Keep reusable UI components inside the appropriate shared components folder.
- Keep navigation configuration inside `src/navigation/`.
- Keep application-wide state configuration inside `src/app/`.
- Keep theme values centralized inside `src/theme/`.
- Avoid placing unrelated business logic inside screen components.

---

## 🧭 Navigation Guidelines

**Use React Navigation. Do not introduce Expo Router.**

The application currently uses:

- Native Stack Navigator
- Bottom Tab Navigator
- Separate authentication and main application flows

When modifying navigation:

1. Preserve the existing navigation architecture.
2. Define and maintain TypeScript route parameter types in `src/navigation/types.ts`.
3. Pass only the required identifiers between screens.
4. The Book Details screen should receive a book ID and load its own details rather than relying on the complete book object passed from another screen.
5. Avoid duplicating navigation logic inside feature components.

---

## 🗃️ State Management

Use the existing Redux Toolkit architecture.

### Redux Toolkit

Use Redux slices for application state such as:

- Authentication state
- Book cache and reading-related state
- Favourite books

Use the existing typed Redux hooks from `src/app/hooks.ts`.

### RTK Query

Use RTK Query for API communication and server data fetching.

Existing API modules include:

- `src/api/booksApi.ts`
- `src/features/auth/api/authApi.ts`

When adding endpoints, follow the existing endpoint definitions, response transformations, and TypeScript types.

Avoid adding another state-management library without a clear requirement.

---

## 🌐 API Integration

### Open Library

Use Open Library for book discovery and book information.

Base URL:

`https://openlibrary.org`

Existing endpoints include:

- `/search.json` – Search for books.
- `/works/{id}.json` – Retrieve book details.

Follow the existing response transformation approach in `booksApi.ts`.

Always handle:

- Loading states
- API errors
- Empty search results
- Missing optional fields
- Network failures

Do not assume that API responses always contain complete book information.

### DummyJSON

Use DummyJSON for authentication.

Base URL:

`https://dummyjson.com`

Existing authentication operations include:

- `/auth/login`
- `/users/add`
- `/auth/me`
- `/auth/refresh`

Preserve the current authentication flow and response types when modifying authentication functionality.

---

## 📶 Offline-First Requirements

Offline-first functionality is a core feature of BookNest.

When modifying offline-related functionality:

- Use the existing connectivity hook in `src/features/offline/useConnectivity.ts`.
- Preserve the offline banner component.
- Persist loaded book data and favourites.
- Restore cached data when the application starts.
- Keep previously loaded content available without an internet connection.
- Handle failed API requests without unnecessarily removing locally cached data.
- Refresh data when connectivity returns, following the existing implementation.

### Storage Responsibilities

| Data | Storage |
|---|---|
| Authentication session and tokens | Expo SecureStore |
| Book cache | AsyncStorage |
| Favourite books | AsyncStorage |

**Important security rule:** Never store authentication tokens in AsyncStorage. Use Expo SecureStore for sensitive session information. Never log passwords, tokens, or other sensitive authentication data.

When modifying persistence, maintain compatibility between the Redux state and the existing storage implementation.

---

## 🎨 UI and Styling Guidelines

- Use React Native components rather than web-specific HTML elements.
- Follow the existing visual design of BookNest.
- Reuse existing UI components whenever possible.
- Use centralized theme tokens for colours, spacing, and typography.
- Use Feather icons through the existing Expo vector icons dependency.
- Maintain consistent spacing, typography, and component styling.
- Support different mobile screen sizes.
- Ensure interactive elements have accessible touch areas.
- Include appropriate loading, error, empty, and offline states.

Avoid introducing hardcoded design values when an existing theme token is available.

---

## 📝 Form Validation

Use the existing React Hook Form and Zod validation approach.

- Keep validation schemas inside the relevant feature's `validation/` directory.
- Provide clear and understandable validation messages.
- Avoid duplicating validation rules between screens.
- Preserve existing form behaviour when modifying authentication screens.

---

## 💻 TypeScript and Code Quality

- Use TypeScript for application code.
- Avoid `any` unless there is a strong technical reason.
- Define reusable interfaces and types where appropriate.
- Prefer clear and descriptive variable and function names.
- Keep components focused on a single responsibility.
- Avoid unnecessary dependencies.
- Remove unused imports and variables.
- Handle asynchronous operations and errors properly.

Follow the existing ESLint and Prettier configuration.

---

## 🧪 Testing

Use Jest for automated tests.

Existing tests are located inside `__tests__/`.

When implementing a feature:

- Add tests for important behaviour.
- Test validation rules and state updates where relevant.
- Test loading, error, and empty states when appropriate.
- Test persistence and authentication behaviour when modifying those areas.
- Do not remove existing tests simply to make a test suite pass.

Run the relevant tests after making changes.

---

## ⚙️ Development Commands

This repository uses npm and includes a `package-lock.json`.

Install dependencies:

```bash
npm install
```

Start the Expo development server:

```bash
npm start
```

Run on Android:

```bash
npm run android
```

Run on iOS:

```bash
npm run ios
```

Run linting:

```bash
npm run lint
```

Run TypeScript checks:

```bash
npm run typecheck
```

Run tests:

```bash
npm test
```

Check formatting:

```bash
npm run format:check
```

Before considering a task complete, run the relevant tests, linting, and TypeScript checks.

---

## 📦 Expo and React Native Guidelines

The project uses Expo SDK 58.

Before introducing or modifying Expo or React Native APIs:

1. Check the installed versions in `package.json`.
2. Consult the matching version of the official Expo documentation.
3. Prefer Expo-compatible packages.
4. Use `npx expo install <package>` when installing Expo-compatible dependencies.
5. Avoid manually modifying generated native project files.

If a new native dependency requires a development build, explain that requirement before assuming Expo Go will support it.

---

## 🚫 Important Restrictions

- Do not replace React Navigation with Expo Router.
- Do not replace Redux Toolkit with another state-management library.
- Do not move authentication tokens into AsyncStorage.
- Do not remove offline-first functionality.
- Do not bypass existing validation rules.
- Do not duplicate API logic inside UI components.
- Do not introduce unnecessary dependencies.
- Do not make large architectural changes for small feature requests.
- Do not change unrelated functionality when fixing a specific issue.
- Do not invent API response fields or assume missing data exists.

---

## 🤖 Instructions for AI Coding Agents

Before making changes:

1. Inspect the relevant existing files.
2. Understand how the feature currently works.
3. Follow the existing architecture and coding conventions.
4. Identify related components, state, API endpoints, and storage logic.
5. Make the smallest appropriate change.

After making changes:

1. Review the modified files.
2. Check for TypeScript errors.
3. Run relevant tests.
4. Run linting.
5. Explain what changed and why.
6. Mention any checks that could not be completed.

**Most importantly:** Preserve the existing BookNest architecture and behaviour. Prioritize maintainability, readability, mobile performance, offline reliability, and compatibility with the assignment requirements.