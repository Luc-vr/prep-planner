# MVP roadmap

Each step delivers something that works in the app and is committed directly to `main`. The order is chosen so that each step builds on the previous one. Details are in [the spec](spec.md).

## 0. Foundation

- [x] Vitest, `pnpm check`, vercel.json
- [x] Supabase client and env variables
- [x] Connect the repo to Vercel and set the env variables there *(manual, own account)*
- [x] Create the Supabase project *(manual, own account)*
- [x] Supabase CLI: migrations in `supabase/migrations/` and `pnpm db:types` for the `Database` types
- [x] Link the CLI to the Supabase project: `pnpm exec supabase login` and `pnpm exec supabase link` *(manual, own account)*
- [x] Login screen with a single account (Supabase Auth, email and password)
- [x] Turn off sign-ups and create your account in the Supabase dashboard *(manual, own account)*

## 1. App skeleton

- [x] Routing (React Router, declarative mode)
- [x] Layout with main navigation: Planner, Recipes, Prep stock, Shopping, plus a settings icon
- [x] Data fetching: TanStack Query (`QueryClientProvider` in `main.tsx`, cache cleared on sign-out)

## 2. Settings: meal slots

- [x] Table and screen: turn breakfast, lunch and dinner on and off, with a time for each slot

## 3. Ingredients and recipes

- [x] Data model: `ingredients`, `recipes`, `recipe_ingredients` (amount per serving) and `recipe_steps` (order)
- [x] Domain: convert servings and display pieces rounded (e.g. ¼ onion)
- [x] Create recipe: form, ingredient suggestions, new ingredient on the spot, reorder steps
- [x] Recipe list (search, archived shown separately)
- [x] Recipe detail
- [x] Edit recipe: the same form, prefilled with the amounts for the entered servings
- [x] Photo upload to Supabase Storage
- [x] Archive, and delete only when there are no batches or containers

## 4. Planner (week view)

- [x] Week view Mon–Sun with meal slots, browse by week, three weeks side by side on desktop
- [x] Data model: `batches` and `containers`
- [x] Plan a batch: recipe, date and servings, schedule each serving or keep it free
- [x] Move, change and cancel a batch as long as it is not confirmed
- [x] Cooking days highlighted in the overview

## 5. Shopping list

- [x] Manual items: linked to an ingredient or free text, and added up for the same ingredient
- [x] Add the ingredients of a batch (× servings)
- [x] Check and uncheck; checked-off items removed automatically after a day
- [x] Cancelling a batch removes that batch's unchecked items

## 6. Confirm cooking day

- [x] Notice at the top of the week view for unconfirmed cooking days in the past
- [x] Dialog: enter the actual number of servings; with fewer servings, choose which containers are dropped (free containers preselected first, then the most recently scheduled)
- [x] Containers whose time has already passed are marked as eaten right away

## 7. Prep stock and containers

- [x] Overview per recipe: total, scheduled and free, expandable with cooking date
- [x] Schedule a free container, from both the prep stock and the week view
- [x] Container dialog: move, put back as a free container, discard (also afterwards)
- [x] Automatically "eaten" after the time of the meal slot
- [x] Correct the stock manually

## 8. MVP wrap-up

- [x] PWA (installable on phone)
- [x] GitHub Action that runs `pnpm check` on every push to `main`

## 9. Display

- [x] Dark mode: light, dark or follow the device, with the colour tokens switched on `<html data-theme>`
- [x] Accent colour: blue, teal, purple or orange, with the tape tokens switched on `<html data-accent>`
- [x] Language: Dutch and English, with texts in `src/i18n/` and the choice in Settings
- [ ] Check the dark theme on a phone and in the installed PWA *(manual)*

## 10. Use without an account (V2)

The steps that only guests see come first, and `AuthGate` switches to guest accounts last, so signing in keeps working on a new device after every commit.

- [x] Turn on anonymous sign-ins and sign-ups in the Supabase dashboard, and check that anonymous sign-ins work *(manual, own account)*
- [x] Turn off *Confirm email* in the Supabase dashboard, so adding an email address to a guest account needs no email *(manual, own account)*
- [x] Check the RLS policies of all tables and of photo storage with an anonymous user (`is_anonymous` in the JWT); guests cannot upload photos
- [x] Create account: add email and password to the guest account (`supabase.auth.updateUser`), and check that no confirmation is asked
- [x] Settings: *Create account* and *Sign in* for a guest account, *Sign out* only for a normal account
- [x] Sign in from a guest account, with a warning that its data on this device is lost
- [x] Notice that a guest account only lives on this device, with a button to create an account
- [x] `AuthGate`: sign in anonymously when there is no session, instead of showing the login screen
- [x] Cleanup job for unused guest accounts: `pg_cron` runs `private.delete_unused_guest_accounts()` every night

## 11. Small additions

- [x] Add the ingredients of a batch to the shopping list only once, and scale its unchecked items when the servings change
- [x] Shopping list: checking off and removing show right away (optimistic updates), also on a slow connection
- [x] Shopping list: clear all checked-off items at once
- [x] Shopping list: share the unchecked items as text, or copy them
- [x] Open the recipe from a cooking day, with the amounts for the servings of the batch (`?servings=`)
- [x] Keep the screen on while cooking from a recipe (Screen Wake Lock API)
- [x] Prep stock: show how old the containers are, marked after 3 days (`FRIDGE_DAYS`, until shelf life per recipe in V2)
- [x] Empty screens point to the next step: a start note in the planner, a link to a new recipe when planning without recipes, and a link to the planner from an empty prep stock
- [x] Plan a batch again: same recipe and servings, a week later

## Decisions

- **Automatic "eaten".** Derived in the app, not stored: a scheduled container in stock counts as eaten once the time of its meal slot has passed (`effectiveStatus` in `src/domain/containers.ts`). The browser knows the local time zone, and no cron job is needed. Statuses set by hand (eaten, discarded) are stored.
- **Removing checked-off items.** The app deletes items checked off more than a day ago when it loads the shopping list.
- **Theme and language per device.** Stored in localStorage instead of Supabase, so they also work on the login screen and need no migration. Syncing them across devices would need a settings table.
- **Translations without a library.** The texts are typed objects (`nl.ts`, and `en.ts` with the same type) passed down through React context. Enough for two languages; a library such as i18next only pays off with many languages or translators working outside the code.
- **Confirming fewer servings.** Free containers are preselected first (dropping them changes no plan), then the most recently scheduled ones.
- **Guest accounts instead of a localStorage fallback.** A localStorage version would need a second implementation of everything in `src/lib/`, would not fit recipe photos, and would need a migration with new ids when someone creates an account. An anonymous Supabase user has a real `auth.uid()`, so the `user_id` defaults, RLS and all queries keep working, and adding an email address keeps the same user.
- **No mail server and no CAPTCHA.** The app is for a handful of people. The built-in Supabase mail only reaches members of the project team, so the app sends no emails at all: *Confirm email* is off and the owner resets forgotten passwords in the dashboard. Against abuse, the default rate limit on anonymous sign-ins is enough; a CAPTCHA can be added if it is ever needed.
- **No photos for guests.** A restrictive storage policy blocks uploads when `is_anonymous` is true in the JWT. The cleanup job for guest accounts runs in SQL, and Storage does not allow deleting files from SQL, so guest photos would be left behind in the bucket.
- **Cleaning up guest accounts after 90 days without use.** "Use" is the latest of the sign-in and the last token refresh (`auth.sessions.updated_at`): the app refreshes its token every hour while open and whenever it is opened again, but `last_sign_in_at` does not change on a refresh. Bots that run JavaScript on the public URL, such as Vercel's deployment checks, also get a guest account; the job cleans those up as well.
- **Sign-ups are on.** Supabase treats an anonymous sign-in as a sign-up, so with sign-ups off it fails with `signup_disabled`. With sign-ups on, anyone with the publishable key can also create an email account through the API, even though the app has no sign-up screen. That adds no new risk: anonymous sign-ins already give anyone an empty account of their own, and RLS keeps every account to its own rows.
