# DailySpeak — Chinese & French Learning App

A minimalist, mobile-first language learning web app for dedicated learners progressing from **A1** to **Daily Speaker** in **Chinese** and **French**.

## Live App
- **Production URL:** [https://chinese-french-app.vercel.app](https://chinese-french-app.vercel.app)
- **Repository:** [https://github.com/KaungKhant-dot/Chinese-French](https://github.com/KaungKhant-dot/Chinese-French)

## Tech Stack
- **Framework:** Next.js (App Router) + TypeScript
- **UI & Styling:** Tailwind CSS + Shadcn UI
- **Database:** Neon Serverless PostgreSQL (`postgres`, server-side only)

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env.local` and set your pooled PostgreSQL connection string (kept strictly server-side and ignored by Git):
   ```bash
   cp .env.example .env.local
   ```

3. Apply the 4-table schema in [`db/seed.sql`](./db/seed.sql) if starting with a fresh database, then start the dev server:
   ```bash
   npm run dev
   ```
