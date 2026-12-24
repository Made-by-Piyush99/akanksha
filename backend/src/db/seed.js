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
        'Ananya',
        getDefaultBirthdayDate(),
        'Asia/Kolkata',
        'Wishing you a year wrapped in warmth, laughter, and quiet magic.',
        'Today is all about celebrating the light, kindness, and unforgettable moments you bring into every single day. May this new chapter bring everything your heart has been wishing for.',
        'Someone Who Adores You',
        null,
        'A Note Written Just For You',
        'Dear Ananya,\n\nLooking back at all the memories we have shared, it is impossible not to smile. Thank you for every late-night laugh, every thoughtful gesture, and every moment you made brighter just by being yourself.\n\nNo matter how many birthdays pass, you deserve the warmest celebrations and the sweetest surprises.\n\nHappy Birthday, always.',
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
