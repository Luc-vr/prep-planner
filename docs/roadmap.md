# MVP roadmap

Each step delivers something that works in the app and is committed directly to `main`. The order is chosen so that each step builds on the previous one. Details are in [the spec](spec.md).

## 0. Foundation

- [x] Vitest, `pnpm check`, vercel.json
- [x] Supabase client and env variables
- [x] Connect the repo to Vercel and set the env variables there *(manual, own account)*
- [x] Create the Supabase project *(manual, own account)*
- [x] Supabase CLI: migrations in `supabase/migrations/` and `pnpm db:types` for the `Database` types
- [x] Link the CLI to the Supabase project: `pnpm exec supabase login` and `pnpm exec supabase link` *(manual, own account)*
- [ ] Secure access: one account (Supabase Auth) and RLS on all tables. The spec says "MVP without login", but with a public URL a login is needed to protect your data. See "Open decisions".

## 1. App skeleton

- [ ] Routing (React Router or similar, discuss first)
- [ ] Layout with main navigation: Planner, Recipes, Prep stock, Shopping, plus a settings icon
- [ ] Decide how data is fetched: custom hooks or TanStack Query (discuss first)

## 2. Settings: meal slots

- [ ] Table and screen: turn breakfast, lunch and dinner on and off, with a time for each slot

## 3. Ingredients and recipes

- [ ] Data model: `ingredients`, `recipes`, `recipe_ingredients` (amount per serving) and `recipe_steps` (order)
- [ ] Domain: convert servings and display pieces rounded (e.g. ¼ onion)
- [ ] Create and edit recipe: form, ingredient suggestions, new ingredient on the spot, reorder steps
- [ ] Photo upload to Supabase Storage
- [ ] Recipe list (search, archived shown separately) and recipe detail
- [ ] Archive, and delete only when there are no batches or containers

## 4. Planner (week view)

- [ ] Week view Mon–Sun with meal slots, browse by week, three weeks side by side on desktop
- [ ] Data model: `batches` and `containers`
- [ ] Plan a batch: recipe, date and servings, schedule each serving or keep it free
- [ ] Move, change and cancel a batch as long as it is not confirmed
- [ ] Cooking days highlighted in the overview

## 5. Shopping list

- [ ] Manual items: linked to an ingredient or free text, and added up for the same ingredient
- [ ] Add the ingredients of a batch (× servings)
- [ ] Check and uncheck; checked-off items removed automatically after a day
- [ ] Cancelling a batch removes that batch's unchecked items

## 6. Confirm cooking day

- [ ] Notice at the top of the week view for unconfirmed cooking days in the past
- [ ] Dialog: enter the actual number of servings; with fewer servings, choose which containers are dropped (most recently scheduled preselected)
- [ ] Containers whose time has already passed are marked as eaten right away

## 7. Prep stock and containers

- [ ] Overview per recipe: total, scheduled and free, expandable with cooking date
- [ ] Schedule a free container, from both the prep stock and the week view
- [ ] Container dialog: move, put back as a free container, discard (also afterwards)
- [ ] Automatically "eaten" after the time of the meal slot
- [ ] Correct the stock manually

## 8. MVP wrap-up

- [ ] PWA (installable on phone)
- [ ] GitHub Action that runs `pnpm check` on every push to `main`

## Open decisions

- **Login.** The spec plans accounts for V2, but with Supabase and a public Vercel URL at least one account with RLS is needed. Otherwise the database is open to anyone who finds the URL. Proposal: in step 0, a single email/password account without a sign-up screen.
- **Automatic "eaten" and removing checked-off items.** Do we do this when the app opens (client-side), or with a database function or cron job (`pg_cron`)?
