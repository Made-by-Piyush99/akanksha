import bcrypt from 'bcryptjs';
import { db } from './database.js';

export const DEFAULT_VISIBLE_SECTIONS = {
  welcome: true,
  hero: true,
  countdown: true,
  gallery: true,
  letter: true,
  cake: true,
  reasonsJar: true,
  games: true,
  scratchCard: true,
  wishes: true,
  surprise: true,
  footer: true,
};

function getDefaultBirthdayDate() {
  const future = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);
  const yyyy = future.getUTCFullYear();
  const mm = String(future.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(future.getUTCDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export const DEFAULT_OPEN_WHEN = [
  {
    id: 'sad',
    label: "When you're sad",
    theme: 'lavender',
    character: 'cat-purr',
    title: 'Take a Deep Breath, Sunshine',
    message:
      'Agar kabhi mood off ho ya thoda low feel ho, bas itna yaad rakhna ki tumhari smile duniya ki sabse khoobsurat cheez hai. Ek garam chai/coffee piyo, thoda rest karo, aur mujhe ping kar dena — main hamesha sunne ke liye yahin hoon.',
  },
  {
    id: 'miss',
    label: 'When you miss me',
    theme: 'rose',
    character: 'panda-wave',
    title: 'Sending One Giant Panda Hug',
    message:
      'Aankhein band karke socho ek soft teddy + panda hug mil raha hai right now! Distance chahe kitna bhi ho, hamari yaadein aur hasi hamesha ek message door hain. Jaldi milenge, promise!',
  },
  {
    id: 'smile',
    label: 'When you need a smile',
    theme: 'butter',
    character: 'trio-party',
    title: 'Emergency Cute Alert!',
    message:
      'Reminder: Tum bahut cute ho, tumhari hassi sabse pyaari hai, aur aaj bhi panda, bear aur cat teeno tumhare liye cheer kar rahe hain! Chalo ab ek chhoti si smile do please.',
  },
  {
    id: 'night',
    label: 'On your birthday night',
    theme: 'mint',
    character: 'panda-happy',
    title: 'Before You Sleep Tonight',
    message:
      'I hope aaj ka din bilkul magical raha ho. Sone se pehle ek sweet wish maangna — main dua karta hoon ki aane wala har ek din tumhare liye nayi khushiyan, sukoon aur dher saare dreams laaye. Happy Birthday Akanksha!',
  },
];

export const DEFAULT_WHEEL_PRIZES = [
  { label: 'Coffee Date', color: '#f9ccd8' },
  { label: 'Ice Cream', color: '#fae4b0' },
  { label: 'Pizza Party', color: '#cdebdc' },
  { label: 'Movie Night', color: '#dfd2f2' },
  { label: 'Long Drive', color: '#fbd8c3' },
  { label: 'Chocolate Box', color: '#f7d6e6' },
];

export const DEFAULT_GIFT_BOXES = [
  {
    id: 'bouquet',
    title: 'Rose & Lotus Bouquet',
    badge: 'Gift 01 · Flowers',
    character: 'panda-wave',
    message:
      'A blooming virtual bouquet picked just for your birthday — fresh, sweet, and never wilting!',
  },
  {
    id: 'hug',
    title: 'Infinite Teddy Hug Pass',
    badge: 'Gift 02 · Warmth',
    character: 'bear-letter',
    message:
      'Redeemable for unlimited warm hugs, head pats, and instant comfort whenever you need it.',
  },
  {
    id: 'promise',
    title: 'A Special Promise',
    badge: 'Gift 03 · Forever',
    character: 'cat-purr',
    message:
      'Promise to listen to all your stories, share the best snacks, and cheer the loudest for your dreams.',
  },
];

export async function seedDefaultContent() {
  const existing = await db.get('SELECT id FROM birthday_settings WHERE id = 1');
  if (!existing) {
    await db.run(
      `INSERT INTO birthday_settings (
        id,
        person_name,
        birthday_date,
        timezone,
        short_greeting,
        main_message,
        sender_name,
        profile_photo_path,
        letter_heading,
        letter_body,
        surprise_heading,
        surprise_message,
        surprise_photo_path,
        footer_text,
        footer_author,
        primary_color,
        background_color,
        celebration_theme,
        visible_sections,
        music_enabled,
        music_file_path,
        music_title,
        scratch_title,
        scratch_subtitle,
        scratch_reward,
        wishes_require_approval
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        1,
        'Akanksha',
        getDefaultBirthdayDate(),
        'Asia/Kolkata',
        'Wishing you a year wrapped in warmth, laughter, and quiet magic.',
        'Today is all about celebrating the light, kindness, and unforgettable moments you bring into every single day. May this new chapter bring everything your heart has been wishing for.',
        'Someone Who Adores You',
        null,
        'A Note Written Just For You',
        'Dear Akanksha,\n\nLooking back at all the memories we have shared, it is impossible not to smile. Thank you for every late-night laugh, every thoughtful gesture, and every moment you made brighter just by being yourself.\n\nNo matter how many birthdays pass, you deserve the warmest celebrations and the sweetest surprises.\n\nHappy Birthday, always.',
        'One Last Little Surprise',
        'Check your favorite spot tonight — there is a handwritten note and a little gift waiting just for you. Happy Birthday! Here is to making even brighter memories together.',
        null,
        'Celebrate every bright moment of today.',
        'Your Biggest Cheerleader',
        '#e06d78',
        '#fdf8f5',
        'pastel-rose',
        JSON.stringify(DEFAULT_VISIBLE_SECTIONS),
        0,
        null,
        'Birthday Melody',
        'A Special Birthday Treat',
        'Scratch below with your finger or mouse to reveal your gift pass',
        '1 Free Coffee, Cake & Long Drive Pass — Redeemable Anytime!',
        0,
      ]
    );
  }

  const quizCount = await db.get('SELECT COUNT(*) AS count FROM quiz_questions');
  if (Number(quizCount?.count || 0) === 0) {
    const starterQuiz = [
      {
        question: 'What is the absolute best way to celebrate today?',
        options: ['Good food & loud laughter', 'Sleeping all day', 'Working overtime', 'Skipping dessert'],
        correctIndex: 0,
        funFact: 'Good food, laughter, and extra cake is always the winning combo!',
      },
      {
        question: 'Which treat should NEVER be missing from a birthday?',
        options: ['Broccoli', 'Warm chocolate cake', 'Plain toast', 'Cold soup'],
        correctIndex: 1,
        funFact: 'Double frosting and an extra candle wish are mandatory.',
      },
      {
        question: 'How awesome is the birthday star today?',
        options: ['10/10', '100/10', '1000/10 — Off the charts!', 'Pretty good'],
        correctIndex: 2,
        funFact: 'Obviously off the charts — today is your day to shine!',
      },
    ];

    for (let i = 0; i < starterQuiz.length; i += 1) {
      const q = starterQuiz[i];
      await db.run(
        `INSERT INTO quiz_questions (question, options_json, correct_index, fun_fact, sort_order)
         VALUES (?, ?, ?, ?, ?)`,
        [q.question, JSON.stringify(q.options), q.correctIndex, q.funFact, i + 1]
      );
    }
  }

  const wishCount = await db.get('SELECT COUNT(*) AS count FROM birthday_wishes');
  if (Number(wishCount?.count || 0) === 0) {
    await db.run(
      `INSERT INTO birthday_wishes (author_name, relation, message, is_approved)
       VALUES (?, ?, ?, 1)`,
      [
        'Riya & Friends',
        'Besties',
        'Happy Birthday! Wishing you endless adventures, warm coffee, and non-stop smiles all year long!',
      ]
    );
    await db.run(
      `INSERT INTO birthday_wishes (author_name, relation, message, is_approved)
       VALUES (?, ?, ?, 1)`,
      [
        'Family',
        'With Love',
        'May this new year bring you good health, peace, and every dream you have worked so hard for.',
      ]
    );
  }

  const reasonsCount = await db.get('SELECT COUNT(*) AS count FROM special_reasons');
  if (Number(reasonsCount?.count || 0) === 0) {
    const starterReasons = [
      'Your smile instantly turns an ordinary day into a good day.',
      'You always notice the little things that nobody else notices.',
      'Even silent moments with you feel warm, calm, and comforting.',
      'Your kindness makes everyone around you feel genuinely cared for.',
      'You bring out the happiest version of the people you love.',
      'Life is simply sweeter, funnier, and brighter with you in it.',
    ];
    for (const reason of starterReasons) {
      await db.run(`INSERT INTO special_reasons (text) VALUES (?)`, [reason]);
    }
  }

  const notifCount = await db.get('SELECT COUNT(*) AS count FROM app_notifications');
  if (Number(notifCount?.count || 0) === 0) {
    await db.run(
      `INSERT INTO app_notifications (title, body, category) VALUES (?, ?, ?)`,
      [
        'A Birthday Surprise Awaits!',
        'Open the app to explore memories, interactive cake candles, and sweet notes made just for you.',
        'birthday',
      ]
    );
  }

  const notesCount = await db.get('SELECT COUNT(*) AS count FROM app_notes');
  if (Number(notesCount?.count || 0) === 0) {
    await db.run(
      `INSERT INTO app_notes (title, content, color_tag, is_pinned, author_label)
       VALUES (?, ?, ?, ?, ?)`,
      [
        'Birthday Wishlist & Dreams',
        '1. Coffee date & long evening walk\n2. Watch our favorite movie together\n3. Make a birthday wish come true!',
        'rose',
        1,
        'From Admin',
      ]
    );
    await db.run(
      `INSERT INTO app_notes (title, content, color_tag, is_pinned, author_label)
       VALUES (?, ?, ?, ?, ?)`,
      [
        'Happy Moments Journal',
        'Write down your favorite memories, tiny thoughts, or special moments from today here.',
        'amber',
        0,
        'My Note',
      ]
    );
  }

  // Seed default hashed lock PIN (0701) & cute fun JSON defaults if missing
  const settingsRow = await db.get(
    'SELECT birthday_date, lock_pin_hash, open_when_json, wheel_prizes_json, gift_boxes_json FROM birthday_settings WHERE id = 1'
  );
  if (settingsRow) {
    if (!settingsRow.lock_pin_hash) {
      let defaultPin = '0701';
      if (/^\d{4}-\d{2}-\d{2}$/.test(settingsRow.birthday_date || '')) {
        const [, mm, dd] = settingsRow.birthday_date.split('-');
        defaultPin = `${dd}${mm}`;
      }
      const pinHash = await bcrypt.hash(defaultPin, 10);
      await db.run(
        `UPDATE birthday_settings SET lock_pin_hash = ? WHERE id = 1`,
        [pinHash]
      );
    }
    if (!settingsRow.open_when_json) {
      await db.run(
        `UPDATE birthday_settings SET open_when_json = ? WHERE id = 1`,
        [JSON.stringify(DEFAULT_OPEN_WHEN)]
      );
    }
    if (!settingsRow.wheel_prizes_json) {
      await db.run(
        `UPDATE birthday_settings SET wheel_prizes_json = ? WHERE id = 1`,
        [JSON.stringify(DEFAULT_WHEEL_PRIZES)]
      );
    }
    if (!settingsRow.gift_boxes_json) {
      await db.run(
        `UPDATE birthday_settings SET gift_boxes_json = ? WHERE id = 1`,
        [JSON.stringify(DEFAULT_GIFT_BOXES)]
      );
    }
  }

  // Optional one-time admin bootstrap from environment variables (ideal for Render Free Tier without Shell)
  const adminCount = await db.get('SELECT COUNT(*) AS count FROM admins');
  if (Number(adminCount?.count || 0) === 0) {
    const initUser = (process.env.ADMIN_INIT_USERNAME || '').trim();
    const initPass = process.env.ADMIN_INIT_PASSWORD || '';
    if (initUser.length >= 2 && initPass.length >= 8) {
      const hash = await bcrypt.hash(initPass, 12);
      await db.run(
        'INSERT INTO admins (username, password_hash) VALUES (?, ?)',
        [initUser, hash]
      );
      console.log(`[seed] Created initial admin account "${initUser}" from environment variables.`);
    }
  }
}
