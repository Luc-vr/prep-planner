# Prep Planner – Functional spec

The app's UI is in Dutch by default and can be switched to English in the settings. This spec uses English terms, which match the names in the code. The glossary gives the Dutch UI label for each term.

# Glossary

| **Term** | **Dutch (UI)** | **Meaning** |
|---|---|---|
| Recipe | Recept | Name, photo, ingredients (per serving) and preparation steps |
| Ingredient | Ingrediënt | An item from the fixed ingredient list: a name and a fixed unit (g, ml, piece, tablespoon or teaspoon). A recipe lists the amount per serving for each ingredient |
| Batch | Bereiding | A cooking session: a recipe × a number of servings on a date |
| Container | Bakje | One serving from a batch, with a status: planned, in stock, eaten or discarded. It is either scheduled (linked to a day and meal slot) or free |
| Meal slot | Maaltijdmoment | Breakfast, lunch or dinner, each with a time. You choose which ones you use and at what time |
| Prep stock | Prepvoorraad | All containers you have at home |
| Ingredient stock | Ingrediëntenvoorraad | (V2) How much you have at home of your stock items: ingredients you buy in bulk, such as chicken and rice |
| Guest account | Gastaccount | (V2) The account you get automatically when you use the app without signing up. Its data is only reachable on that device until you add an email address and password |

# MVP

## Recipes

*As a user I want to save recipes, so that I can schedule them later.*

- A recipe has a name (required), a photo (optional), at least one ingredient and zero or more steps.
- Steps are in a fixed order that you can change.
- You enter a recipe for a number of servings of your choice. The app converts the amounts to 1 serving and stores them that way. It also remembers the number of servings you entered, so editing shows your own amounts again. Amounts in pieces, tablespoons and teaspoons are only rounded for display, for example ¼ onion or ½ teaspoon.
- Ingredients come from a fixed ingredient list. Each ingredient has a name and one fixed unit: g, ml, piece, tablespoon or teaspoon (default g). Tablespoon and teaspoon are meant for ingredients such as spices, oil and sauces. While entering, you get suggestions from that list, and you create a new ingredient on the spot. That unit applies everywhere: in recipes, stock and the shopping list.
- When you view a recipe, the ingredients are shown for the number of servings it was entered for. You can change that number with − and + (at least 1), and the amounts update along with it. This is only for viewing: it changes nothing in the recipe.
- You can edit a recipe. Changes only apply to batches that have not been confirmed yet. A recipe with batches or containers cannot be deleted, only archived.

## Planner

*As a user I want to see per week what I eat and when I cook.*

- The week view shows Monday through Sunday, with the scheduled containers for each day, grouped by meal slot. Only meal slots that have something scheduled are shown; a day with nothing scheduled stays a single short line. The days are stacked vertically. On mobile you see one week, on desktop three weeks side by side.
- A meal slot can hold multiple containers. By default you schedule one.
- You choose which meal slots you use (breakfast, lunch and/or dinner) and at what time they are.
- Cooking days (batches) are visible in the overview.
- You can browse to the previous and next week.

*As a user I want to plan a batch, so that I know what to cook and when I eat what.*

- You choose a recipe, a date and the number of servings.
- For each serving you choose: schedule it right away on a day and meal slot, or keep it as a free container in the prep stock.
- You can add the ingredients to the shopping list with one button, once per batch. If you then change the number of servings of a batch that is not confirmed yet, the items it added that are not checked off yet change along with it.

## Confirming a cooking day

*As a user I want to confirm that I cooked, so that my prep stock matches what I actually have at home.*

- If you open the app after the cooking day of a batch that has not been confirmed yet, you get a reminder to confirm the cooking day.
- When confirming, you enter the actual number of servings. Only then do the containers go into the prep stock.
- Before you confirm, the app explains what confirming does and shows what happens to the containers for the number you entered: all go into the prep stock, some are dropped, or extra free containers are added. In the UI the action is called *Gekookt! Naar prepvoorraad*.
- If you confirm fewer servings than planned, you choose which containers are dropped. Free containers are preselected first, because dropping them changes no plan, then the most recently scheduled ones.
- If the time of a scheduled container has already passed before you confirm the cooking day, the container stays in place. When you confirm, it is immediately marked as eaten.
- As long as a batch has not been confirmed, you can move it, change the number of servings or cancel it.
- If you cancel a batch, its scheduled containers disappear. Items this batch added to the shopping list that have not been checked off yet are removed.

## Prep stock

*As a user I want to see how many containers I have of each dish, so that I don't forget anything or throw anything away.*

- Containers go into the prep stock as soon as you confirm the cooking day of their batch.
- For each recipe you see the number of containers: total, scheduled and free. For each recipe you can expand the containers, with their cooking date.
- You can schedule a free container later.
- A scheduled container is automatically marked as eaten after the time of the meal slot it is scheduled on. You change those times in the settings.
- A container you did not eat can be put back in stock as a free container, or discarded. You can also do this afterwards.
- You can correct the stock manually, for example if you threw away a container or ate an extra one.

## Shopping list

*As a user I want a shopping list, so that I can get everything in one go.*

- You can add items manually. If the name matches an ingredient, the item is linked to it and added up. Otherwise it stays free text, such as toilet paper.
- From a batch, the ingredients × the number of servings are added.
- An ingredient that is already on the list is added up instead of shown twice.
- Checked-off items are automatically removed from the list one day after being checked off. You can also clear them right away.

# V2

1. **Import a recipe from a URL.** Name, photo, ingredients and steps are filled in automatically as far as possible. You always review the result before saving, and amounts are converted to 1 serving. Most recipe sites include schema.org Recipe data, which makes scraping easier.
1. **Cooking mode.** You go through the recipe step by step and the screen stays on (using the Wake Lock API). A step can have an optional timer that you start per step.
1. **Macros.** Ingredients are linked to a nutrition database, and the macros per serving are calculated automatically.
1. **Tags.** There is a list of default tags and you can add your own. In the recipe list you can filter by tags.
1. **Ingredient stock.** You mark ingredients you buy in bulk as stock items (such as chicken, rice or oats) and see how much of them you have at home. For each stock item you set a minimum stock; if the stock drops below it, the item is automatically added to the shopping list. On the cooking day the usage is deducted, and stock items checked off on the shopping list are added to the stock. When planning a batch you get a warning if the stock falls short, including batches that are already planned. You can always correct the amount manually.
1. **Shelf life.** For each recipe you record how many days it keeps in the fridge and in the freezer. For each container you see whether it is in the fridge or the freezer and until when it keeps, counted from the cooking date. If you schedule a container after that date, you get a warning. Still open: what happens to the shelf life when you move a container from the freezer to the fridge.
1. **Onboarding.** A welcome flow when you open the app for the first time, in which you set up your meal slots, for example.
1. **Ingredient management.** A screen under Settings to rename, merge and delete ingredients when they are not used anywhere. Still open: merging ingredients with different units.
1. **Use without an account.** You can start using the app right away, without signing up. On the first visit you automatically get a guest account, and your data is stored in the database just like with a normal account. A guest account is only reachable on that device: if you clear the browser data or switch devices, you can no longer get to it. The app shows this in a notice, with a button to create an account. A guest account cannot add recipe photos.
1. **Creating an account.** You turn your guest account into a normal account by adding an email address and password. All your data stays, and you can then sign in on other devices. The app sends no emails, so the email address is not confirmed.
1. **Signing in and out.** You can sign in to an existing account from Settings. If you are using a guest account at that moment, you are warned that its data on this device will be lost. A guest account cannot sign out, because that would also lose its data. A normal account can sign out, after which you are back on a new, empty guest account.
1. **Forgotten password.** There is no password reset in the app. The owner sets a new password in the Supabase dashboard.
1. **Cleaning up guest accounts.** Guest accounts that have not been used for 90 days are deleted, including their data. Using means opening the app: signing in or refreshing the session.
1. **Sharing.** Sharing a planning with others.

# Decisions

1. **Ingredient stock.** Moved to V2 to keep the MVP small. Decisions that only apply to it are marked (V2).
1. **Units and stock.** Each ingredient gets one fixed unit (g, ml, piece, tablespoon or teaspoon) that applies everywhere. Tablespoon and teaspoon are units of their own and are not converted to g or ml, so no density per ingredient is needed.
1. **Containers.** A container has a status: planned, in stock, eaten or discarded. It only goes into stock when you confirm the cooking day.
1. **Deducting ingredient stock (V2).** Usage is deducted on the cooking day.
1. **Replenishing stock (V2).** By checking off stock items on the shopping list, or manually.
1. **Shelf life (V2).** For each recipe you record how many days it keeps in the fridge and in the freezer. Each container records whether it is in the fridge or the freezer. Scheduling after the expiry date gives a warning.
1. **Confirming a cooking day.** Containers only go into stock when you confirm the cooking day. After the cooking day you get a reminder when you open the app.
1. **Changing a batch.** Until it is confirmed, you can move, change or cancel a batch. Cancelling also removes the unchecked items this batch put on the shopping list.
1. **Ingredient list.** Ingredients are in one fixed list with a name and a unit. Recipes refer to it. You create new ingredients on the spot.
1. **Changing and deleting recipes.** Changes only apply to batches that have not been confirmed yet. A recipe with batches or containers can only be archived.
1. **Eaten.** A scheduled container is automatically marked as eaten after the time of its meal slot.
1. **Containers per meal slot.** Multiple containers possible, one by default.
1. **Entering recipes.** You enter a recipe for a number of servings of your choice. It is stored per serving, together with the number of servings you entered it for. Pieces, tablespoons and teaspoons are only rounded for display.
1. **Shopping list.** Manual items are linked to an ingredient if the name matches, otherwise they are free text. Checked-off items disappear after a day.
1. **Confirming fewer servings.** You choose which containers are dropped. Free containers are preselected first, then the most recently scheduled ones.
1. **Meal time passed before confirmation.** The container stays in place until you confirm the cooking day, and is then immediately marked as eaten.
1. **Ingredient management (V2).** A separate screen to rename, merge and delete ingredients. In the MVP you fix a mistake in the recipe.
1. **First launch.** There is no welcome flow yet; that comes with onboarding in V2. Empty screens do point to the next step: without recipes the week view shows a note to add your first recipe, planning a batch without recipes links to a new recipe, and an empty prep stock links to the planner.
1. **Week view.** The days are stacked vertically. On desktop three weeks are shown side by side.
1. **Uneaten containers.** You put them back in stock or discard them. You can also do this afterwards.
1. **Meal slots.** Configurable, with three options: breakfast, lunch and dinner. Each slot has a time that you change in the settings.
1. **Login.** The app is on a public URL, so the MVP has a login to protect the data. There is no sign-up screen: the account is created in the Supabase dashboard. Every row belongs to a user and you only see your own data. Use without an account, creating an account and sharing come in V2.
1. **Guest accounts instead of local storage (V2).** Using the app without an account works through anonymous Supabase accounts, not through a local copy in the browser. That keeps one way of storing data, every row still belongs to a user, and creating an account keeps the same user, so no data has to be moved.
1. **No emails (V2).** The app is meant for a handful of people, so it sends no emails and needs no mail server of its own. Email addresses are not confirmed, and a forgotten password is reset by the owner.
1. **Signing in with a guest account (V2).** The data of a guest account is not merged into the account you sign in to. Merging would mean solving conflicts between two sets of recipes, ingredients and plans, for a situation that rarely happens.
1. **Theme, accent colour and language.** The app has a light and a dark theme, and by default follows the device setting. The accent colour (the colour of everything you can press) is blue by default; you can also choose teal, purple or orange. The UI is available in Dutch (default) and English. These choices are stored per device (in the browser), so they also apply on the login screen and need no database table. Data you enter yourself, such as recipe and ingredient names, is not translated.
1. **Bulk stock (V2).** Only stock items (such as chicken and rice) are tracked. If an item drops below its minimum stock, it is automatically added to the shopping list.

# Scope

The MVP consists of recipes, planner, prep stock and the shopping list. The ingredient stock and shelf life come in V2, so the MVP can be completed without stock logic for ingredients and without shelf-life calculations.

# Screens

The app has a main navigation with four sections: Planner, Recipes (*Recepten*), Prep stock (*Prepvoorraad*) and Shopping (*Boodschappen*). Settings are behind an icon. Dialogs open on top of a page.

## Pages

### 1. Week view (home screen)

- **Shows:** the days from Monday through Sunday stacked vertically, with the scheduled containers for each day, grouped by meal slot. Meal slots without containers are not shown. On desktop three weeks are shown side by side. Cooking days are highlighted. If a cooking day is awaiting confirmation, a notice appears at the top. Without any (active) recipes, a note at the top invites you to add your first recipe.
- **Actions:** browse to the previous or next week, plan a batch, add a meal to a day (one button per day: you choose the meal slot in the dialog, dinner by default), open a container and open a cooking day.

### 2. Recipe list

- **Shows:** all recipes with name and photo. Archived recipes are shown separately.
- **Actions:** search by name, add a new recipe and open a recipe.

### 3. Recipe

- **Shows:** photo, name, ingredients with the amount per serving, and the steps in order.
- **Actions:** edit, plan a batch with this recipe, and archive. Deleting is only possible if there are no batches or containers of it. A switch keeps the screen on while cooking (off by default, only shown where the browser supports it); this is the first part of the V2 cooking mode.

### 4. Create and edit recipe

- **Shows:** a form with name, photo, the number of servings you are entering the recipe for, the ingredients with amounts, and the steps.
- **Actions:** choose an ingredient with suggestions from the ingredient list or create a new one on the spot with a unit, add, remove and reorder steps, and save.

### 5. Prep stock

- **Shows:** for each recipe the number of containers (total, scheduled and free). For each recipe you can expand the containers, with their cooking date, how many days old they are, and where they are scheduled. Containers older than 3 days are marked, also on the collapsed recipe. Until shelf life per recipe exists (V2), this one limit for the fridge applies to every recipe.
- **Actions:** schedule a free container, open a container and correct the stock manually.

### 6. Shopping list

- **Shows:** all items, with ingredients added up and shown with their unit. Checked-off items are shown struck through until they disappear after a day.
- **Actions:** add an item with suggestions from the ingredient list, check and uncheck items, delete an item, clear all checked-off items at once, and share the unchecked items as text (copied where the device cannot share).

### 7. Settings

- **Shows:** the meal slots breakfast, lunch and dinner, and the display options: theme (light, dark, or following the device), accent colour (blue, teal, purple or orange) and language (Dutch or English).
- **Actions:** turn meal slots on and off, set the time for each slot, choose the theme, accent colour and language, and sign out. These apply immediately and are remembered on the device, not in the account.
- **V2:** with a guest account, *Create account* and *Sign in* instead of *Sign out*.

### 12. Login

- **Shows:** email address and password. Shown instead of the app as long as you are not signed in. After signing in, the app remembers you on that device.
- **Actions:** sign in. A wrong email address or password gives an error message.
- **V2:** no longer shown on the first visit, because you start with a guest account. You open it from Settings. Only if starting a guest account fails is it shown instead of the app, with a button to try again without an account.

## Dialogs

### 8. Plan and edit batch

- **Shows:** recipe, date, number of servings, and for each serving whether it is scheduled (day and meal slot) or stays free.
- **Actions:** save and add the ingredients to the shopping list, open the recipe with the amounts for the servings of this batch, and plan the same recipe and servings again (a week later by default, or today if that has passed). For a batch that has not been confirmed yet, also: move, change the number of servings and cancel.

### 9. Confirm cooking day

- **Shows:** the batch with the planned number of servings.
- **Actions:** enter the actual number of servings and confirm. With fewer servings you choose which containers are dropped, with free containers preselected first, then the most recently scheduled ones. Containers whose time has already passed are immediately marked as eaten.

### 10. Schedule container

- **Shows:** from the week view, a choice of meal slot (dinner by default, or the last slot of the day if dinner is turned off) and the free containers per recipe. From the prep stock, a choice of day and meal slot.
- **Actions:** link a container to a day and meal slot.

### 11. Container

- **Shows:** recipe, cooking date, status and the moment it is scheduled for.
- **Actions:** move to a different moment, put back as a free container, and discard. Discarding is also possible afterwards, for a container that has already been marked as eaten.
