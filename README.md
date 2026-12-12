# 📚 BookNest – Discover Your Next Favourite Read

BookNest is a cross-platform mobile application built with **React Native, Expo, and TypeScript**. It helps readers discover books, explore book details, and create their own collection of favourite reads.

Powered by the Open Library API, BookNest provides an enjoyable book discovery experience with search, genre-based browsing, and personalized reading lists.

BookNest allows users to access previously loaded books and saved favourites even without an internet connection.

---

## ✨ Features

### 🔐 Authentication
- User registration and login.
- Form validation using React Hook Form and Zod.
- Secure authentication token storage.
- Session restoration.
- Guest access to explore books.

### 🔎 Discover Books
- Browse books from Open Library.
- Search by book title or author.
- Explore different genres.
- Discover featured and recommended books.
- View book covers, authors, and publication years.

### 📖 Book Details
- Explore detailed book information.
- View descriptions and subjects.
- Discover more about selected books.
- Easily add or remove books from favourites.

### ❤️ My Favourites
- Save favourite books to a personal reading list.
- Remove books whenever needed.
- Access saved books from the Favourites section.
- Keep favourite books available across application restarts.

### 📡 Offline-first Experience
- Access previously loaded books without internet connectivity.
- View saved favourite books while offline.
- Automatically detect network connectivity changes.
- Display an offline notification.
- Preserve locally cached data using AsyncStorage.

---

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| ⚛️ React Native | Mobile application development |
| 🚀 Expo | Development environment and tooling |
| 📘 TypeScript | Type-safe development |
| 🧭 React Navigation | Screen navigation |
| 🔄 Redux Toolkit | Global state management |
| 🌐 RTK Query | API communication and data fetching |
| 📚 Open Library API | Book discovery and information |
| 🔑 DummyJSON API | Authentication |
| 🔒 Expo SecureStore | Secure session storage |
| 💾 AsyncStorage | Local data persistence |
| 📡 NetInfo | Network connectivity monitoring |
| 📝 React Hook Form | Form management |
| ✅ Zod | Form validation |
| 🧪 Jest | Application testing |
| 🎨 Feather Icons | Application icons |

---

## 🌐 APIs & External Services

### 📚 Open Library API

Used to retrieve book information, including titles, authors, cover images, publication years, descriptions, and subjects.

**Base URL:** `https://openlibrary.org`

Main endpoints:

- `/search.json` – Search for books.
- `/works/{id}.json` – Retrieve individual book details.

Documentation: [Open Library API](https://openlibrary.org/developers/api)

### 🔐 DummyJSON API

Used for authentication-related operations and simulated user registration.

**Base URL:** `https://dummyjson.com`

Main endpoints:

- `/auth/login` – User authentication.
- `/auth/me` – Retrieve authenticated user information.
- `/auth/refresh` – Refresh authentication sessions.
- `/users/add` – Simulate user registration.

Documentation: [DummyJSON API](https://dummyjson.com/docs)

---

## 🏗️ Project Architecture

BookNest follows a **feature-based architecture**, organizing related screens, components, and state management logic into separate modules.

```text
BookNest/
│
├── src/
│   ├── api/
│   │   ├── baseApi.ts
│   │   └── booksApi.ts
│   │
│   ├── app/
│   │   ├── hooks.ts
│   │   ├── store.ts
│   │   └── persistance.ts
│   │
│   ├── components/
│   │   ├── splash/
│   │   └── ui/
│   │
│   ├── features/
│   │   ├── auth/
│   │   ├── books/
│   │   ├── favourites/
│   │   └── offline/
│   │
│   ├── navigation/
│   ├── screens/
│   ├── services/
│   └── theme/
│
├── __tests__/
├── App.tsx
├── package.json
└── README.md
```

### 📂 Main Modules

| Module | Responsibility |
|---|---|
| `api` | API configuration and communication |
| `app` | Redux store, hooks and persistence initialization |
| `components` | Reusable UI components |
| `features/auth` | Authentication and session management |
| `features/books` | Book discovery and details |
| `features/favourites` | Favourite books management |
| `features/offline` | Connectivity monitoring and offline UI |
| `navigation` | Application navigation |
| `services` | Local storage services |
| `theme` | Colours, spacing and typography |
| `__tests__` | Application tests |

---

## 🔄 State Management

BookNest uses **Redux Toolkit and RTK Query** for centralized state management.

The Redux store contains separate slices for different application features:

- 🔐 **authSlice:** Manages authentication status and user information.
- 📚 **booksSlice:** Manages cached books and book details.
- ❤️ **favouriteSlice:** Manages the user's favourite books.

RTK Query handles API requests and asynchronous data fetching.

For local persistence:

- **AsyncStorage** stores cached books and favourites.
- **Expo SecureStore** stores authentication session information.

This separation keeps application data organized and makes it easier to maintain.

---

## 📡 Offline-first Implementation

One of the main goals of BookNest is to provide a useful reading discovery experience even when an internet connection is unavailable.

### How it works

1. 🌐 When online, the application retrieves books from Open Library.
2. 💾 Previously loaded books are saved locally.
3. ❤️ Favourite books are also persisted locally.
4. 📡 NetInfo monitors the device's connectivity.
5. 📴 When offline, the application displays an offline banner and uses locally cached information.
6. 🔄 When connectivity returns, the application can retrieve updated book information.

**Technologies used:** NetInfo, Redux Toolkit and AsyncStorage.

---

## 🚀 Getting Started

Follow these steps to run BookNest locally.

### 📋 Prerequisites

Make sure you have installed:

- [Node.js](https://nodejs.org/)
- npm
- [Git](https://git-scm.com/)
- [Expo Go](https://expo.dev/go) (for physical device testing)
- Android Studio (optional, for Android emulator testing)

### 1️⃣ Clone the Repository

```bash
git clone https://github.com/venuri-p/BookNest.git
```

### 2️⃣ Navigate to the Project

```bash
cd BookNest
```

### 3️⃣ Install Dependencies

```bash
npm install
```

### 4️⃣ Start the Application

```bash
npx expo start
```

Scan the generated QR code using Expo Go to run the application on your mobile device.

Alternatively, launch the Android emulator:

```bash
npx expo start --android
```

---

## 🧪 Running Tests

BookNest uses Jest to test important application functionality.

Run the following command:

```bash
npm test
```

The test suite covers:

- 🔐 Authentication screens and form validation.
- 📚 Book discovery and book details.
- ❤️ Favourites management.
- 🧭 Screen navigation interactions.
- 🔄 Authentication-related functionality.

---

## 📱 Application Screenshots

Here are some glimpses of the BookNest experience.

### 🔐 Login Screen

![Login Screen](docs/screenshots/login.png)

### 🏠 Home Screen

![Home Screen](docs/screenshots/home.png)

### 📖 Book Details

![Book Details](docs/screenshots/details.png)

### ❤️ My Favourites

![Favourites](docs/screenshots/favourites.png)

### 📡 Offline-first Experience

![Offline Experience](docs/screenshots/offline.png)

> 📌 Add your actual application screenshots to `docs/screenshots/` using the filenames above.

---

## 💡 Key Technical Decisions

### 1. ⚛️ Choosing React Native with Expo

React Native with Expo was selected to simplify cross-platform mobile development. Expo also provides convenient access to native device functionality through its modules.

### 2. 🔄 Choosing Redux Toolkit and RTK Query

Redux Toolkit provides centralized state management, while RTK Query simplifies API communication and asynchronous data fetching.

Separating authentication, books, and favourites into individual slices improves code organization and maintainability.

### 3. 🏗️ Feature-based Architecture

A feature-based structure was chosen to keep related components, screens, and business logic together.

This makes the application easier to understand, test, maintain, and extend.

### 4. 🔒 Separating Secure Storage and Local Persistence

Different storage solutions were selected based on the type of information being stored.

- Expo SecureStore is used for sensitive authentication session information.
- AsyncStorage is used for non-sensitive application data such as books and favourites.

### 5. 📡 Implementing Offline-first Functionality

Offline-first functionality improves the application's usability when network connectivity is unavailable.

By storing previously retrieved information locally, users can continue accessing their saved content without depending on a continuous internet connection.

---

## 🎓 Assignment Information

| Detail | Description |
|---|---|
| Course | IN3210 – Mobile Applications Development |
| Assignment | Assignment 2 |
| Project | BookNest |
| Development Framework | React Native + Expo |

---
