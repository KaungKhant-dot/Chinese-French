# Project Blueprint: 5-User Chinese & French Learning App

## 1. Core Goal
A minimalist, Duolingo-inspired web app for **5 dedicated learners** to go from Basic (A1) to Daily Speaker in **Chinese** and **French**.
- **Key Features:** Daily Streak, XP & Rewards, curated timestamped YouTube clips, and a Personalized AI Tutor that adapts to each user's logged mistakes.
- **Scale:** 5 users max. Prioritize simplicity, speed, and 100% free-tier infrastructure.

## 2. Tech Stack (Strict — Do Not Swap)
- **Framework:** Next.js (App Router) + TypeScript
- **Styling & UI:** Tailwind CSS + Shadcn UI (clean, minimalist, mobile-first, uncluttered)
- **Database:** PostgreSQL (Supabase or Neon)
- **Video Player:** `react-youtube` (IFrame API with start/end timestamps)
- **AI Tutor:** Google Gemini API (`@google/genai`, `gemini-2.5-flash`) — server-side only
- **Hosting:** Vercel (Free Tier)

## 3. UI/UX Rules
- **3-Screen Loop:** Home (streak flame + XP header, language toggle, vertical lesson path) → Lesson (timestamped YouTube clip + 1 flashcard at a time) → Reward (+10 XP + streak update).
- **Zero Friction:** No clutter, no complex menus, mobile-first layout.

## 4. Database Schema (4 Tables Only)
```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  target_language TEXT NOT NULL CHECK (target_language IN ('chinese', 'french')),
  current_streak INT DEFAULT 0,
  total_xp INT DEFAULT 0,
  last_active_date DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE lessons (
  id SERIAL PRIMARY KEY,
  language TEXT NOT NULL CHECK (language IN ('chinese', 'french')),
  level TEXT NOT NULL,
  order_index INT NOT NULL,
  title TEXT NOT NULL,
  youtube_video_id TEXT,
  clip_start_sec INT DEFAULT 0,
  clip_end_sec INT DEFAULT 60,
  flashcards JSONB NOT NULL
);

CREATE TABLE progress (
  id SERIAL PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  lesson_id INT REFERENCES lessons(id) ON DELETE CASCADE,
  completed_at TIMESTAMPTZ DEFAULT NOW(),
  score INT NOT NULL,
  UNIQUE(user_id, lesson_id)
);

CREATE TABLE mistakes (
  id SERIAL PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  language TEXT NOT NULL CHECK (language IN ('chinese', 'french')),
  word_or_phrase TEXT NOT NULL,
  error_type TEXT NOT NULL,
  user_answer TEXT,
  correct_answer TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

## 5. Build Roadmap (Vertical Slices)
- **Slice 1 (Core Loop):** Hardcoded test user, Home screen, Lesson screen (flashcards only), mistake logging to `mistakes` table, Reward screen (+10 XP, streak +1).
- **Slice 2 (Video + AI Tutor):** Timestamped YouTube clip step before flashcards + `/api/tutor` route that reads the user's last 10 rows from `mistakes` and injects them into the Gemini system prompt + mobile-first AI Practice chat UI.
- **Slice 3 (Auth & Deploy):** Simple login for the 5 users + deploy to Vercel.

## 6. Agent Rules
- Build only the slice explicitly requested by the user.
- Do not add extra tables, unused libraries, or unrequested features.
- Keep all API keys strictly on the server side (`.env.local`).

## 7. Multi-Language & Mother-Tongue Architecture Notes
- **Mother Languages (Helper UI & Explanations):** Learners can switch between **English**, **Burmese (`မြန်မာ`)**, or **Both (`EN + မြန်မာ`)** at any time; flashcard JSONB items carry `prompt`, `prompt_my`, `tip`, and `tip_my`.
- **Adding New Target Courses (Japanese, Korean, Spanish, Thai, etc.):**
  1. Register the language config (`bcp47`, `matcherStrategy`, `tileStrategy`) in `lib/languages.ts`.
  2. Widen the `CHECK` constraints on `users.target_language`, `lessons.language`, and `mistakes.language` in PostgreSQL and seed lessons.
