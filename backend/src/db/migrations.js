import { db } from './database.js';

async function ensureColumn(tableName, columnName, columnDef) {
  const columns = await db.query(`PRAGMA table_info(${tableName})`);
  const exists = columns.some((col) => col.name === columnName);
  if (!exists) {
    await db.exec(`ALTER TABLE ${tableName} ADD COLUMN ${columnName} ${columnDef};`);
  }
}

export async function runMigrations() {
  await db.exec(`
    CREATE TABLE IF NOT EXISTS admins (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS admin_sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      admin_id INTEGER NOT NULL,
      token_hash TEXT NOT NULL UNIQUE,
      csrf_token TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (admin_id) REFERENCES admins(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_admin_sessions_token_hash
      ON admin_sessions(token_hash);

    CREATE INDEX IF NOT EXISTS idx_admin_sessions_expires_at
      ON admin_sessions(expires_at);

    CREATE TABLE IF NOT EXISTS birthday_settings (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      person_name TEXT NOT NULL,
      birthday_date TEXT NOT NULL,
      timezone TEXT NOT NULL,
      short_greeting TEXT NOT NULL,
      main_message TEXT NOT NULL,
      sender_name TEXT NOT NULL,
      profile_photo_path TEXT,
      letter_heading TEXT NOT NULL,
      letter_body TEXT NOT NULL,
      surprise_heading TEXT NOT NULL,
      surprise_message TEXT NOT NULL,
      surprise_photo_path TEXT,
      footer_text TEXT NOT NULL,
      footer_author TEXT NOT NULL,
      primary_color TEXT NOT NULL,
      background_color TEXT NOT NULL,
      celebration_theme TEXT NOT NULL,
      visible_sections TEXT NOT NULL,
      music_enabled INTEGER NOT NULL DEFAULT 0,
      music_file_path TEXT,
      music_title TEXT NOT NULL DEFAULT 'Birthday Melody',
      music_autoplay_on_open INTEGER NOT NULL DEFAULT 1,
      music_volume REAL NOT NULL DEFAULT 0.7,
      welcome_heading TEXT NOT NULL DEFAULT 'A little surprise is waiting for you...',
      welcome_subtitle TEXT NOT NULL DEFAULT 'Are you ready to unwrap a cute collection of memories, mini-games, and wishes?',
      welcome_button_text TEXT NOT NULL DEFAULT 'Open Your Surprise',
      enable_runaway_no INTEGER NOT NULL DEFAULT 1,
      cake_wish_message TEXT NOT NULL DEFAULT '',
      animation_preset TEXT NOT NULL DEFAULT 'kawaii-bounce',
      ambient_effect TEXT NOT NULL DEFAULT 'stars-hearts',
      custom_stickers TEXT NOT NULL DEFAULT '{}',
      scratch_title TEXT NOT NULL DEFAULT 'A Special Birthday Treat',
      scratch_subtitle TEXT NOT NULL DEFAULT 'Scratch below with your finger or mouse to reveal your gift pass',
      scratch_reward TEXT NOT NULL DEFAULT '1 Free Coffee & Dessert Date — Redeem Anytime!',
      wishes_require_approval INTEGER NOT NULL DEFAULT 0,
      show_bear_gifs INTEGER NOT NULL DEFAULT 1,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS gallery_photos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      photo_date TEXT NOT NULL DEFAULT '',
      file_path TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_gallery_photos_sort_order
      ON gallery_photos(sort_order, id);

    CREATE TABLE IF NOT EXISTS quiz_questions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      question TEXT NOT NULL,
      options_json TEXT NOT NULL,
      correct_index INTEGER NOT NULL DEFAULT 0,
      fun_fact TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS birthday_wishes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      author_name TEXT NOT NULL,
      relation TEXT NOT NULL DEFAULT '',
      message TEXT NOT NULL,
      is_approved INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS special_reasons (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      text TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS app_notifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      body TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'general',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS app_notes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      content TEXT NOT NULL DEFAULT '',
      color_tag TEXT NOT NULL DEFAULT 'rose',
      is_pinned INTEGER NOT NULL DEFAULT 0,
      author_label TEXT NOT NULL DEFAULT 'My Note',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  await ensureColumn(
    'birthday_settings',
    'scratch_title',
    "TEXT NOT NULL DEFAULT 'A Special Birthday Treat'"
  );
  await ensureColumn(
    'birthday_settings',
    'scratch_subtitle',
    "TEXT NOT NULL DEFAULT 'Scratch below with your finger or mouse to reveal your gift pass'"
  );
  await ensureColumn(
    'birthday_settings',
    'scratch_reward',
    "TEXT NOT NULL DEFAULT '1 Free Coffee & Dessert Date — Redeem Anytime!'"
  );
  await ensureColumn(
    'birthday_settings',
    'wishes_require_approval',
    'INTEGER NOT NULL DEFAULT 0'
  );
  await ensureColumn(
    'birthday_settings',
    'show_bear_gifs',
    'INTEGER NOT NULL DEFAULT 1'
  );
  await ensureColumn('birthday_settings', 'music_autoplay_on_open', 'INTEGER NOT NULL DEFAULT 1');
  await ensureColumn('birthday_settings', 'music_volume', 'REAL NOT NULL DEFAULT 0.7');
  await ensureColumn(
    'birthday_settings',
    'welcome_heading',
    "TEXT NOT NULL DEFAULT 'A little surprise is waiting for you...'"
  );
  await ensureColumn(
    'birthday_settings',
    'welcome_subtitle',
    "TEXT NOT NULL DEFAULT 'Are you ready to unwrap a cute collection of memories, mini-games, and wishes?'"
  );
  await ensureColumn(
    'birthday_settings',
    'welcome_button_text',
    "TEXT NOT NULL DEFAULT 'Open Your Surprise'"
  );
  await ensureColumn('birthday_settings', 'enable_runaway_no', 'INTEGER NOT NULL DEFAULT 1');
  await ensureColumn('birthday_settings', 'cake_wish_message', "TEXT NOT NULL DEFAULT ''");
  await ensureColumn(
    'birthday_settings',
    'animation_preset',
    "TEXT NOT NULL DEFAULT 'kawaii-bounce'"
  );
  await ensureColumn(
    'birthday_settings',
    'ambient_effect',
    "TEXT NOT NULL DEFAULT 'stars-hearts'"
  );
  await ensureColumn('birthday_settings', 'custom_stickers', "TEXT NOT NULL DEFAULT '{}'");
  await ensureColumn('birthday_settings', 'lock_enabled', 'INTEGER NOT NULL DEFAULT 1');
  await ensureColumn('birthday_settings', 'lock_pin_hash', "TEXT NOT NULL DEFAULT ''");
  await ensureColumn(
    'birthday_settings',
    'lock_hint',
    "TEXT NOT NULL DEFAULT 'Akanksha ki birthday date (DDMM — e.g. 0701)'"
  );
  await ensureColumn('birthday_settings', 'open_when_json', "TEXT NOT NULL DEFAULT ''");
  await ensureColumn('birthday_settings', 'wheel_prizes_json', "TEXT NOT NULL DEFAULT ''");
  await ensureColumn('birthday_settings', 'gift_boxes_json', "TEXT NOT NULL DEFAULT ''");
}
