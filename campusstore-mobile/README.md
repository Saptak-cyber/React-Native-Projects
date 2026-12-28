# CampusStore

A mobile store for campus essentials: stationery, snacks, study gear, bottles, room essentials and
campus wear. Anyone can browse the live catalogue and fill a cart; students can also create an account.
Built with Expo SDK 58, React Native, TypeScript and Supabase as one app that grows over 20
assignments.

[Watch the 70-second demo](docs/evidence/a20-demo.mp4): browse, edit the cart, sign up, view the
profile, return to the catalogue and log out.

| Home | Category | Cart | Profile |
| --- | --- | --- | --- |
| ![Home](docs/evidence/a13-bar-home.jpg) | ![Category](docs/evidence/a15-category.jpg) | ![Cart](docs/evidence/a14-cart.jpg) | ![Profile](docs/evidence/a19-profile-logout.jpg) |

## Run it

```bash
npm install
cp .env.example .env    # then fill in the two values, see below
npx expo start
```

The app needs a Supabase project. Create one, run the SQL files listed under [Database](#database),
then copy two values from the project's API settings into `.env`:

| Variable | Value |
| --- | --- |
| `EXPO_PUBLIC_SUPABASE_URL` | Project URL |
| `EXPO_PUBLIC_SUPABASE_KEY` | Publishable key. Never the secret or service-role key |

`.env` is ignored by Git. Restart Expo after changing it.

Scan the QR code with Expo Go (SDK 58), or press `a` for an Android emulator or `i` for an iOS
simulator.

## Checks

```bash
npm run typecheck
npm run lint
npm test                # Node 22.18 or newer; no extra test library
```

## How it fits together

```text
CartProvider
└── Root Stack (src/app/_layout.tsx)
    ├── (tabs)             Home and Explore, native tab bar
    ├── signup             one form for signing up and signing in
    ├── profile            the signed-in student
    ├── cart               every selected product, with totals
    └── category/[id]      one screen for every category; Home pushes the category id
```

```text
src/
  app/          screens and layouts (Expo Router turns each file into a route)
  components/   cards, cart bar, quantity selector, status messages, AuthLifecycle, tab bar
  constants/    colours
  context/      CartContext, the shared basket
  types/        Category, Product and CartItem
  utils/        basket, form and profile rules as plain functions
utils/          Supabase client
database/       SQL files
tests/          unit tests
docs/           test log and screenshots
```

All categories and products come from Supabase; nothing is bundled with the app. Home loads the
categories. The category screen reads the id from the route and asks for that category
(`maybeSingle`) and its products (`eq('category_id', id)`) at the same time with `Promise.all`. It
loads again whenever the id changes, and ignores a reply that arrives after the screen has moved on.

Database ids are numbers and route params are strings, so ids are converted to strings as soon as
they arrive.

| What happened | What the shopper sees |
| --- | --- |
| Request in progress | Spinner |
| Request failed, or `.env` missing | Message with Try again |
| Category exists, no products | "Nothing on this shelf yet" |
| No category with that id | "Category not found" |

## The basket

`CartProvider` sits above the router, so there is one basket and every screen reads the same one. Its
only state is a list of rows:

```ts
type CartItem = { product: Product; count: number };
```

`product.quantity` is the pack size printed on the item ("200 pages"). `count` is how many the
shopper picked. They are never mixed.

| Action | Result |
| --- | --- |
| `addToCart(product)` | New row with count 1, or count + 1 on the existing row |
| `decrementQuantity(id)` | Count - 1; the row goes at zero; an unknown id changes nothing |
| `removeFromCart(id)` | Removes the whole row |
| `clearCart()` | Empties the basket |

Rows are matched by `product.id`, never by name. `totalItems` and `totalAmount` are calculated from
the rows on every render. Storing them separately would let them drift away from the basket.

The basket lives in memory only, so restarting the app empties it. It also keeps the price from the
moment an item was added, even if the price changes in the database later. Cart actions never write
to the database.

## Accounts

Browsing and the cart work without an account. The form calls Supabase Auth with `signUp` (the name
goes into the user's metadata) or `signInWithPassword`. Passwords go only to Supabase Auth, never to
our own tables, and are cleared from the form after success.

A valid form is not proof of identity, and neither is a user object. Only a **session** from the
server counts as signed in. If email confirmation is on, sign-up returns a user without a session, so
the app asks the student to confirm their email and does not open the profile.

Opening Profile runs two checks. `getSession` reads what is stored on the phone; with no session the
student goes to the form. `getUser` then asks the server, which catches an account that was deleted
or a session that was revoked. Details are drawn only after both succeed.

This guard is for convenience, not security. Someone could change the app on their own phone, so the
real protection is on the server, in the grants and row policies. The name shown comes from
`user_metadata`, which users can edit, so it must never decide what someone is allowed to do.

```mermaid
stateDiagram-v2
    [*] --> Guest
    Guest --> Form: open Profile without a session
    Form --> Form: invalid details, offline, or email not confirmed
    Form --> SignedIn: server returns a session
    SignedIn --> SignedIn: restart the app
    SignedIn --> Guest: log out (cart emptied)
    SignedIn --> SessionEnded: server refuses the session (cart emptied)
    SessionEnded --> Form: sign in again
```

**Staying signed in.** On a phone, the Supabase client keeps the session in AsyncStorage, so it
survives closing the app. Tokens are refreshed only while the app is in front (`AuthLifecycle`). The
app never stores its own "is logged in" flag.

**Logging out** ends the session on this phone only. It also works offline: the session is removed
from the phone even if the server cannot be told.

**Session and cart are different.** The session is saved; the cart is not. The cart is emptied when a
signed-in student logs out, is signed out by the server, or a different student signs in. A guest's
cart is kept when they sign in.

AsyncStorage is not encrypted. That is fine for this classroom project, but a production app should
protect stored tokens, for example with the device's secure storage.

For classroom testing, confirmation can be turned off in a development project under
Authentication > Sign In / Providers > Email. Leave it on in production.

## Database

The backend is a Supabase (PostgreSQL) project. Run these files in the SQL Editor of a fresh
development project, in this order:

| File | What it does |
| --- | --- |
| [database/schema.sql](database/schema.sql) | Creates `category` and `products`, with constraints and RLS enabled |
| [database/seed.sql](database/seed.sql) | Adds 6 categories and 25 products; safe to run again |
| [database/permissions.sql](database/permissions.sql) | Makes both tables readable, and only readable, by app users |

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

### Who can do what

A request from the app has to pass three separate checks:

1. **Exposure.** The Data API only serves tables in exposed schemas. `public` is exposed.
2. **Privileges (GRANT).** `anon` (guests) and `authenticated` (signed-in users) hold `SELECT` on the
   two tables and nothing else, so every insert, update and delete is refused.
3. **Row policies (RLS).** These decide which rows a permitted read returns: every category, and
   products where `is_available` is true.

The publishable key is meant to be public. It says which project is being called, not who is calling,
and it can do only what the three checks allow. The database password and the secret or service-role
key bypass them, so they never go in the app, in Git or in Postman exports.

To repeat the API tests, import
[docs/campusstore.postman_collection.json](docs/campusstore.postman_collection.json) into Postman and
create an environment with `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY`.

## Known limitations

- Tested on an Android emulator against a local Supabase stack. A hosted project, a physical phone
  and iOS have not been tested; iOS and web are only known to bundle without errors.
- The search box shows what is typed but does not filter anything yet.
- The cart is lost when the app restarts, and keeps the price from when an item was added.
- There is no checkout, order history, password reset or in-app email confirmation screen.
- Requests have no timeout. If the server accepts a connection but never answers, the spinner stays.
- Product photos are links to Unsplash and can stop working.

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
| `assignment-8` | Read-only grants and RLS policies, Postman collection |
| `assignment-9` | Home loads live categories, with loading, error, empty and missing-configuration states |
| `assignment-10` | Category screen loads live products; local data removed; odd-count grid fixed |
| `assignment-11` | Shared basket: `CartItem`, `CartProvider`, `useCart`; ADD works |
| `assignment-12` | ADD becomes a minus / count / plus selector, driven by the shared count |
| `assignment-13` | Cart bar with derived item count and total, `/cart` route |
| `assignment-14` | Cart screen: line totals, remove, clear with confirmation, empty state |
| `assignment-15` | Double-tap navigation bug fixed, full shopping flow regression, cart documentation |
| `assignment-16` | Sign-up / sign-in form with validation, not connected to a server yet |
| `assignment-17` | Sign-up and sign-in through Supabase Auth, with pending, error and no-session handling |
| `assignment-18` | Profile screen guarded by session and server checks |
| `assignment-19` | Saved session, token refresh lifecycle, logout, cart isolation between accounts |
| `assignment-20` | Integrated regression, permission checks for signed-in users, final documentation and demo |
