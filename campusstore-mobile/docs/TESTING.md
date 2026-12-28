# Test log

Results observed while building each milestone. Unless a row says otherwise, tests ran in Expo Go
(SDK 58) on an Android 15 emulator, 1080 x 2400. iOS has not been tested.

## A1: static Home

| Check | Observed |
| --- | --- |
| App opens on Home | Header, location row, search box and category section visible, no crash |
| Small phone (320 x 569 dp) | All text readable, nothing clipped |
| `tsc --noEmit` and `expo lint` | Both pass |

![Home](evidence/a01-home.jpg) ![Home on a small phone](evidence/a01-small-phone.jpg)

## A2: search state and category grid

| Check | Observed |
| --- | --- |
| Empty search | No clear button, no preview |
| Only spaces typed | Clear button appears, preview stays hidden |
| "gel pen" typed | "Searching for: gel pen" shown |
| Clear pressed | Input, preview and clear button all gone |
| Each of the six cards tapped | Alert names the tapped category every time |

![Category grid](evidence/a02-grid.jpg) ![Search preview](evidence/a02-search.jpg) ![Alert](evidence/a02-alert.jpg)

## A3: Stack, tabs and the dynamic category route

| Check | Observed |
| --- | --- |
| Each of the six categories opened | Header title and heading match the tapped card |
| Android Back and header Back | Both return to Home |
| Tabs | Home and Explore switch; the tab bar is hidden on the category screen |
| `/category/999` opened cold by deep link | "Category not found", no crash |
| Back from that deep link | **Bug found and fixed:** the app closed because nothing was underneath. Setting `anchor: '(tabs)'` in the root layout puts Home below it |

![Category](evidence/a03-category.jpg) ![Unknown category](evidence/a03-not-found.jpg) ![Explore tab](evidence/a03-explore.jpg)

## A4: products and reusable cards

| Check | Observed |
| --- | --- |
| Data | 25 products across six categories (5, 4, 5, 3, 4, 4); no orphan `categoryId`, no duplicate id, every price a number |
| Bottles opened | Only the three bottle products listed |
| ADD on Matte Steel Bottle, then Wood-Grain Flask | Each alert names the tapped product |

![Products](evidence/a04-products.jpg) ![ADD alert](evidence/a04-alert.jpg)

## A5: two-column FlatList

| Check | Observed |
| --- | --- |
| Snacks | Header says "4 products", two equal cards per row |
| Bottles | Header says "3 products"; the third card stretches across the row, which A10 fixes |
| Valid category with no products (temporary "Test Shelf" entry, removed afterwards) | "Nothing on this shelf yet" with a count of 0 |
| Unknown id 999 | A different screen: "Category not found" |
| ADD on Gym Shaker | Alert names Gym Shaker; still no cart |
| Search preview, tabs, Back | Unchanged from A2 and A3 |

![Even grid](evidence/a05-grid-even.jpg) ![Odd grid](evidence/a05-grid.jpg) ![Empty](evidence/a05-empty.jpg) ![Not found](evidence/a05-not-found.jpg)

## Backend test setup (A6 onwards)

Everything from here ran against a **local Supabase stack** started with the Supabase CLI: the same
PostgreSQL, Data API and Auth servers as a hosted project, on this machine. A hosted project has not
been tested, and there are no Supabase dashboard screenshots.

## A6: schema

Bad writes were tried inside one transaction that was rolled back at the end.

| Attempt | Observed |
| --- | --- |
| Insert a category without an id | Id generated |
| Second category with the same name | Rejected: `category_name_key` |
| Category with no name, or no image | Rejected: not-null constraint |
| Product priced -1 | Rejected: `products_price_check` |
| Product in category 999999 | Rejected: `products_category_id_fkey` |
| Product with no category | Rejected: not-null constraint |
| Delete a category that has a product | Rejected: `products_category_id_fkey` |

## A7: seed data and queries

| Check | Observed |
| --- | --- |
| `seed.sql` | 6 categories, 25 products: Stationery 5, Snacks 4, Study Gear 5, Bottles 3, Room Essentials 4, Campus Wear 4 |
| `seed.sql` run a second time | Counts unchanged, no duplicates |
| Generated ids | Categories started at 6, not 1, because the rolled-back A6 tests used up earlier ids. This is why the seed looks ids up by name |
| Products in Bottles | Gym Shaker, Matte Steel Bottle, Wood-Grain Flask |
| Name contains "PEN", any case | Colour Pencil Set, Metal Ball Pen, Smooth Gel Pen |
| Under ₹100, cheapest first | 8 rows, from Masala Rice Crisps (₹20) to Dark Chocolate Chunks (₹95) |
| Join to category names | 25 rows |
| Update the Ruled Notebook image | `UPDATE 1`, only that row returned |

Rows were added with SQL. The brief also asks for one row added by hand in the Supabase Table Editor,
which has not been done.

## A8: Data API security

The Postman collection was run from the command line with `newman` and the publishable key: 8 requests,
16 assertions, 0 failures.

| Request | Observed |
| --- | --- |
| GET all categories, all products | 200, 6 and 25 rows |
| GET products for one real category id | 200, only that category's rows |
| GET products under ₹100 sorted by price | 200, ascending |
| Guest PATCH of a price | 401, `42501 permission denied for table products` |
| Guest POST category, guest DELETE product | 401, `42501` |
| GET the same product afterwards | Price unchanged |
| Product set to `is_available = false` | Disappears from guest reads, and returns once set back to true |

Privileges read back from Postgres: `anon` and `authenticated` both have SELECT = true and INSERT,
UPDATE, DELETE = false on both tables. RLS is on, with one SELECT policy per table.

## A9: live categories on Home

| Check | Observed |
| --- | --- |
| No `.env` | "Supabase is not configured..." with a Try again button, no crash |
| Configured | Six categories from the database |
| Category renamed in the database, app reopened | New name shown with no source change (then renamed back) |
| API unreachable | "Could not load categories. Check your connection and try again." |
| Connection restored, Try again pressed | Categories load |
| Read policy temporarily hiding every category | "The store is empty", which is different from the error |
| Bottles opened | Its three products |

Known limitation at this milestone: the category screen still reads local arrays. Their ids were
changed to match the seeded rows (6 to 11), so they fit this database only. A10 removes them.

![Live Home](evidence/a09-live-home.jpg) ![Missing configuration](evidence/a09-missing-config.jpg) ![Error](evidence/a09-error.jpg) ![Empty](evidence/a09-empty.jpg)

## A10: live products

"API unreachable" from here on means the local API gateway was stopped while the app was running.

| Check | Observed |
| --- | --- |
| Bottles (3), then Snacks (4) | Each shows only its own products; the count is right and excludes the spacer cell |
| Odd count | The third card keeps the same width as the others |
| Price changed ₹20 to ₹22 and a product inserted, category reopened | "5 products", ₹22 and the new product shown, no source change (then undone) |
| Temporary category with no products (removed afterwards) | "Nothing on this shelf yet", 0 products |
| `/category/999` | "Category not found" |
| `/category/abc` | "Category not found"; the id is checked first because Postgres rejects non-numbers |
| API unreachable | "Could not load this category..." |
| API back, Try again pressed | Products load |
| ADD | Alert names the tapped product; no cart yet |

Photos are links to Unsplash. If one stops working or the phone is offline, the card shows a plain
coloured block in its place.

![Odd grid](evidence/a10-odd-grid.jpg) ![Empty category](evidence/a10-empty.jpg) ![Error](evidence/a10-error.jpg)

## A11: shared cart

Basket rules live in `src/utils/cart.ts` as plain functions, so `npm test` can check them without a
phone.

| Check | How | Observed |
| --- | --- | --- |
| ₹50 notebook added twice | Unit test | One row, count 2 |
| Colour Pencil Set tapped twice quickly | Device | "In cart: 2" |
| Same name, different id | Unit test | Two rows |
| Adding does not edit the old basket | Unit test on a frozen basket | Passes |
| Stationery, then Bottles, then Stationery | Device | "In cart" kept: 2, then 3 after adding a bottle, still 3 on return |
| New start | Device | "In cart: 0", no context error |

![Shared count](evidence/a11-shared-count.jpg)

## A12: quantity selector

| Check | How | Observed |
| --- | --- | --- |
| ADD, plus, minus, minus | Device | ADD, 1, 2, 1, ADD |
| ADD then five fast taps on plus | Device | Count 6 |
| Decrease an unknown id | Unit test | Basket unchanged |
| Open another category and come back | Device | Selector still shows 6 |

![Selector](evidence/a12-selector.jpg) ![After fast taps](evidence/a12-rapid.jpg)

## A13: floating cart bar

| Check | How | Observed |
| --- | --- | --- |
| Two ₹50 notebooks and one ₹30 pen | Unit test and device | 3 items, ₹130.00 |
| One notebook removed | Unit test and device | 2 items, ₹80.00 |
| All units removed | Device | Bar disappears at once |
| Same basket from Home and the category screen | Device | Both show 2 items, ₹80.00 |
| View Cart, then Back | Device | Opens `/cart`; basket unchanged |
| Last product and last category card | Device | Both can be scrolled fully into view above the bar |

![Bar on a category](evidence/a13-bar-category.jpg) ![Bar on Home](evidence/a13-bar-home.jpg)

## A14: cart screen

| Check | How | Observed |
| --- | --- | --- |
| ₹80 x 2 and ₹25 x 3 | Unit test and device | 2 rows, line totals ₹160.00 and ₹75.00, 5 items, ₹235.00 |
| Remove the ₹80 row | Unit test and device | Pen row stays: 3 items, ₹75.00 |
| Plus on the cart screen | Device | 4 items, ₹100.00 |
| Clear cart, then Cancel | Device | Nothing changes |
| Clear cart, then Clear | Device | "Your cart is empty"; no total and no clear button left |
| Start Shopping | Device | Home, with no cart bar; both products show ADD again |

![Cart](evidence/a14-cart.jpg) ![Confirm](evidence/a14-confirm.jpg) ![Empty cart](evidence/a14-empty.jpg)

## A15: full shopping flow

**Bug found and fixed.** Two quick taps on a category opened the screen twice, so the first Back
seemed to do nothing. View Cart had the same risk. Both routes are now marked `dangerouslySingular` in
the root layout, which keeps one copy of each.

| Check | Observed |
| --- | --- |
| Double tap on a category, then one Back | Before the fix: still on the category. After: Home |
| Double tap on View Cart, then one Back | Back on the category |
| Gym Shaker, 2 x Dark Chocolate Chunks and Vanilla Cupcake from two categories | Product cards, cart bar on Home and category, and cart screen all agree: 4 items, ₹534.00 |
| Chocolate removed in the cart, then Back | 2 items, ₹344.00 everywhere; chocolate shows ADD again |
| Clear, then add again | Works: 1 item, ₹749.00 |
| App restarted | Basket empty |
| Checksum of the `products` table before and after | Identical |
| Empty category, unknown id, API unreachable | Three different messages; Try again recovers |
| Text at 130% on a 320 dp wide phone, count of 10 | Selector and total wrap onto their own lines, nothing overlaps |

![Category](evidence/a15-category.jpg) ![Cart](evidence/a15-cart.jpg)

## A16: account form

**Bug found and fixed.** With the keyboard open there was a large blank gap under the form. The live
bottom safe-area inset grew from 24 to 259 when the keyboard opened, on top of the space
`KeyboardAvoidingView` had already made. The form now uses the inset measured at startup.

| Check | How | Observed |
| --- | --- | --- |
| Blank form | Device | "Enter your full name." |
| `not-an-email`, and seven other bad addresses | Device, unit test | Blocked |
| 7 characters / 8 characters | Unit test | Blocked / allowed |
| Different confirmation, including one trailing space | Unit test | Blocked; passwords are never trimmed |
| Switch to sign-in after an error | Device | Error and both passwords cleared, email kept; no name or confirmation field |
| Password fields | Device | Masked |
| Valid sign-in form | Device | Neutral notice that accounts are not connected; not signed in |
| 320 dp wide phone, keyboard open | Device | Form scrolls until the submit button is above the keyboard; pressing it works |

![Account entry on Home](evidence/a16-account-entry.jpg) ![Validation error](evidence/a16-error.jpg) ![Sign in](evidence/a16-sign-in.jpg) ![Small phone, keyboard open](evidence/a16-keyboard-small.jpg)

## A17: Supabase Auth

All accounts are made-up addresses on the local stack.

| Check | Observed |
| --- | --- |
| Sign in with an account that does not exist | "That email and password do not match an account."; stays on the form |
| API unreachable | "Could not reach the server..."; stays on the form |
| Sign up, Create account tapped five times quickly | One sign-up request in the server log; Profile opens |
| New account in the Auth database | Present, with the full name in its metadata |
| Email confirmation on, then sign up | "Check your email to confirm your account..."; Profile does not open |
| Sign in before confirming | "Confirm your email address first, then sign in." |

![Wrong details](evidence/a17-wrong-password.jpg) ![Offline](evidence/a17-offline.jpg) ![Signed in](evidence/a17-signed-in.jpg) ![No session](evidence/a17-no-session.jpg)

## A18: profile

| Check | Observed |
| --- | --- |
| Guest taps the account button | Sign-up form; no profile details shown |
| Signed in | That account's name, email, initials (TS) and creation date |
| API unreachable | "Could not reach the server"; name and email not on screen |
| API back, Try again | Profile loads |
| Account deleted on the server while signed in | "Your session has ended"; name and email not on screen; Sign in opens the form in sign-in mode |
| Account created without a name | "CampusStore student", initials CS |

![Profile](evidence/a18-profile.jpg) ![Offline](evidence/a18-offline.jpg) ![Session ended](evidence/a18-session-ended.jpg) ![No name](evidence/a18-no-name.jpg)

## A19: staying signed in and logging out

**Gap found and fixed.** Emptying the cart only on the `SIGNED_OUT` event missed two cases: a session
revoked by the server, and a second student signing in without the first logging out. The cart is now
emptied whenever the signed-in user id changes.

| Check | Observed |
| --- | --- |
| App force-stopped and reopened on Profile | Still signed in |
| Guest cart, then sign in | Cart kept |
| Log out, tapped twice | Sign-in form; cart empty |
| Back after logout | Home, no private details |
| Deep link to `/profile` after logout | Form, no private details |
| Second account signs in | Only the second name and email shown |
| Second account signs in while the first is still signed in | New identity shown, first cart gone |
| Session deleted on the server, then Profile opened | "Your session has ended"; cart empty |
| Log out with the API unreachable | Signed out on this phone; Profile stays closed |
| Log out fails and the session remains | "Could not log out, so you are still signed in." Local logout does not normally fail this way, so this was forced with a temporary code change (`scope: 'global'` with the API stopped) |
| App sent to the background and brought back | Works. Token refresh after the one-hour expiry was not waited for |

![Log out](evidence/a19-profile-logout.jpg) ![After logout](evidence/a19-after-logout.jpg) ![Second account](evidence/a19-second-account.jpg) ![Failed logout](evidence/a19-logout-failed.jpg)

## A20: integrated check

[Demo recording](evidence/a20-demo.mp4) (69 seconds): guest browses two categories, adds 4 items
(₹539.00), removes one in the cart (3 items, ₹459.00), signs up, sees the profile, returns to the same
cart, logs out, and the cart is gone.

| Check | Observed |
| --- | --- |
| Fresh `git clone`, `npm ci`, typecheck, unit tests | Passes; 18 of 18 tests; only `.env.example` is present, no `.env` |
| `npx expo-doctor` | 20 of 20 checks pass |
| `npx expo export --platform all` | Android, iOS and web bundles build |
| Signed-in user reads both tables | 200 |
| Signed-in user PATCHes, POSTs or DELETEs catalogue rows | 403, `42501 permission denied`; price still 50.00 |
| Guest writes | 401, see A8 |
| No `.env`: Home, Profile and the sign-in form | Each shows the "Supabase is not configured" message, no crash |

Where the other required cases were tested:

| Case | Milestone |
| --- | --- |
| Offline catalogue | A9, A10 |
| Offline sign-in and profile | A17, A18 |
| Invalid category | A10 |
| Wrong credentials, sign-up without a session | A17 |
| Restart with a saved session, two-account isolation | A19 |

![Missing configuration](evidence/a20-missing-config.jpg)
