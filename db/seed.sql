-- Reference DDL & Full 10-Lesson A1 Curriculum Seed (Chinese & French with English + Burmese Mother-Tongue Support)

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
-- CHINESE A1 LESSONS (5 Lessons, 6 Cards Each — EN + မြန်မာ)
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
      {"prompt": "Hello", "prompt_my": "မင်္ဂလာပါ", "answer": "你好", "pinyin": "nǐ hǎo", "tip": "The universal everyday greeting in Mandarin—safe to use with anyone at any time of day.", "tip_my": "အချိန်မရွေး မည်သူ့ကိုမဆို နှုတ်ဆက်နိုင်သော အသုံးအများဆုံး တရုတ်စကား ဖြစ်ပါသည်။", "error_type": "greetings"},
      {"prompt": "Good morning", "prompt_my": "မင်္ဂလာနံနက်ခင်းပါ", "answer": "早上好", "pinyin": "zǎoshang hǎo", "tip": "Use this warm morning greeting before noon; friends often shorten it to just 早 (zǎo).", "tip_my": "မနက်ပိုင်း နှုတ်ဆက်စကားဖြစ်ပြီး ရင်းနှီးသူချင်း 早 (zǎo) ဟု အတိုချုံး ပြောလေ့ရှိသည်။", "error_type": "greetings"},
      {"prompt": "Good evening", "prompt_my": "မင်္ဂလာညနေခင်းပါ", "answer": "晚上好", "pinyin": "wǎnshang hǎo", "tip": "Used when greeting someone in the evening, whereas 晚安 (wǎn''ān) is for saying goodnight.", "tip_my": "ညနေနှင့် ညပိုင်းတွေ့ဆုံချိန် သုံးပြီး အိပ်ရာဝင်နှုတ်ဆက်ချိန်တွင်မူ 晚安 (wǎn''ān) ကို သုံးပါသည်။", "error_type": "greetings"},
      {"prompt": "How are you?", "prompt_my": "နေကောင်းလား", "answer": "你好吗", "pinyin": "nǐ hǎo ma", "tip": "Adding the question particle 吗 (ma) at the end turns ''Hello'' into ''How are you?''.", "tip_my": "你好 နောက်တွင် မေးခွန်းစကားလုံး 吗 (ma) ထည့်လိုက်ခြင်းဖြင့် ''နေကောင်းလား'' ဟူသော မေးခွန်းဖြစ်သွားပါသည်။", "error_type": "greetings"},
      {"prompt": "I am doing well", "prompt_my": "ကျွန်တော်/ကျွန်မ နေကောင်းပါတယ်", "answer": "我很好", "pinyin": "wǒ hěn hǎo", "tip": "Pairing 很 (hěn) with 好 (hǎo) is the most natural everyday reply to ''How are you?''.", "tip_my": "好 (ကောင်းသည်) ရှေ့တွင် 很 (hěn) တွဲသုံးခြင်းက တရုတ်စကားပြောတွင် အသဘာဝဆုံး အဖြေဖြစ်ပါသည်။", "error_type": "greetings"},
      {"prompt": "Goodbye", "prompt_my": "နောက်မှပြန်တွေ့မယ် (တာ့တာ)", "answer": "再见", "pinyin": "zàijiàn", "tip": "Literally means ''see you again'' and works politely in both casual and formal settings.", "tip_my": "တိုက်ရိုက်အဓိပ္ပာယ်မှာ ''နောက်တစ်ကြိမ် ပြန်တွေ့ကြမယ်'' ဖြစ်ပြီး မည်သည့်အခြေအနေတွင်မဆို သုံးနိုင်သည်။", "error_type": "greetings"}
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
      {"prompt": "My name is Li Ming", "prompt_my": "ကျွန်တော့်/ကျွန်မ နာမည် လီမင် ပါ", "answer": "我叫李明", "pinyin": "wǒ jiào Lǐ Míng", "tip": "Swap 李明 (Lǐ Míng) with your own name right after 我叫 (wǒ jiào) to introduce yourself.", "tip_my": "我叫 (wǒ jiào) နောက်တွင် မိမိနာမည်ကို အစားထိုးထည့်ပြီး အလွယ်တကူ မိတ်ဆက်နိုင်ပါသည်။", "error_type": "introductions"},
      {"prompt": "What is your name?", "prompt_my": "သင့်နာမည် ဘယ်လိုခေါ်လဲ", "answer": "你叫什么名字", "pinyin": "nǐ jiào shénme míngzi", "tip": "Literally ''You are called what name?''—Mandarin keeps question words in the answer''s spot.", "tip_my": "တရုတ်ဘာသာတွင် မေးခွန်းစကားလုံး 什么 (ဘာ) ကို အဖြေထည့်မည့်နေရာ၌ တိုက်ရိုက်ထားပြီး မေးရပါသည်။", "error_type": "introductions"},
      {"prompt": "Nice to meet you", "prompt_my": "သင့်ကို သိကျွမ်းရတာ ဝမ်းသာပါတယ်", "answer": "认识你很高兴", "pinyin": "rènshi nǐ hěn gāoxìng", "tip": "Say this right after learning someone''s name when meeting for the first time.", "tip_my": "လူသစ်တစ်ဦးနှင့် စတင်မိတ်ဆက်ပြီးချိန်တွင် ရင်းနှီးဖော်ရွေစွာ ပြောဆိုသုံးနှုန်းနိုင်ပါသည်။", "error_type": "introductions"},
      {"prompt": "I am a student", "prompt_my": "ကျွန်တော်/ကျွန်မ ကျောင်းသား ဖြစ်ပါတယ်", "answer": "我是学生", "pinyin": "wǒ shì xuésheng", "tip": "Place 我是 (wǒ shì) directly before a role or nationality without needing an article like ''a''.", "tip_my": "我是 (wǒ shì) နောက်တွင် အလုပ်အကိုင် သို့မဟုတ် နိုင်ငံသားကို တိုက်ရိုက်တွဲသုံးနိုင်ပါသည်။", "error_type": "introductions"},
      {"prompt": "Can you speak English?", "prompt_my": "အင်္ဂလိပ်စကား ပြောတတ်လား", "answer": "你会说英语吗", "pinyin": "nǐ huì shuō Yīngyǔ ma", "tip": "会 (huì) expresses a learned skill like speaking a language, paired with 吗 (ma) for a question.", "tip_my": "သင်ယူထားသော ဘာသာစကား/ကျွမ်းကျင်မှုကို ပြောနိုင်ကြောင်းမေးရာတွင် 会 (huì) ကို သုံးပါသည်။", "error_type": "introductions"},
      {"prompt": "I can speak a little Chinese", "prompt_my": "တရုတ်စကား နည်းနည်း ပြောတတ်ပါတယ်", "answer": "我会说一点中文", "pinyin": "wǒ huì shuō yìdiǎn Zhōngwén", "tip": "A humble, friendly icebreaker that native speakers love hearing from learners.", "tip_my": "一点 (yìdiǎn - အနည်းငယ်) ထည့်ပြောခြင်းဖြင့် မိတ်ဆွေဖွဲ့ရာတွင် အလွန်အသုံးဝင်သော စကားစုဖြစ်သည်။", "error_type": "introductions"}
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
      {"prompt": "One (1)", "prompt_my": "တစ် (၁)", "answer": "一", "pinyin": "yī", "accepted_answers": ["1"], "tip": "Pronounced with a high, steady first tone (yī) when counting standalone numbers.", "tip_my": "သီးသန့်ဂဏန်း ရေတွက်ချိန်တွင် အသံမြင့်ပြီး တည်ငြိမ်သော ပထမအသံ (yī) ဖြင့် ရွတ်ဆိုပါ။", "error_type": "numbers"},
      {"prompt": "Two (2)", "prompt_my": "နှစ် (၂)", "answer": "二", "pinyin": "èr", "accepted_answers": ["2"], "tip": "Use 二 (èr) when counting 1-2-3, and 两 (liǎng) when counting items with measure words.", "tip_my": "၁၊ ၂၊ ၃ ရေတွက်ရာတွင် 二 (èr) ကိုသုံးပြီး ပစ္စည်းအရေအတွက်ပြရာတွင် 两 (liǎng) ကို သုံးပါသည်။", "error_type": "numbers"},
      {"prompt": "Three (3)", "prompt_my": "သုံး (၃)", "answer": "三", "pinyin": "sān", "accepted_answers": ["3"], "tip": "Three simple horizontal strokes make 三 one of the easiest Chinese characters to remember.", "tip_my": "အလျားလိုက် မျဉ်းသုံးကြောင်းတည်းဖြင့် ရေးသားထား၍ မှတ်မိရအလွယ်ဆုံး တရုတ်စာလုံး ဖြစ်ပါသည်။", "error_type": "numbers"},
      {"prompt": "Five (5)", "prompt_my": "ငါး (၅)", "answer": "五", "pinyin": "wǔ", "accepted_answers": ["5"], "tip": "Use a dipping third tone (wǔ) that falls low and rises slightly at the end.", "tip_my": "အသံနိမ့်ဆင်းပြီးမှ အနည်းငယ်ပြန်တက်သော တတိယအသံ (wǔ) ဖြင့် ပီသစွာ ရွတ်ဆိုပါ။", "error_type": "numbers"},
      {"prompt": "Eight (8)", "prompt_my": "ရှစ် (၈)", "answer": "八", "pinyin": "bā", "accepted_answers": ["8"], "tip": "Considered the luckiest number in Chinese because 八 sounds like 发 (prosperity).", "tip_my": "ချမ်းသာကြွယ်ဝခြင်း (发) နှင့် အသံထွက်ဆင်တူသောကြောင့် တရုတ်လူမျိုးတို့ အကြိုက်ဆုံး ကံကောင်းစေသောဂဏန်း ဖြစ်သည်။", "error_type": "numbers"},
      {"prompt": "Ten (10)", "prompt_my": "တစ်ဆယ် (၁၀)", "answer": "十", "pinyin": "shí", "accepted_answers": ["10"], "tip": "Combine 十 with 1–9 effortlessly: 十一 (11) is ''ten-one'' and 二十 (20) is ''two-ten''.", "tip_my": "十 နှင့် ၁ မှ ၉ ပေါင်းစပ်၍ 十一 (၁၁)၊ 二十 (၂၀) စသည်ဖြင့် အလွယ်တကူ ဆက်လက်ရေတွက်နိုင်သည်။", "error_type": "numbers"}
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
      {"prompt": "I want this one", "prompt_my": "ဒါလေး လိုချင်ပါတယ်", "answer": "我要这个", "pinyin": "wǒ yào zhège", "tip": "Your ultimate restaurant survival phrase—point at any dish on the menu and say 我要这个.", "tip_my": "စားသောက်ဆိုင် မီနူးပေါ်မှ ဟင်းပွဲကို လက်ညှိုးထိုးပြီး အလွယ်ဆုံး မှာယူနိုင်သော စကားစုဖြစ်သည်။", "error_type": "food_ordering"},
      {"prompt": "Please give me the menu", "prompt_my": "မီနူးလေး ပေးပါဦး", "answer": "请给我菜单", "pinyin": "qǐng gěi wǒ càidān", "tip": "Starting a request with 请 (qǐng) immediately makes it courteous to restaurant staff.", "tip_my": "ဝါကျအစတွင် 请 (qǐng - ကျေးဇူးပြု၍) ထည့်ပြောခြင်းက ဆိုင်ဝန်ထမ်းအား ယဉ်ကျေးစွာ တောင်းဆိုရာရောက်သည်။", "error_type": "food_ordering"},
      {"prompt": "A glass of water", "prompt_my": "ရေ တစ်ခွက်", "answer": "一杯水", "pinyin": "yì bēi shuǐ", "tip": "杯 (bēi) is the measure word for cups and glasses—use it for water, tea, or coffee.", "tip_my": "杯 (bēi) သည် ဖန်ခွက်/ကော်ဖီခွက်တို့အတွက် သုံးသော အရေအတွက်ပြစကားလုံး (မျိုးပြပစ္စည်း) ဖြစ်သည်။", "error_type": "food_ordering"},
      {"prompt": "A cup of coffee", "prompt_my": "ကော်ဖီ တစ်ခွက်", "answer": "一杯咖啡", "pinyin": "yì bēi kāfēi", "tip": "咖啡 (kāfēi) is borrowed directly from the sound of ''coffee'', making it effortless to recall.", "tip_my": "咖啡 (kāfēi) သည် English စကားလုံး ''coffee'' အသံထွက်ကို တိုက်ရိုက်မွေးစားထား၍ မှတ်ရလွယ်ကူသည်။", "error_type": "food_ordering"},
      {"prompt": "Very delicious", "prompt_my": "အရမ်း စားလို့ကောင်းတယ်", "answer": "很好吃", "pinyin": "hěn hǎochī", "tip": "Use 好吃 (hǎochī) to praise delicious food, and 好喝 (hǎohē) to praise tasty drinks.", "tip_my": "အစားအစာ အရသာရှိကြောင်း ချီးမွမ်းရာတွင် 好吃 ကိုသုံးပြီး သောက်စရာအတွက် 好喝 (hǎohē) ကို သုံးပါသည်။", "error_type": "food_ordering"},
      {"prompt": "Check, please", "prompt_my": "ရှင်းမယ် (ဘေလ်ပေးပါ)", "answer": "买单", "pinyin": "mǎidān", "tip": "Wave gently to your server and say 买单 (mǎidān) whenever you are ready for the bill.", "tip_my": "စားသောက်ပြီး၍ ငွေရှင်းလိုသောအခါ ဝန်ထမ်းအား 买单 (mǎidān) ဟု ခေါ်ပြောနိုင်ပါသည်။", "error_type": "food_ordering"}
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
      {"prompt": "Thank you", "prompt_my": "ကျေးဇူးတင်ပါတယ်", "answer": "谢谢", "pinyin": "xièxie", "tip": "The second 谢 softens to a light neutral tone, so say it smoothly as ''xiè-xie''.", "tip_my": "ဒုတိယ 谢 ကို အသံပေါ့ပေါ့ဖြင့် ''xiè-xie'' ဟု ချောမွေ့စွာ အသံထွက်ရပါသည်။", "error_type": "politeness"},
      {"prompt": "You''re welcome", "prompt_my": "ရပါတယ် (အားမနာပါနဲ့)", "answer": "不客气", "pinyin": "bú kèqi", "tip": "Notice 不 rises to a second tone (bú) whenever it precedes a fourth-tone syllable like 客 (kè).", "tip_my": "စတုတ္ထအသံ 客 (kè) ရှေ့တွင် ရှိသောကြောင့် 不 ကို ဒုတိယအသံ (bú) သို့ ပြောင်း၍ ထွက်ရပါသည်။", "error_type": "politeness"},
      {"prompt": "I''m sorry", "prompt_my": "တောင်းပန်ပါတယ်", "answer": "对不起", "pinyin": "duìbuqǐ", "tip": "Reserve 对不起 for sincere apologies when you have made a real mistake.", "tip_my": "အမှန်တကယ် အမှားတစ်ခုခု ပြုလုပ်မိ၍ လေးလေးနက်နက် တောင်းပန်လိုသည့်အခါ သုံးပါသည်။", "error_type": "politeness"},
      {"prompt": "No problem / It''s okay", "prompt_my": "ကိစ္စမရှိပါဘူး (ရပါတယ်)", "answer": "没关系", "pinyin": "méi guānxi", "tip": "The natural, reassuring response to 对不起 to let someone know everything is fine.", "tip_my": "တစ်ဖက်လူက 对不起 ဟု တောင်းပန်လာချိန်တွင် ပြန်လည်ဖြေသိမ့်ပြောဆိုရသော စကားစုဖြစ်သည်။", "error_type": "politeness"},
      {"prompt": "Excuse me / Pardon me", "prompt_my": "အားနာပါတယ် / တစ်ဆိတ်လောက်", "answer": "不好意思", "pinyin": "bù hǎoyìsi", "tip": "Used constantly in daily life for light apologies, like squeezing past someone on a bus.", "tip_my": "လူကြားထဲ ဖြတ်သွားချိန် သို့မဟုတ် အသေးအဖွဲ အားနာစရာကိစ္စများတွင် နေ့စဉ် အသုံးအများဆုံး ဖြစ်သည်။", "error_type": "politeness"},
      {"prompt": "Excuse me, may I ask...", "prompt_my": "တစ်ဆိတ်လောက် မေးပါရစေ...", "answer": "请问", "pinyin": "qǐngwèn", "tip": "Start any question to a stranger with 请问 to get their attention politely.", "tip_my": "လမ်းညွှန် သို့မဟုတ် သိလိုသည်များကို မသိသူတစ်ဦးအား ယဉ်ကျေးစွာ စတင်မေးမြန်းရာတွင် သုံးပါသည်။", "error_type": "politeness"}
    ]'::jsonb
  ),

-- ==========================================
-- FRENCH A1 LESSONS (5 Lessons, 6 Cards Each — EN + မြန်မာ)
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
      {"prompt": "Hello / Good morning", "prompt_my": "မင်္ဂလာပါ / မင်္ဂလာနံနက်ခင်းပါ", "answer": "Bonjour", "pronunciation": "bohn-ZHOOR", "tip": "Always begin every shop, café, or street interaction in France with a polite Bonjour.", "tip_my": "ပြင်သစ်နိုင်ငံတွင် ဆိုင် သို့မဟုတ် ကဖေးဝင်တိုင်း Bonjour ဖြင့် စတင်နှုတ်ဆက်ခြင်းသည် အရေးကြီးသော ယဉ်ကျေးမှုဖြစ်သည်။", "error_type": "greetings"},
      {"prompt": "Good evening", "prompt_my": "မင်္ဂလာညနေခင်းပါ", "answer": "Bonsoir", "pronunciation": "bohn-SWAHR", "tip": "Switch from Bonjour to Bonsoir around late afternoon or early evening (around 6 PM).", "tip_my": "ညနေ ၆ နာရီဝန်းကျင်နှင့် ညပိုင်းတွေ့ဆုံချိန်များတွင် Bonjour အစား Bonsoir ကို ပြောင်းသုံးပါ။", "error_type": "greetings"},
      {"prompt": "Hi (informal)", "prompt_my": "ဟိုင်း (ရင်းနှီးသူချင်း)", "answer": "Salut", "pronunciation": "sah-LU", "tip": "Drop the silent final ''t''—this casual greeting works for both ''Hi'' and ''Bye'' with friends.", "tip_my": "နောက်ဆုံး ''t'' အသံမထွက်ရဘဲ သူငယ်ချင်းအချင်းချင်း တွေ့ချိန်ရော ခွဲခွာချိန်ပါ ပေါ့ပေါ့ပါးပါး သုံးနိုင်သည်။", "error_type": "greetings"},
      {"prompt": "How''s it going? / I''m fine", "prompt_my": "အဆင်ပြေလား / အဆင်ပြေပါတယ်", "answer": "Ça va", "pronunciation": "sah VAH", "tip": "Use rising intonation to ask ''Ça va ?'' and a relaxed tone to answer ''Ça va !''.", "tip_my": "အသံမြှင့်မေးလျှင် ''အဆင်ပြေလား (Ça va ?)'' ဖြစ်ပြီး ရိုးရိုးပြန်ဖြေလျှင် ''အဆင်ပြေပါတယ် (Ça va !)'' ဖြစ်သည်။", "error_type": "greetings"},
      {"prompt": "Goodbye", "prompt_my": "နှုတ်ဆက်ပါတယ် (ပြန်တွေ့ကြမယ်)", "answer": "Au revoir", "pronunciation": "oh ruh-VWAHR", "tip": "The standard polite French farewell, literally meaning ''until we see each other again''.", "tip_my": "ယဉ်ကျေးသော ပြင်သစ်နှုတ်ဆက်စကားဖြစ်ပြီး ''နောက်တစ်ကြိမ် ပြန်ဆုံတွေ့သည်အထိ'' ဟု အဓိပ္ပာယ်ရသည်။", "error_type": "greetings"},
      {"prompt": "See you soon", "prompt_my": "မကြာခင် ပြန်တွေ့မယ်နော်", "answer": "À bientôt", "pronunciation": "ah byehn-TOH", "tip": "A warm way to say goodbye when you expect to meet or speak again soon.", "tip_my": "မကြာမီ ပြန်လည်ဆုံတွေ့ရန် မျှော်လင့်ထားသူကို နွေးထွေးစွာ နှုတ်ဆက်ချိန်တွင် သုံးပါသည်။", "error_type": "greetings"}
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
      {"prompt": "My name is Marie", "prompt_my": "ကျွန်တော့်/ကျွန်မ နာမည် မာရီ ပါ", "answer": "Je m''appelle Marie", "pronunciation": "zhuh mah-PELL mah-REE", "tip": "Literally ''I call myself Marie''—replace Marie with your own name to introduce yourself.", "tip_my": "Je m''appelle နောက်တွင် မိမိနာမည်ကို ထည့်သွင်းပြီး ပြင်သစ်လို မိတ်ဆက်နိုင်ပါသည်။", "error_type": "introductions"},
      {"prompt": "What is your name? (formal)", "prompt_my": "သင့်နာမည် ဘယ်လိုခေါ်ပါသလဲ (ယဉ်ကျေး)", "answer": "Comment vous appelez-vous", "pronunciation": "koh-MAHN vooz ah-play VOO", "tip": "Link vous and appelez smoothly with a ''z'' sound when asking an adult politely.", "tip_my": "လူကြီး သို့မဟုတ် မရင်းနှီးသေးသူအား ယဉ်ကျေးစွာ အမည်မေးမြန်းရာတွင် သုံးပါသည်။", "error_type": "introductions"},
      {"prompt": "Nice to meet you", "prompt_my": "တွေ့ရတာ ဝမ်းသာပါတယ်", "answer": "Enchanté", "pronunciation": "ahn-shahn-TAY", "accepted_answers": ["Enchantée"], "tip": "Literally ''delighted''—pronounced identically whether spelled Enchanté or Enchantée.", "tip_my": "Enchanté နှင့် Enchantée စာလုံးပေါင်းနှစ်မျိုးလုံး အသံထွက် အတူတူပင် ဖြစ်ပါသည်။", "error_type": "introductions"},
      {"prompt": "I live in Paris", "prompt_my": "ကျွန်တော်/ကျွန်မ ပါရီမြို့မှာ နေပါတယ်", "answer": "J''habite à Paris", "pronunciation": "zhah-BEET ah pah-REE", "tip": "Pair J''habite à with any city name; remember that the ''h'' in habite is completely silent.", "tip_my": "J''habite à နောက်တွင် မည်သည့်မြို့အမည်မဆို တွဲသုံးနိုင်ပြီး habite မှ ''h'' သည် အသံတိတ်ဖြစ်သည်။", "error_type": "introductions"},
      {"prompt": "Do you speak English?", "prompt_my": "အင်္ဂလိပ်စကား ပြောတတ်ပါသလား", "answer": "Parlez-vous anglais", "pronunciation": "par-lay VOO ahn-GLEH", "tip": "Lead with ''Bonjour, excusez-moi'' before asking this for a warm, helpful response.", "tip_my": "အကူအညီလိုချိန်တွင် ''Bonjour, excusez-moi'' ဟု ဦးစွာနှုတ်ဆက်ပြီးမှ မေးလျှင် ပိုမိုယဉ်ကျေးပါသည်။", "error_type": "introductions"},
      {"prompt": "I speak a little French", "prompt_my": "ပြင်သစ်စကား နည်းနည်း ပြောတတ်ပါတယ်", "answer": "Je parle un peu français", "pronunciation": "zhuh PARL uhn puh frahn-SEH", "tip": "Even a modest effort in French earns immediate appreciation and patience from locals.", "tip_my": "ပြင်သစ်စကား အနည်းငယ် ကြိုးစားပြောရုံဖြင့် ဒေသခံများ၏ နွေးထွေးသော အကူအညီကို ရရှိစေပါသည်။", "error_type": "introductions"}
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
      {"prompt": "One (1)", "prompt_my": "တစ် (၁)", "answer": "Un", "pronunciation": "uhn", "accepted_answers": ["1"], "tip": "Un serves both as the number ''one'' and the masculine word for ''a'' or ''an''.", "tip_my": "Un သည် ဂဏန်း ''တစ်'' အပြင် ပုလ္လိင်နာမ်ရှေ့သုံး ''တစ်ခု (a/an)'' အဖြစ်ပါ အသုံးဝင်သည်။", "error_type": "numbers"},
      {"prompt": "Two (2)", "prompt_my": "နှစ် (၂)", "answer": "Deux", "pronunciation": "duh", "accepted_answers": ["2"], "tip": "The ''x'' is silent alone, but links as a ''z'' sound before a vowel (like deux amis).", "tip_my": "သီးသန့်ရွတ်လျှင် နောက်ဆုံး ''x'' အသံမထွက်သော်လည်း သရအက္ခရာရှေ့တွင် ''z'' အသံဖြင့် ဆက်ထွက်ရသည်။", "error_type": "numbers"},
      {"prompt": "Three (3)", "prompt_my": "သုံး (၃)", "answer": "Trois", "pronunciation": "trwah", "accepted_answers": ["3"], "tip": "Keep the final ''s'' silent and glide smoothly into the open ''wah'' sound.", "tip_my": "နောက်ဆုံး ''s'' ကို အသံမထွက်ဘဲ ''ထရွား (trwah)'' ဟု နှုတ်ခမ်းဝိုင်း၍ အသံထွက်ပါ။", "error_type": "numbers"},
      {"prompt": "Five (5)", "prompt_my": "ငါး (၅)", "answer": "Cinq", "pronunciation": "sank", "accepted_answers": ["5"], "tip": "Unlike most French final letters, the ''q'' at the end of cinq is pronounced crisply as ''k''.", "tip_my": "အခြားပြင်သစ်စကားလုံးများနှင့်မတူဘဲ cinq ၏ အဆုံးသတ် ''q'' ကို ''k'' အသံ ပီသစွာ ထွက်ရပါသည်။", "error_type": "numbers"},
      {"prompt": "Ten (10)", "prompt_my": "တစ်ဆယ် (၁၀)", "answer": "Dix", "pronunciation": "dees", "accepted_answers": ["10"], "tip": "When counting standalone numbers, the ''x'' at the end of dix sounds like a clear ''s''.", "tip_my": "သီးသန့်ဂဏန်း ရေတွက်ရာတွင် dix ၏ ''x'' ကို ''s'' အသံဖြင့် ''ဒီးစ် (dees)'' ဟု ထွက်ရပါသည်။", "error_type": "numbers"},
      {"prompt": "Twenty (20)", "prompt_my": "နှစ်ဆယ် (၂၀)", "answer": "Vingt", "pronunciation": "vahn", "accepted_answers": ["20"], "tip": "Both the ''g'' and ''t'' at the end of vingt stay silent when counting to twenty.", "tip_my": "နှစ်ဆယ်ဟု သီးသန့်ရေတွက်ရာတွင် အဆုံးသတ် ''g'' ရော ''t'' ပါ အသံတိတ်ဖြစ်ပါသည်။", "error_type": "numbers"}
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
      {"prompt": "I would like", "prompt_my": "ကျွန်တော်/ကျွန်မ ... လိုချင်ပါတယ်", "answer": "Je voudrais", "pronunciation": "zhuh voo-DREH", "tip": "Much politer than Je veux (''I want'')—use Je voudrais whenever ordering food or drinks.", "tip_my": "Je veux ထက် ပိုမိုယဉ်ကျေးသောကြောင့် ကဖေးနှင့် မုန့်ဆိုင်များတွင် အစားအသောက်မှာတိုင်း သုံးသင့်သည်။", "error_type": "food_ordering"},
      {"prompt": "A coffee, please", "prompt_my": "ကော်ဖီ တစ်ခွက် ပေးပါ", "answer": "Un café, s''il vous plaît", "pronunciation": "uhn kah-FAY seel voo PLEH", "tip": "Ordering un café in France brings an espresso; ask for un café allongé for a longer cup.", "tip_my": "ပြင်သစ်ဆိုင်များတွင် un café ဟုမှာလျှင် espresso ကော်ဖီအပြင်း တစ်ခွက် ရရှိမည်ဖြစ်သည်။", "error_type": "food_ordering"},
      {"prompt": "Some water, please", "prompt_my": "သောက်ရေ ပေးပါဦး", "answer": "De l''eau, s''il vous plaît", "pronunciation": "duh LOH seel voo PLEH", "tip": "Ask for une carafe d''eau at restaurants if you want complimentary tap water for the table.", "tip_my": "စားသောက်ဆိုင်တွင် အခမဲ့ သောက်ရေကရား မှာလိုပါက une carafe d''eau ဟု တောင်းဆိုနိုင်သည်။", "error_type": "food_ordering"},
      {"prompt": "The menu, please", "prompt_my": "မီနူးစာအုပ် ပေးပါဦး", "answer": "La carte, s''il vous plaît", "pronunciation": "lah KART seel voo PLEH", "tip": "La carte is the full à-la-carte menu, while le menu usually refers to a fixed-price set meal.", "tip_my": "la carte သည် မီနူးအပြည့်အစုံဖြစ်ပြီး le menu မှာ ပုံသေဈေးနှုန်းသတ်မှတ်ထားသော ပွဲစုံကို ဆိုလိုသည်။", "error_type": "food_ordering"},
      {"prompt": "It''s delicious", "prompt_my": "အရမ်း အရသာရှိတယ်", "answer": "C''est délicieux", "pronunciation": "seh day-lee-SYUH", "tip": "A lovely compliment to offer when your server asks how everything tastes.", "tip_my": "အစားအသောက် အရသာဘယ်လိုလဲဟု ဆိုင်ဝန်ထမ်းက မေးချိန်တွင် ချီးမွမ်းပြောဆိုနိုင်သော စကားစုဖြစ်သည်။", "error_type": "food_ordering"},
      {"prompt": "The bill, please", "prompt_my": "ဘေလ်ရှင်းမယ် ခင်ဗျာ/ရှင်", "answer": "L''addition, s''il vous plaît", "pronunciation": "lah-dee-SYOHN seel voo PLEH", "tip": "French servers won''t rush your table, so always ask for l''addition when you are ready to pay.", "tip_my": "ပြင်သစ်ဆိုင်များသည် ဧည့်သည်မတောင်းမချင်း ဘေလ်လာမချတတ်၍ ငွေရှင်းလိုချိန်တွင် ဤသို့ပြောရပါသည်။", "error_type": "food_ordering"}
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
      {"prompt": "Thank you very much", "prompt_my": "ကျေးဇူး အများကြီးတင်ပါတယ်", "answer": "Merci beaucoup", "pronunciation": "mehr-SEE boh-KOO", "tip": "Always pair merci with beaucoup (never très) to say ''thank you very much''.", "tip_my": "''ကျေးဇူးအထူးတင်ပါတယ်'' ဟု ပြောလိုလျှင် merci နောက်တွင် beaucoup ကိုသာ အမြဲတွဲသုံးပါ။", "error_type": "politeness"},
      {"prompt": "You''re welcome (casual)", "prompt_my": "ရပါတယ် (မပြောပလောက်ပါဘူး)", "answer": "De rien", "pronunciation": "duh RYEHN", "tip": "Literally ''of nothing'' for everyday replies; switch to Je vous en prie in formal settings.", "tip_my": "နေ့စဉ် ပေါ့ပေါ့ပါးပါး ပြန်ဖြေရာတွင် သုံးပြီး ပိုမိုယဉ်ကျေးလိုလျှင် Je vous en prie ကို သုံးနိုင်သည်။", "error_type": "politeness"},
      {"prompt": "Please (formal)", "prompt_my": "ကျေးဇူးပြု၍ (ယဉ်ကျေး)", "answer": "S''il vous plaît", "pronunciation": "seel voo PLEH", "tip": "Use S''il vous plaît with strangers or staff, and S''il te plaît with close friends.", "tip_my": "မသိသူများ၊ လူကြီးများနှင့် ဆိုင်ဝန်ထမ်းများအား ပြောရာတွင် S''il vous plaît ကို အသုံးပြုပါ။", "error_type": "politeness"},
      {"prompt": "Excuse me", "prompt_my": "တစ်ဆိတ်လောက် / ခွင့်ပြုပါဦး", "answer": "Excusez-moi", "pronunciation": "ex-ku-zay MWAH", "tip": "Use Excusez-moi to politely get someone''s attention before asking directions or help.", "tip_my": "လမ်းမေးရန် သို့မဟုတ် ဝန်ထမ်းတစ်ဦး၏ အာရုံစိုက်မှုရယူရန် ယဉ်ကျေးစွာ စတင်ခေါ်ဆိုနိုင်သည်။", "error_type": "politeness"},
      {"prompt": "Sorry / Pardon me", "prompt_my": "ဆောရီး / ခွင့်လွှတ်ပါ", "answer": "Pardon", "pronunciation": "par-DOHN", "tip": "Say Pardon when stepping past people on a crowded metro or after a minor bump.", "tip_my": "ရထားပေါ် လူကြားထဲ တိုးထွက်ချိန် သို့မဟုတ် မတော်တဆ တိုက်မိချိန်တွင် Pardon ဟု ပြောပါ။", "error_type": "politeness"},
      {"prompt": "I don''t understand", "prompt_my": "ကျွန်တော်/ကျွန်မ နားမလည်ပါဘူး", "answer": "Je ne comprends pas", "pronunciation": "zhuh nuh kohm-PRAHN pah", "tip": "Wrapping the verb with ne ... pas forms a clean negative sentence in French.", "tip_my": "ကြိယာ၏ ရှေ့နောက်တွင် ne ... pas ညှပ်ထည့်ခြင်းဖြင့် ပြင်သစ်အငြင်းဝါကျ တည်ဆောက်နိုင်သည်။", "error_type": "politeness"}
    ]'::jsonb
  );
