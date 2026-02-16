# Personal Link-in-Bio App

A React Native personal link-in-bio application built with Expo.

## Project Overview

This is Lab 7.1 assignment - a React Native application that displays a personal profile with a circular profile image, name text, and interactive buttons that link to social media platforms.

## Features

- **Profile Section**: Displays a circular profile image with a name
- **Dynamic Styling**: Random color generated for profile image border on button press
- **Interactive Buttons**: Three pressable buttons (GitHub, Facebook, LinkedIn) that trigger alerts
- **Flexbox Layout**: Responsive layout using React Native Flexbox
- **Functional Components**: Built entirely with React functional components and hooks

## Requirements Met

✓ C1: Rounded Rectangle Image with borderRadius  
✓ C2: Flexbox Layout with justifyContent and alignItems  
✓ C3: Random Color Logic using handlePress and setRandomBorderColor  
✓ C4: Alert Dialog with Pressable components  

## Installation

```bash
npm install
```

## Running the App

```bash
# Start the development server
npm start

# Run on iOS
npm run ios

# Run on Android
npm run android

# Run on web
npm run web
```

## Project Structure

```
├── App.js           # Main application component
├── app.json         # Expo configuration
├── babel.config.js  # Babel configuration
├── package.json     # Project dependencies
└── README.md        # This file
```

## Key Technologies

- React Native
- Expo
- React Hooks (useState)
- React Native StyleSheet

## Assignment Checklist

- [x] Setup Rounded Rectangle Image Component
- [x] Flexbox Layout Implementation
- [x] Random Color Logic
- [x] Alert Dialog Implementation
- [x] Profile Section (Image + Name)
- [x] Button Section (GitHub, Facebook, LinkedIn)
