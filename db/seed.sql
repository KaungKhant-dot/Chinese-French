-- Reference DDL & Starter Seed for Slice 1 (4 Tables Only)

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  target_language TEXT NOT NULL CHECK (target_language IN ('chinese', 'french')),
  current_streak INT DEFAULT 0,
  total_xp INT DEFAULT 0,
  last_active_date DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS lessons (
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

CREATE TABLE IF NOT EXISTS progress (
  id SERIAL PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  lesson_id INT REFERENCES lessons(id) ON DELETE CASCADE,
  completed_at TIMESTAMPTZ DEFAULT NOW(),
  score INT NOT NULL,
  UNIQUE(user_id, lesson_id)
);

CREATE TABLE IF NOT EXISTS mistakes (
  id SERIAL PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  language TEXT NOT NULL CHECK (language IN ('chinese', 'french')),
  word_or_phrase TEXT NOT NULL,
  error_type TEXT NOT NULL,
  user_answer TEXT,
  correct_answer TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO users (id, name, email, target_language, current_streak, total_xp)
VALUES (
  '00000000-0000-4000-8000-000000000001',
  'Test Learner',
  'learner@example.com',
  'chinese',
  0,
  0
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO lessons (language, level, order_index, title, flashcards)
VALUES
  (
    'chinese',
    'A1',
    1,
    'Essential Greetings',
    '[
      {"prompt": "你好", "pinyin": "nǐ hǎo", "answer": "Hello", "options": ["Hello", "Thank you", "Goodbye", "Sorry"], "error_type": "vocabulary"},
      {"prompt": "谢谢", "pinyin": "xièxie", "answer": "Thank you", "options": ["Good morning", "Thank you", "Please", "Excuse me"], "error_type": "vocabulary"},
      {"prompt": "Type in English: 再见 (zàijiàn)", "word_or_phrase": "再见", "answer": "Goodbye", "error_type": "translation"}
    ]'::jsonb
  ),
  (
    'french',
    'A1',
    1,
    'Bonjour & Basics',
    '[
      {"prompt": "Bonjour", "answer": "Hello", "options": ["Hello", "Goodbye", "Thank you", "Night"], "error_type": "vocabulary"},
      {"prompt": "Merci beaucoup", "answer": "Thank you very much", "options": ["See you soon", "Thank you very much", "Excuse me", "Yes please"], "error_type": "vocabulary"},
      {"prompt": "Type in English: Au revoir", "word_or_phrase": "Au revoir", "answer": "Goodbye", "error_type": "translation"}
    ]'::jsonb
  );
