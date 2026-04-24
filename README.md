# MemeVerse

A React Native mobile app for browsing memes, writing captions, reacting to captions, and sharing them with other users. Built with Expo and a local SQLite database — no backend required.

## Features

- **Auth** — Sign up and log in with session persistence
- **Meme Feed** — Browse memes with category filters
- **Captions** — Write and read captions on any meme
- **Reactions** — React with 😂 Funny, 🔥 Savage, or 🤡 Cringe and see scored rankings
- **Sharing** — Share your favourite captions to the Shared tab
- **Profile** — View your stats and caption history
- **Dark Mode** — Toggle light/dark theme, saved across sessions

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | React Native + Expo 51 |
| Navigation | React Navigation v6 (stack + bottom tabs) |
| Database | Expo SQLite (local, on-device) |
| State | React Context API |
| Storage | AsyncStorage (session & theme) |

## Prerequisites

- [Node.js](https://nodejs.org/) v18 or later
- [Expo CLI](https://docs.expo.dev/get-started/installation/) — install with `npm install -g expo-cli`
- **To run on a physical device:** [Expo Go](https://expo.dev/go) app (iOS or Android)
- **To run on an emulator:** Android Studio (Android) or Xcode (iOS, macOS only)

## Installation & Running

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/meme-verse.git
cd meme-verse
```

### 2. Install dependencies

```bash
npm install
```

### 3. Start the development server

```bash
npx expo start
```

This opens the Expo developer tools in your browser and prints a QR code in the terminal.

### 4. Open on your device

| Method | Steps |
|---|---|
| **Physical device** | Scan the QR code with Expo Go (Android) or the Camera app (iOS) |
| **Android emulator** | Press `a` in the terminal (requires Android Studio with a virtual device running) |
| **iOS simulator** | Press `i` in the terminal (macOS + Xcode required) |
| **Web browser** | Press `w` in the terminal |

## Project Structure

```
meme-verse/
├── App.js                  # Root component, providers setup
├── app.json                # Expo configuration
├── src/
│   ├── screens/
│   │   ├── auth/           # LoginScreen, SignupScreen
│   │   ├── home/           # HomeScreen (dashboard)
│   │   ├── memes/          # MemesFeedScreen, MemeDetailScreen
│   │   ├── profile/        # ProfileScreen
│   │   └── shared/         # SharedScreen
│   ├── components/         # Reusable UI components
│   ├── navigation/         # AppNavigator (tab + stack setup)
│   ├── context/            # AuthContext, ThemeContext
│   ├── database/           # SQLite schema, queries, seed data
│   └── constants/          # Theme colors, meme data
```

## Notes

- All data is stored locally on the device using SQLite — there is no server or cloud sync.
- Passwords are stored in plain text (development only). Do not use real passwords.
- The app is locked to portrait orientation.
