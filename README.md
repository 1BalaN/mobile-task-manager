# Mobile Task Manager (Expo)

Simple task management app for field employees built with React Native + Expo.

## Stack

- Expo SDK 54
- React Native
- TypeScript
- React Navigation
- AsyncStorage

## Features

- Create tasks (title, description, due date/time, address)
- List with sorting (date added and status)
- Task details screen
- Status updates (In Progress, Completed, Cancelled)
- Task deletion
- Local persistent storage

## Run

```bash
npm install
npx expo start
```

## Notes

- On first launch with empty storage, demo tasks are added automatically once.
- Data is stored locally in AsyncStorage.
