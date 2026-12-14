# Prep Planner

A meal prep planner. You plan cooking sessions (batches), split them into containers, put those on a weekly planner and keep track of what's in your prep stock. It also makes a shopping list from your batches.

The UI is in Dutch by default. You can switch it to English in the settings.

## Features

- **Recipes**: ingredients per serving, steps, an optional photo, and amounts that scale to any number of servings
- **Planner**: a week view with your meals by breakfast, lunch and dinner, plus your cooking days
- **Batches**: plan a recipe for a date, then confirm what you actually cooked
- **Prep stock**: every container you have at home
- **Shopping list**: add a batch's ingredients with one tap

## Tech stack

React 19, TypeScript, Vite, Tailwind CSS, React Aria Components, TanStack Query and React Router, with Supabase for auth, the database and storage. Hosted on Vercel.

## Getting started

Requirements: Node 24 and pnpm.

1. Install dependencies:
   ```bash
   pnpm install
   ```
2. Copy `.env.example` to `.env.local` and fill in your Supabase URL and publishable key.
3. Start the dev server:
   ```bash
   pnpm dev
   ```
