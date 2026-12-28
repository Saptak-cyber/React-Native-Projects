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

## How it fits together

```text
Root Stack (src/app/_layout.tsx)
├── (tabs)             Home and Explore, native tab bar
└── category/[id]      one screen for every category; Home pushes the category id
```

```text
src/
  app/          screens and layouts (Expo Router turns each file into a route)
  components/   CategoryCard, ProductCard, tab bar
  constants/    colours
  data/         categories and products
docs/           test log and screenshots
```

A `Product` points at its `Category` through `categoryId`. The category screen uses `find` to get the
one matching category and `filter` to get all of its products.

## Database

The backend is a Supabase (PostgreSQL) project. Run these files in the SQL Editor of a fresh
development project, in this order:

| File | What it does |
| --- | --- |
| [database/schema.sql](database/schema.sql) | Creates `category` and `products`, with constraints and RLS enabled |
| [database/seed.sql](database/seed.sql) | Adds 6 categories and 25 products; safe to run again |

[database/queries.sql](database/queries.sql) holds the everyday stock questions: filter, search, sort,
join, count and one targeted update.

```mermaid
erDiagram
    category ||--o{ products : contains
    category {
        bigint id PK
        text name UK
        text image
        timestamptz created_at
    }
    products {
        bigint id PK
        bigint category_id FK
        text name
        text quantity
        numeric price
        text image
        boolean is_available
        timestamptz created_at
    }
```

One category has many products, and each product belongs to exactly one category. The foreign key
rejects a product whose category does not exist, and refuses to delete a category that still has
products.

## Milestones

Each milestone is a commit with a matching tag (`assignment-1`, `assignment-2`, ...). What was
tested, and what was observed, is in [docs/TESTING.md](docs/TESTING.md).

| Tag | What changed |
| --- | --- |
| `assignment-1` | Static Home screen: header, location row, search box and "Shop by Category" section |
| `assignment-2` | Controlled search with clear button and preview, reusable `CategoryCard`, data-driven grid |
| `assignment-3` | Root Stack over native tabs, one dynamic `category/[id]` screen, not-found message |
| `assignment-4` | Typed `Product` data linked by `categoryId`, reusable `ProductCard`, ADD placeholder alert |
| `assignment-5` | Two-column `FlatList`, product count header, separate empty and not-found screens |
| `assignment-6` | `category` and `products` tables with keys, constraints and RLS. The app still uses local arrays |
| `assignment-7` | Seed data and SQL query exercises |
