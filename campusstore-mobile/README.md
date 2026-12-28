# CampusStore

A mobile store for campus essentials: stationery, snacks, study gear, bottles, room essentials and
campus wear. Built with Expo, React Native and TypeScript as one app that grows over 20 assignments.

## Run it

```bash
npm install
npx expo start
```

Scan the QR code with Expo Go (SDK 58), or press `a` for an Android emulator or `i` for an iOS
simulator.

## Checks

```bash
npm run typecheck
npm run lint
```

## Milestones

Each milestone is a commit with a matching tag (`assignment-1`, `assignment-2`, ...). What was
tested, and what was observed, is in [docs/TESTING.md](docs/TESTING.md).

| Tag | What changed |
| --- | --- |
| `assignment-1` | Static Home screen: header, location row, search box and "Shop by Category" section |
| `assignment-2` | Controlled search with clear button and preview, reusable `CategoryCard`, data-driven grid |
| `assignment-3` | Root Stack over native tabs, one dynamic `category/[id]` screen, not-found message |
| `assignment-4` | Typed `Product` data linked by `categoryId`, reusable `ProductCard`, ADD placeholder alert |
