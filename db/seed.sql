-- Reference DDL & Full 10-Lesson A1 Curriculum Seed (Chinese & French)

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

-- ==========================================
-- CHINESE A1 LESSONS (5 Lessons, 6 Cards Each)
-- ==========================================

INSERT INTO lessons (language, level, order_index, title, youtube_video_id, clip_start_sec, clip_end_sec, flashcards)
VALUES
  (
    'chinese',
    'A1',
    1,
    'Basic Greetings',
    'eot1yU8hRZA',
    10,
    75,
    '[
      {"prompt": "Hello", "answer": "你好", "pinyin": "nǐ hǎo", "tip": "The universal everyday greeting in Mandarin—safe to use with anyone at any time of day.", "error_type": "greetings"},
      {"prompt": "Good morning", "answer": "早上好", "pinyin": "zǎoshang hǎo", "tip": "Use this warm morning greeting before noon; friends often shorten it to just 早 (zǎo).", "error_type": "greetings"},
      {"prompt": "Good evening", "answer": "晚上好", "pinyin": "wǎnshang hǎo", "tip": "Used when greeting someone in the evening, whereas 晚安 (wǎn''ān) is for saying goodnight.", "error_type": "greetings"},
      {"prompt": "How are you?", "answer": "你好吗", "pinyin": "nǐ hǎo ma", "tip": "Adding the question particle 吗 (ma) at the end turns ''Hello'' into ''How are you?''.", "error_type": "greetings"},
      {"prompt": "I am doing well", "answer": "我很好", "pinyin": "wǒ hěn hǎo", "tip": "Pairing 很 (hěn) with 好 (hǎo) is the most natural everyday reply to ''How are you?''.", "error_type": "greetings"},
      {"prompt": "Goodbye", "answer": "再见", "pinyin": "zàijiàn", "tip": "Literally means ''see you again'' and works politely in both casual and formal settings.", "error_type": "greetings"}
    ]'::jsonb
  ),
  (
    'chinese',
    'A1',
    2,
    'Introducing Yourself',
    '_lynn2o5pf0',
    15,
    80,
    '[
      {"prompt": "My name is Li Ming", "answer": "我叫李明", "pinyin": "wǒ jiào Lǐ Míng", "tip": "Swap 李明 (Lǐ Míng) with your own name right after 我叫 (wǒ jiào) to introduce yourself.", "error_type": "introductions"},
      {"prompt": "What is your name?", "answer": "你叫什么名字", "pinyin": "nǐ jiào shénme míngzi", "tip": "Literally ''You are called what name?''—Mandarin keeps question words in the answer''s spot.", "error_type": "introductions"},
      {"prompt": "Nice to meet you", "answer": "认识你很高兴", "pinyin": "rènshi nǐ hěn gāoxìng", "tip": "Say this right after learning someone''s name when meeting for the first time.", "error_type": "introductions"},
      {"prompt": "I am a student", "answer": "我是学生", "pinyin": "wǒ shì xuésheng", "tip": "Place 我是 (wǒ shì) directly before a role or nationality without needing an article like ''a''.", "error_type": "introductions"},
      {"prompt": "Can you speak English?", "answer": "你会说英语吗", "pinyin": "nǐ huì shuō Yīngyǔ ma", "tip": "会 (huì) expresses a learned skill like speaking a language, paired with 吗 (ma) for a question.", "error_type": "introductions"},
      {"prompt": "I can speak a little Chinese", "answer": "我会说一点中文", "pinyin": "wǒ huì shuō yìdiǎn Zhōngwén", "tip": "A humble, friendly icebreaker that native speakers love hearing from learners.", "error_type": "introductions"}
    ]'::jsonb
  ),
  (
    'chinese',
    'A1',
    3,
    'Numbers & Counting',
    'WoKI-FUQRGw',
    15,
    80,
    '[
      {"prompt": "One (1)", "answer": "一", "pinyin": "yī", "accepted_answers": ["1"], "tip": "Pronounced with a high, steady first tone (yī) when counting standalone numbers.", "error_type": "numbers"},
      {"prompt": "Two (2)", "answer": "二", "pinyin": "èr", "accepted_answers": ["2"], "tip": "Use 二 (èr) when counting 1-2-3, and 两 (liǎng) when counting items with measure words.", "error_type": "numbers"},
      {"prompt": "Three (3)", "answer": "三", "pinyin": "sān", "accepted_answers": ["3"], "tip": "Three simple horizontal strokes make 三 one of the easiest Chinese characters to remember.", "error_type": "numbers"},
      {"prompt": "Five (5)", "answer": "五", "pinyin": "wǔ", "accepted_answers": ["5"], "tip": "Use a dipping third tone (wǔ) that falls low and rises slightly at the end.", "error_type": "numbers"},
      {"prompt": "Eight (8)", "answer": "八", "pinyin": "bā", "accepted_answers": ["8"], "tip": "Considered the luckiest number in Chinese because 八 sounds like 发 (prosperity).", "error_type": "numbers"},
      {"prompt": "Ten (10)", "answer": "十", "pinyin": "shí", "accepted_answers": ["10"], "tip": "Combine 十 with 1–9 effortlessly: 十一 (11) is ''ten-one'' and 二十 (20) is ''two-ten''.", "error_type": "numbers"}
    ]'::jsonb
  ),
  (
    'chinese',
    'A1',
    4,
    'Ordering Food & Drinks',
    'yDhvIjkCE-c',
    10,
    75,
    '[
      {"prompt": "I want this one", "answer": "我要这个", "pinyin": "wǒ yào zhège", "tip": "Your ultimate restaurant survival phrase—point at any dish on the menu and say 我要这个.", "error_type": "food_ordering"},
      {"prompt": "Please give me the menu", "answer": "请给我菜单", "pinyin": "qǐng gěi wǒ càidān", "tip": "Starting a request with 请 (qǐng) immediately makes it courteous to restaurant staff.", "error_type": "food_ordering"},
      {"prompt": "A glass of water", "answer": "一杯水", "pinyin": "yì bēi shuǐ", "tip": "杯 (bēi) is the measure word for cups and glasses—use it for water, tea, or coffee.", "error_type": "food_ordering"},
      {"prompt": "A cup of coffee", "answer": "一杯咖啡", "pinyin": "yì bēi kāfēi", "tip": "咖啡 (kāfēi) is borrowed directly from the sound of ''coffee'', making it effortless to recall.", "error_type": "food_ordering"},
      {"prompt": "Very delicious", "answer": "很好吃", "pinyin": "hěn hǎochī", "tip": "Use 好吃 (hǎochī) to praise delicious food, and 好喝 (hǎohē) to praise tasty drinks.", "error_type": "food_ordering"},
      {"prompt": "Check, please", "answer": "买单", "pinyin": "mǎidān", "tip": "Wave gently to your server and say 买单 (mǎidān) whenever you are ready for the bill.", "error_type": "food_ordering"}
    ]'::jsonb
  ),
  (
    'chinese',
    'A1',
    5,
    'Everyday Polite Phrases',
    'upHVGctLFT0',
    10,
    75,
    '[
      {"prompt": "Thank you", "answer": "谢谢", "pinyin": "xièxie", "tip": "The second 谢 softens to a light neutral tone, so say it smoothly as ''xiè-xie''.", "error_type": "politeness"},
      {"prompt": "You''re welcome", "answer": "不客气", "pinyin": "bú kèqi", "tip": "Notice 不 rises to a second tone (bú) whenever it precedes a fourth-tone syllable like 客 (kè).", "error_type": "politeness"},
      {"prompt": "I''m sorry", "answer": "对不起", "pinyin": "duìbuqǐ", "tip": "Reserve 对不起 for sincere apologies when you have made a real mistake.", "error_type": "politeness"},
      {"prompt": "No problem / It''s okay", "answer": "没关系", "pinyin": "méi guānxi", "tip": "The natural, reassuring response to 对不起 to let someone know everything is fine.", "error_type": "politeness"},
      {"prompt": "Excuse me / Pardon me", "answer": "不好意思", "pinyin": "bù hǎoyìsi", "tip": "Used constantly in daily life for light apologies, like squeezing past someone on a bus.", "error_type": "politeness"},
      {"prompt": "Excuse me, may I ask...", "answer": "请问", "pinyin": "qǐngwèn", "tip": "Start any question to a stranger with 请问 to get their attention politely.", "error_type": "politeness"}
    ]'::jsonb
  ),

-- ==========================================
-- FRENCH A1 LESSONS (5 Lessons, 6 Cards Each)
-- ==========================================

  (
    'french',
    'A1',
    1,
    'Basic Greetings',
    '3iTx3H6NHRk',
    10,
    75,
    '[
      {"prompt": "Hello / Good morning", "answer": "Bonjour", "pronunciation": "bohn-ZHOOR", "tip": "Always begin every shop, café, or street interaction in France with a polite Bonjour.", "error_type": "greetings"},
      {"prompt": "Good evening", "answer": "Bonsoir", "pronunciation": "bohn-SWAHR", "tip": "Switch from Bonjour to Bonsoir around late afternoon or early evening (around 6 PM).", "error_type": "greetings"},
      {"prompt": "Hi (informal)", "answer": "Salut", "pronunciation": "sah-LU", "tip": "Drop the silent final ''t''—this casual greeting works for both ''Hi'' and ''Bye'' with friends.", "error_type": "greetings"},
      {"prompt": "How''s it going? / I''m fine", "answer": "Ça va", "pronunciation": "sah VAH", "tip": "Use rising intonation to ask ''Ça va ?'' and a relaxed tone to answer ''Ça va !''.", "error_type": "greetings"},
      {"prompt": "Goodbye", "answer": "Au revoir", "pronunciation": "oh ruh-VWAHR", "tip": "The standard polite French farewell, literally meaning ''until we see each other again''.", "error_type": "greetings"},
      {"prompt": "See you soon", "answer": "À bientôt", "pronunciation": "ah byehn-TOH", "tip": "A warm way to say goodbye when you expect to meet or speak again soon.", "error_type": "greetings"}
    ]'::jsonb
  ),
  (
    'french',
    'A1',
    2,
    'Introducing Yourself',
    'tCd_4uCD5eo',
    15,
    80,
    '[
      {"prompt": "My name is Marie", "answer": "Je m''appelle Marie", "pronunciation": "zhuh mah-PELL mah-REE", "tip": "Literally ''I call myself Marie''—replace Marie with your own name to introduce yourself.", "error_type": "introductions"},
      {"prompt": "What is your name? (formal)", "answer": "Comment vous appelez-vous", "pronunciation": "koh-MAHN vooz ah-play VOO", "tip": "Link vous and appelez smoothly with a ''z'' sound when asking an adult politely.", "error_type": "introductions"},
      {"prompt": "Nice to meet you", "answer": "Enchanté", "pronunciation": "ahn-shahn-TAY", "accepted_answers": ["Enchantée"], "tip": "Literally ''delighted''—pronounced identically whether spelled Enchanté or Enchantée.", "error_type": "introductions"},
      {"prompt": "I live in Paris", "answer": "J''habite à Paris", "pronunciation": "zhah-BEET ah pah-REE", "tip": "Pair J''habite à with any city name; remember that the ''h'' in habite is completely silent.", "error_type": "introductions"},
      {"prompt": "Do you speak English?", "answer": "Parlez-vous anglais", "pronunciation": "par-lay VOO ahn-GLEH", "tip": "Lead with ''Bonjour, excusez-moi'' before asking this for a warm, helpful response.", "error_type": "introductions"},
      {"prompt": "I speak a little French", "answer": "Je parle un peu français", "pronunciation": "zhuh PARL uhn puh frahn-SEH", "tip": "Even a modest effort in French earns immediate appreciation and patience from locals.", "error_type": "introductions"}
    ]'::jsonb
  ),
  (
    'french',
    'A1',
    3,
    'Numbers & Counting',
    'H2-REbL2OU0',
    20,
    85,
    '[
      {"prompt": "One (1)", "answer": "Un", "pronunciation": "uhn", "accepted_answers": ["1"], "tip": "Un serves both as the number ''one'' and the masculine word for ''a'' or ''an''.", "error_type": "numbers"},
      {"prompt": "Two (2)", "answer": "Deux", "pronunciation": "duh", "accepted_answers": ["2"], "tip": "The ''x'' is silent alone, but links as a ''z'' sound before a vowel (like deux amis).", "error_type": "numbers"},
      {"prompt": "Three (3)", "answer": "Trois", "pronunciation": "trwah", "accepted_answers": ["3"], "tip": "Keep the final ''s'' silent and glide smoothly into the open ''wah'' sound.", "error_type": "numbers"},
      {"prompt": "Five (5)", "answer": "Cinq", "pronunciation": "sank", "accepted_answers": ["5"], "tip": "Unlike most French final letters, the ''q'' at the end of cinq is pronounced crisply as ''k''.", "error_type": "numbers"},
      {"prompt": "Ten (10)", "answer": "Dix", "pronunciation": "dees", "accepted_answers": ["10"], "tip": "When counting standalone numbers, the ''x'' at the end of dix sounds like a clear ''s''.", "error_type": "numbers"},
      {"prompt": "Twenty (20)", "answer": "Vingt", "pronunciation": "vahn", "accepted_answers": ["20"], "tip": "Both the ''g'' and ''t'' at the end of vingt stay silent when counting to twenty.", "error_type": "numbers"}
    ]'::jsonb
  ),
  (
    'french',
    'A1',
    4,
    'Ordering Food & Drinks',
    'tpa3xSvKSdU',
    10,
    75,
    '[
      {"prompt": "I would like", "answer": "Je voudrais", "pronunciation": "zhuh voo-DREH", "tip": "Much politer than Je veux (''I want'')—use Je voudrais whenever ordering food or drinks.", "error_type": "food_ordering"},
      {"prompt": "A coffee, please", "answer": "Un café, s''il vous plaît", "pronunciation": "uhn kah-FAY seel voo PLEH", "tip": "Ordering un café in France brings an espresso; ask for un café allongé for a longer cup.", "error_type": "food_ordering"},
      {"prompt": "Some water, please", "answer": "De l''eau, s''il vous plaît", "pronunciation": "duh LOH seel voo PLEH", "tip": "Ask for une carafe d''eau at restaurants if you want complimentary tap water for the table.", "error_type": "food_ordering"},
      {"prompt": "The menu, please", "answer": "La carte, s''il vous plaît", "pronunciation": "lah KART seel voo PLEH", "tip": "La carte is the full à-la-carte menu, while le menu usually refers to a fixed-price set meal.", "error_type": "food_ordering"},
      {"prompt": "It''s delicious", "answer": "C''est délicieux", "pronunciation": "seh day-lee-SYUH", "tip": "A lovely compliment to offer when your server asks how everything tastes.", "error_type": "food_ordering"},
      {"prompt": "The bill, please", "answer": "L''addition, s''il vous plaît", "pronunciation": "lah-dee-SYOHN seel voo PLEH", "tip": "French servers won''t rush your table, so always ask for l''addition when you are ready to pay.", "error_type": "food_ordering"}
    ]'::jsonb
  ),
  (
    'french',
    'A1',
    5,
    'Everyday Polite Phrases',
    'Ke9aDDtbLQ0',
    15,
    80,
    '[
      {"prompt": "Thank you very much", "answer": "Merci beaucoup", "pronunciation": "mehr-SEE boh-KOO", "tip": "Always pair merci with beaucoup (never très) to say ''thank you very much''.", "error_type": "politeness"},
      {"prompt": "You''re welcome (casual)", "answer": "De rien", "pronunciation": "duh RYEHN", "tip": "Literally ''of nothing'' for everyday replies; switch to Je vous en prie in formal settings.", "error_type": "politeness"},
      {"prompt": "Please (formal)", "answer": "S''il vous plaît", "pronunciation": "seel voo PLEH", "tip": "Use S''il vous plaît with strangers or staff, and S''il te plaît with close friends.", "error_type": "politeness"},
      {"prompt": "Excuse me", "answer": "Excusez-moi", "pronunciation": "ex-ku-zay MWAH", "tip": "Use Excusez-moi to politely get someone''s attention before asking directions or help.", "error_type": "politeness"},
      {"prompt": "Sorry / Pardon me", "answer": "Pardon", "pronunciation": "par-DOHN", "tip": "Say Pardon when stepping past people on a crowded metro or after a minor bump.", "error_type": "politeness"},
      {"prompt": "I don''t understand", "answer": "Je ne comprends pas", "pronunciation": "zhuh nuh kohm-PRAHN pah", "tip": "Wrapping the verb with ne ... pas forms a clean negative sentence in French.", "error_type": "politeness"}
    ]'::jsonb
  );
