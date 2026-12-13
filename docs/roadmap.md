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

## Decisions

- **Automatic "eaten".** Derived in the app, not stored: a scheduled container in stock counts as eaten once the time of its meal slot has passed (`effectiveStatus` in `src/domain/containers.ts`). The browser knows the local time zone, and no cron job is needed. Statuses set by hand (eaten, discarded) are stored.
- **Removing checked-off items.** The app deletes items checked off more than a day ago when it loads the shopping list.
- **Confirming fewer servings.** Free containers are preselected first (dropping them changes no plan), then the most recently scheduled ones.
