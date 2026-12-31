import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';
import { db } from '../db/database.js';
import {
  DEFAULT_GIFT_BOXES,
  DEFAULT_OPEN_WHEN,
  DEFAULT_VISIBLE_SECTIONS,
  DEFAULT_WHEEL_PRIZES,
} from '../db/seed.js';
import { storageService } from './storageService.js';
import { AppError } from '../utils/errors.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const BUILTIN_MP3_PATH = path.resolve(__dirname, '../assets/music-box-melody.mp3');

const DEFAULT_BEAR_STICKERS = {
  welcome: '/bears/bear-welcome.gif',
  hero: '/bears/bear-party.gif',
  letter: '/bears/bear-letter.gif',
  cake: '/bears/bear-cake.gif',
  jar: '/bears/bear-jar.gif',
  gift: '/bears/bear-gift.gif',
};

function parseCustomStickers(raw) {
  try {
    const parsed = JSON.parse(raw || '{}');
    return typeof parsed === 'object' && parsed !== null ? parsed : {};
  } catch {
    return {};
  }
}

function parseVisibleSections(raw) {
  try {
    const parsed = JSON.parse(raw || '{}');
    return { ...DEFAULT_VISIBLE_SECTIONS, ...parsed };
  } catch {
    return { ...DEFAULT_VISIBLE_SECTIONS };
  }
}

export function mapPhotoDto(row) {
  return {
    id: row.id,
    title: row.title,
    description: row.description || '',
    photoDate: row.photo_date || '',
    imageUrl: storageService.toPublicUrl(row.file_path),
    sortOrder: row.sort_order,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapQuizDto(row) {
  let options = [];
  try {
    options = JSON.parse(row.options_json || '[]');
  } catch {
    options = [];
  }
  return {
    id: row.id,
    question: row.question,
    options,
    correctIndex: row.correct_index,
    funFact: row.fun_fact || '',
    sortOrder: row.sort_order,
  };
}

export function mapWishDto(row) {
  return {
    id: row.id,
    authorName: row.author_name,
    relation: row.relation || '',
    message: row.message,
    isApproved: Boolean(row.is_approved),
    createdAt: row.created_at,
  };
}

export function mapNotificationDto(row) {
  return {
    id: row.id,
    title: row.title,
    body: row.body,
    category: row.category || 'general',
    createdAt: row.created_at,
  };
}

export function mapNoteDto(row) {
  return {
    id: row.id,
    title: row.title,
    content: row.content || '',
    colorTag: row.color_tag || 'rose',
    isPinned: Boolean(row.is_pinned),
    authorLabel: row.author_label || 'My Note',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function parseJsonArray(raw, fallback) {
  try {
    const parsed = JSON.parse(raw || '[]');
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : fallback;
  } catch {
    return fallback;
  }
}

export function mapSettingsDto(row) {
  if (!row) return null;
  const visibleSections = parseVisibleSections(row.visible_sections);
  const customStickersRaw = parseCustomStickers(row.custom_stickers);

  const stickers = {};
  for (const [slot, defaultUrl] of Object.entries(DEFAULT_BEAR_STICKERS)) {
    const relPath = customStickersRaw[slot];
    stickers[slot] = {
      url: relPath ? storageService.toPublicUrl(relPath) : defaultUrl,
      isCustom: Boolean(relPath),
    };
  }

  return {
    personName: row.person_name,
    birthdayDate: row.birthday_date,
    timezone: row.timezone,
    shortGreeting: row.short_greeting,
    mainMessage: row.main_message,
    senderName: row.sender_name,
    profilePhotoUrl: storageService.toPublicUrl(row.profile_photo_path),
    welcome: {
      heading: row.welcome_heading || 'A little surprise is waiting for you...',
      subtitle:
        row.welcome_subtitle ||
        'Are you ready to unwrap a cute collection of memories, mini-games, and wishes?',
      buttonText: row.welcome_button_text || 'Open Your Surprise',
      enableRunawayNo:
        row.enable_runaway_no === undefined ? true : Boolean(row.enable_runaway_no),
    },
    cakeWishMessage: row.cake_wish_message || '',
    animations: {
      preset: row.animation_preset || 'kawaii-bounce',
      ambientEffect: row.ambient_effect || 'stars-hearts',
    },
    stickers,
    letter: {
      heading: row.letter_heading,
      body: row.letter_body,
      senderName: row.sender_name,
    },
    surprise: {
      heading: row.surprise_heading,
      message: row.surprise_message,
      photoUrl: storageService.toPublicUrl(row.surprise_photo_path),
    },
    scratchCard: {
      title: row.scratch_title || 'A Special Birthday Treat',
      subtitle:
        row.scratch_subtitle ||
        'Scratch below with your finger or mouse to reveal your gift pass',
      reward:
        row.scratch_reward || '1 Free Coffee, Cake & Long Drive Pass — Redeemable Anytime!',
    },
    wishesRequireApproval: Boolean(row.wishes_require_approval),
    lock: {
      enabled: row.lock_enabled === undefined ? true : Boolean(row.lock_enabled),
      hint: row.lock_hint || 'Akanksha ki birthday date (DDMM — e.g. 0701)',
      hasPin: Boolean(row.lock_pin_hash),
    },
    openWhen: parseJsonArray(row.open_when_json, DEFAULT_OPEN_WHEN),
    wheelPrizes: parseJsonArray(row.wheel_prizes_json, DEFAULT_WHEEL_PRIZES),
    giftBoxes: parseJsonArray(row.gift_boxes_json, DEFAULT_GIFT_BOXES),
    footer: {
      text: row.footer_text,
      author: row.footer_author,
    },
    theme: {
      primaryColor: row.primary_color,
      backgroundColor: row.background_color,
      celebrationTheme: row.celebration_theme,
      showBearGifs: row.show_bear_gifs === undefined ? true : Boolean(row.show_bear_gifs),
      visibleSections,
    },
    music: {
      enabled: Boolean(row.music_enabled) && Boolean(row.music_file_path),
      configuredEnabled: Boolean(row.music_enabled),
      audioUrl: storageService.toPublicUrl(row.music_file_path),
      title: row.music_title || 'Birthday Melody',
      autoplayOnOpen:
        row.music_autoplay_on_open === undefined
          ? true
          : Boolean(row.music_autoplay_on_open),
      volume:
        typeof row.music_volume === 'number' && !Number.isNaN(row.music_volume)
          ? row.music_volume
          : 0.7,
    },
    updatedAt: row.updated_at,
  };
}

export async function getRawSettings() {
  const row = await db.get('SELECT * FROM birthday_settings WHERE id = 1');
  if (!row) {
    throw new AppError(500, 'SETTINGS_MISSING', 'Birthday settings have not been initialized.');
  }
  return row;
}

export async function getPublicBirthdayPayload() {
  const [settingsRow, photoRows, quizRows, wishRows, reasonRows, notifRows, noteRows] =
    await Promise.all([
      getRawSettings(),
      db.query('SELECT * FROM gallery_photos ORDER BY sort_order ASC, id ASC'),
      db.query('SELECT * FROM quiz_questions ORDER BY sort_order ASC, id ASC'),
      db.query(
        'SELECT * FROM birthday_wishes WHERE is_approved = 1 ORDER BY id DESC LIMIT 60'
      ),
      db.query('SELECT id, text FROM special_reasons ORDER BY id ASC'),
      db.query('SELECT * FROM app_notifications ORDER BY id DESC LIMIT 30'),
      db.query('SELECT * FROM app_notes ORDER BY is_pinned DESC, updated_at DESC, id DESC LIMIT 100'),
    ]);

  const settings = mapSettingsDto(settingsRow);

  return {
    ...settings,
    photos: photoRows.map(mapPhotoDto),
    quizQuestions: quizRows.map(mapQuizDto),
    wishes: wishRows.map(mapWishDto),
    specialReasons: reasonRows,
    notifications: notifRows.map(mapNotificationDto),
    notes: noteRows.map(mapNoteDto),
  };
}

export async function getAdminDashboardPayload() {
  const [settingsRow, photoRows, quizRows, wishRows, reasonRows, notifRows, noteRows] =
    await Promise.all([
      getRawSettings(),
      db.query('SELECT * FROM gallery_photos ORDER BY sort_order ASC, id ASC'),
      db.query('SELECT * FROM quiz_questions ORDER BY sort_order ASC, id ASC'),
      db.query('SELECT * FROM birthday_wishes ORDER BY id DESC LIMIT 100'),
      db.query('SELECT id, text FROM special_reasons ORDER BY id ASC'),
      db.query('SELECT * FROM app_notifications ORDER BY id DESC LIMIT 50'),
      db.query('SELECT * FROM app_notes ORDER BY is_pinned DESC, updated_at DESC, id DESC LIMIT 100'),
    ]);

  return {
    ...mapSettingsDto(settingsRow),
    photos: photoRows.map(mapPhotoDto),
    quizQuestions: quizRows.map(mapQuizDto),
    wishes: wishRows.map(mapWishDto),
    specialReasons: reasonRows,
    notifications: notifRows.map(mapNotificationDto),
    notes: noteRows.map(mapNoteDto),
  };
}

export async function getPublicPhotos() {
  const rows = await db.query('SELECT * FROM gallery_photos ORDER BY sort_order ASC, id ASC');
  return rows.map(mapPhotoDto);
}

export async function getPublicSurprise() {
  const settings = mapSettingsDto(await getRawSettings());
  return settings.surprise;
}

export async function getPublicTheme() {
  const settings = mapSettingsDto(await getRawSettings());
  return settings.theme;
}

export async function getPublicWishes() {
  const rows = await db.query(
    'SELECT * FROM birthday_wishes WHERE is_approved = 1 ORDER BY id DESC LIMIT 60'
  );
  return rows.map(mapWishDto);
}

export async function createPublicWish(input) {
  const settings = await getRawSettings();
  const autoApprove = !settings.wishes_require_approval;
  const result = await db.run(
    `INSERT INTO birthday_wishes (author_name, relation, message, is_approved)
     VALUES (?, ?, ?, ?)`,
    [input.authorName, input.relation || '', input.message, autoApprove ? 1 : 0]
  );

  const created = await db.get('SELECT * FROM birthday_wishes WHERE id = ?', [
    result.lastInsertRowid,
  ]);
  return {
    wish: mapWishDto(created),
    requiresApproval: !autoApprove,
  };
}

export async function getAllWishesAdmin() {
  const rows = await db.query('SELECT * FROM birthday_wishes ORDER BY id DESC LIMIT 100');
  return rows.map(mapWishDto);
}

export async function setWishApproval(id, isApproved) {
  const existing = await db.get('SELECT * FROM birthday_wishes WHERE id = ?', [id]);
  if (!existing) {
    throw new AppError(404, 'WISH_NOT_FOUND', 'Birthday wish not found.');
  }
  await db.run('UPDATE birthday_wishes SET is_approved = ? WHERE id = ?', [
    isApproved ? 1 : 0,
    id,
  ]);
  const updated = await db.get('SELECT * FROM birthday_wishes WHERE id = ?', [id]);
  return mapWishDto(updated);
}

export async function deleteWish(id) {
  const existing = await db.get('SELECT * FROM birthday_wishes WHERE id = ?', [id]);
  if (!existing) {
    throw new AppError(404, 'WISH_NOT_FOUND', 'Birthday wish not found.');
  }
  await db.run('DELETE FROM birthday_wishes WHERE id = ?', [id]);
}

export async function updateWishesSettings(input) {
  await db.run(
    `UPDATE birthday_settings
     SET wishes_require_approval = ?, updated_at = datetime('now')
     WHERE id = 1`,
    [input.wishesRequireApproval ? 1 : 0]
  );
  return mapSettingsDto(await getRawSettings());
}

export async function updateBirthdayDetails(input) {
  await db.run(
    `UPDATE birthday_settings
     SET person_name = ?,
         birthday_date = ?,
         timezone = ?,
         short_greeting = ?,
         main_message = ?,
         sender_name = ?,
         footer_text = ?,
         footer_author = ?,
         updated_at = datetime('now')
     WHERE id = 1`,
    [
      input.personName,
      input.birthdayDate,
      input.timezone,
      input.shortGreeting,
      input.mainMessage,
      input.senderName,
      input.footerText,
      input.footerAuthor,
    ]
  );

  return mapSettingsDto(await getRawSettings());
}

export async function updateProfilePhoto(buffer, extension) {
  const current = await getRawSettings();
  const newPath = await storageService.saveFile({
    buffer,
    folder: 'profile',
    extension,
  });

  await db.run(
    `UPDATE birthday_settings
     SET profile_photo_path = ?, updated_at = datetime('now')
     WHERE id = 1`,
    [newPath]
  );

  if (current.profile_photo_path) {
    await storageService.deleteFile(current.profile_photo_path);
  }

  return mapSettingsDto(await getRawSettings());
}

export async function removeProfilePhoto() {
  const current = await getRawSettings();
  await db.run(
    `UPDATE birthday_settings
     SET profile_photo_path = NULL, updated_at = datetime('now')
     WHERE id = 1`
  );
  if (current.profile_photo_path) {
    await storageService.deleteFile(current.profile_photo_path);
  }
  return mapSettingsDto(await getRawSettings());
}

export async function updateLetter(input) {
  await db.run(
    `UPDATE birthday_settings
     SET letter_heading = ?,
         letter_body = ?,
         sender_name = ?,
         updated_at = datetime('now')
     WHERE id = 1`,
    [input.letterHeading, input.letterBody, input.senderName]
  );
  return mapSettingsDto(await getRawSettings());
}

export async function updateSurpriseText(input) {
  await db.run(
    `UPDATE birthday_settings
     SET surprise_heading = ?,
         surprise_message = ?,
         updated_at = datetime('now')
     WHERE id = 1`,
    [input.surpriseHeading, input.surpriseMessage]
  );
  return mapSettingsDto(await getRawSettings());
}

export async function updateScratchCard(input) {
  await db.run(
    `UPDATE birthday_settings
     SET scratch_title = ?,
         scratch_subtitle = ?,
         scratch_reward = ?,
         updated_at = datetime('now')
     WHERE id = 1`,
    [input.scratchTitle, input.scratchSubtitle, input.scratchReward]
  );
  return mapSettingsDto(await getRawSettings());
}

export async function updateSurprisePhoto(buffer, extension) {
  const current = await getRawSettings();
  const newPath = await storageService.saveFile({
    buffer,
    folder: 'surprise',
    extension,
  });

  await db.run(
    `UPDATE birthday_settings
     SET surprise_photo_path = ?, updated_at = datetime('now')
     WHERE id = 1`,
    [newPath]
  );

  if (current.surprise_photo_path) {
    await storageService.deleteFile(current.surprise_photo_path);
  }

  return mapSettingsDto(await getRawSettings());
}

export async function removeSurprisePhoto() {
  const current = await getRawSettings();
  await db.run(
    `UPDATE birthday_settings
     SET surprise_photo_path = NULL, updated_at = datetime('now')
     WHERE id = 1`
  );
  if (current.surprise_photo_path) {
    await storageService.deleteFile(current.surprise_photo_path);
  }
  return mapSettingsDto(await getRawSettings());
}

export async function updateTheme(input) {
  await db.run(
    `UPDATE birthday_settings
     SET primary_color = ?,
         background_color = ?,
         celebration_theme = ?,
         show_bear_gifs = ?,
         visible_sections = ?,
         updated_at = datetime('now')
     WHERE id = 1`,
    [
      input.primaryColor,
      input.backgroundColor,
      input.celebrationTheme,
      input.showBearGifs ? 1 : 0,
      JSON.stringify(input.visibleSections),
    ]
  );
  return mapSettingsDto(await getRawSettings());
}

export async function createSpecialReason(text) {
  const result = await db.run('INSERT INTO special_reasons (text) VALUES (?)', [text]);
  return db.get('SELECT id, text FROM special_reasons WHERE id = ?', [
    result.lastInsertRowid,
  ]);
}

export async function deleteSpecialReason(id) {
  const existing = await db.get('SELECT id FROM special_reasons WHERE id = ?', [id]);
  if (!existing) {
    throw new AppError(404, 'REASON_NOT_FOUND', 'Reason note not found.');
  }
  await db.run('DELETE FROM special_reasons WHERE id = ?', [id]);
}

export async function getAppNotifications(sinceId = 0) {
  const rows =
    sinceId > 0
      ? await db.query(
          'SELECT * FROM app_notifications WHERE id > ? ORDER BY id DESC LIMIT 50',
          [sinceId]
        )
      : await db.query('SELECT * FROM app_notifications ORDER BY id DESC LIMIT 50');
  return rows.map(mapNotificationDto);
}

export async function createAppNotification(input) {
  const result = await db.run(
    `INSERT INTO app_notifications (title, body, category) VALUES (?, ?, ?)`,
    [input.title, input.body, input.category || 'general']
  );
  const created = await db.get('SELECT * FROM app_notifications WHERE id = ?', [
    result.lastInsertRowid,
  ]);
  return mapNotificationDto(created);
}

export async function deleteAppNotification(id) {
  const existing = await db.get('SELECT id FROM app_notifications WHERE id = ?', [id]);
  if (!existing) {
    throw new AppError(404, 'NOTIFICATION_NOT_FOUND', 'Notification not found.');
  }
  await db.run('DELETE FROM app_notifications WHERE id = ?', [id]);
}

export async function getAppNotes() {
  const rows = await db.query(
    'SELECT * FROM app_notes ORDER BY is_pinned DESC, updated_at DESC, id DESC LIMIT 100'
  );
  return rows.map(mapNoteDto);
}

export async function createAppNote(input) {
  const result = await db.run(
    `INSERT INTO app_notes (title, content, color_tag, is_pinned, author_label)
     VALUES (?, ?, ?, ?, ?)`,
    [
      input.title,
      input.content || '',
      input.colorTag || 'rose',
      input.isPinned ? 1 : 0,
      input.authorLabel || 'My Note',
    ]
  );
  const created = await db.get('SELECT * FROM app_notes WHERE id = ?', [
    result.lastInsertRowid,
  ]);
  return mapNoteDto(created);
}

export async function updateAppNote(id, input) {
  const existing = await db.get('SELECT * FROM app_notes WHERE id = ?', [id]);
  if (!existing) {
    throw new AppError(404, 'NOTE_NOT_FOUND', 'Note not found.');
  }
  await db.run(
    `UPDATE app_notes
     SET title = ?,
         content = ?,
         color_tag = ?,
         is_pinned = ?,
         author_label = ?,
         updated_at = datetime('now')
     WHERE id = ?`,
    [
      input.title,
      input.content || '',
      input.colorTag || existing.color_tag,
      input.isPinned ? 1 : 0,
      input.authorLabel || existing.author_label,
      id,
    ]
  );
  const updated = await db.get('SELECT * FROM app_notes WHERE id = ?', [id]);
  return mapNoteDto(updated);
}

export async function deleteAppNote(id) {
  const existing = await db.get('SELECT id FROM app_notes WHERE id = ?', [id]);
  if (!existing) {
    throw new AppError(404, 'NOTE_NOT_FOUND', 'Note not found.');
  }
  await db.run('DELETE FROM app_notes WHERE id = ?', [id]);
}

export async function createGalleryPhoto({ title, description, photoDate, buffer, extension }) {
  const filePath = await storageService.saveFile({
    buffer,
    folder: 'photos',
    extension,
  });

  try {
    const maxRow = await db.get('SELECT COALESCE(MAX(sort_order), 0) AS max_order FROM gallery_photos');
    const nextOrder = Number(maxRow?.max_order || 0) + 1;

    const result = await db.run(
      `INSERT INTO gallery_photos (title, description, photo_date, file_path, sort_order)
       VALUES (?, ?, ?, ?, ?)`,
      [title, description || '', photoDate || '', filePath, nextOrder]
    );

    const created = await db.get('SELECT * FROM gallery_photos WHERE id = ?', [
      result.lastInsertRowid,
    ]);
    return mapPhotoDto(created);
  } catch (err) {
    await storageService.deleteFile(filePath);
    throw err;
  }
}

export async function updateGalleryPhoto(id, input) {
  const existing = await db.get('SELECT * FROM gallery_photos WHERE id = ?', [id]);
  if (!existing) {
    throw new AppError(404, 'PHOTO_NOT_FOUND', 'Photo not found.');
  }

  await db.run(
    `UPDATE gallery_photos
     SET title = ?,
         description = ?,
         photo_date = ?,
         updated_at = datetime('now')
     WHERE id = ?`,
    [input.title, input.description || '', input.photoDate || '', id]
  );

  const updated = await db.get('SELECT * FROM gallery_photos WHERE id = ?', [id]);
  return mapPhotoDto(updated);
}

export async function reorderGalleryPhotos(orderedIds) {
  const existingRows = await db.query('SELECT id FROM gallery_photos ORDER BY sort_order ASC, id ASC');
  const existingIds = existingRows.map((r) => r.id);

  if (existingIds.length === 0) return [];

  const existingSet = new Set(existingIds);
  for (const id of orderedIds) {
    if (!existingSet.has(id)) {
      throw new AppError(400, 'INVALID_PHOTO_ORDER', `Photo ID ${id} does not exist.`);
    }
  }

  const seen = new Set(orderedIds);
  const finalOrder = [...orderedIds, ...existingIds.filter((id) => !seen.has(id))];

  await db.transaction(async (tx) => {
    for (let i = 0; i < finalOrder.length; i += 1) {
      await tx.run(
        `UPDATE gallery_photos SET sort_order = ?, updated_at = datetime('now') WHERE id = ?`,
        [i + 1, finalOrder[i]]
      );
    }
  });

  return getPublicPhotos();
}

export async function deleteGalleryPhoto(id) {
  const existing = await db.get('SELECT * FROM gallery_photos WHERE id = ?', [id]);
  if (!existing) {
    throw new AppError(404, 'PHOTO_NOT_FOUND', 'Photo not found.');
  }

  await db.run('DELETE FROM gallery_photos WHERE id = ?', [id]);
  await storageService.deleteFile(existing.file_path);
}

export async function getQuizQuestions() {
  const rows = await db.query('SELECT * FROM quiz_questions ORDER BY sort_order ASC, id ASC');
  return rows.map(mapQuizDto);
}

export async function createQuizQuestion(input) {
  const maxRow = await db.get(
    'SELECT COALESCE(MAX(sort_order), 0) AS max_order FROM quiz_questions'
  );
  const nextOrder = Number(maxRow?.max_order || 0) + 1;

  const result = await db.run(
    `INSERT INTO quiz_questions (question, options_json, correct_index, fun_fact, sort_order)
     VALUES (?, ?, ?, ?, ?)`,
    [
      input.question,
      JSON.stringify(input.options),
      input.correctIndex,
      input.funFact || '',
      nextOrder,
    ]
  );

  const created = await db.get('SELECT * FROM quiz_questions WHERE id = ?', [
    result.lastInsertRowid,
  ]);
  return mapQuizDto(created);
}

export async function updateQuizQuestion(id, input) {
  const existing = await db.get('SELECT * FROM quiz_questions WHERE id = ?', [id]);
  if (!existing) {
    throw new AppError(404, 'QUIZ_NOT_FOUND', 'Quiz question not found.');
  }

  await db.run(
    `UPDATE quiz_questions
     SET question = ?,
         options_json = ?,
         correct_index = ?,
         fun_fact = ?
     WHERE id = ?`,
    [
      input.question,
      JSON.stringify(input.options),
      input.correctIndex,
      input.funFact || '',
      id,
    ]
  );

  const updated = await db.get('SELECT * FROM quiz_questions WHERE id = ?', [id]);
  return mapQuizDto(updated);
}

export async function deleteQuizQuestion(id) {
  const existing = await db.get('SELECT * FROM quiz_questions WHERE id = ?', [id]);
  if (!existing) {
    throw new AppError(404, 'QUIZ_NOT_FOUND', 'Quiz question not found.');
  }
  await db.run('DELETE FROM quiz_questions WHERE id = ?', [id]);
}

export async function updateMusicSettings(input) {
  await db.run(
    `UPDATE birthday_settings
     SET music_enabled = ?,
         music_title = ?,
         music_autoplay_on_open = ?,
         music_volume = ?,
         updated_at = datetime('now')
     WHERE id = 1`,
    [
      input.musicEnabled ? 1 : 0,
      input.musicTitle,
      input.musicAutoplayOnOpen ? 1 : 0,
      input.musicVolume,
    ]
  );
  return mapSettingsDto(await getRawSettings());
}

export async function useBuiltinMusicFile() {
  const buffer = await fs.readFile(BUILTIN_MP3_PATH);
  return uploadMusicFile(buffer, '.mp3', 'Soft Birthday Music Box');
}

export async function updateWelcomeCake(input) {
  await db.run(
    `UPDATE birthday_settings
     SET welcome_heading = ?,
         welcome_subtitle = ?,
         welcome_button_text = ?,
         enable_runaway_no = ?,
         cake_wish_message = ?,
         updated_at = datetime('now')
     WHERE id = 1`,
    [
      input.welcomeHeading,
      input.welcomeSubtitle,
      input.welcomeButtonText,
      input.enableRunawayNo ? 1 : 0,
      input.cakeWishMessage || '',
    ]
  );
  return mapSettingsDto(await getRawSettings());
}

export async function updateAnimations(input) {
  await db.run(
    `UPDATE birthday_settings
     SET animation_preset = ?,
         ambient_effect = ?,
         updated_at = datetime('now')
     WHERE id = 1`,
    [input.animationPreset, input.ambientEffect]
  );
  return mapSettingsDto(await getRawSettings());
}

export async function uploadCustomSticker(slot, buffer, extension) {
  const current = await getRawSettings();
  const customMap = parseCustomStickers(current.custom_stickers);
  const oldPath = customMap[slot];

  const newPath = await storageService.saveFile({
    buffer,
    folder: 'stickers',
    extension,
  });

  customMap[slot] = newPath;

  await db.run(
    `UPDATE birthday_settings
     SET custom_stickers = ?, updated_at = datetime('now')
     WHERE id = 1`,
    [JSON.stringify(customMap)]
  );

  if (oldPath) {
    await storageService.deleteFile(oldPath);
  }

  return mapSettingsDto(await getRawSettings());
}

export async function removeCustomSticker(slot) {
  const current = await getRawSettings();
  const customMap = parseCustomStickers(current.custom_stickers);
  const oldPath = customMap[slot];
  delete customMap[slot];

  await db.run(
    `UPDATE birthday_settings
     SET custom_stickers = ?, updated_at = datetime('now')
     WHERE id = 1`,
    [JSON.stringify(customMap)]
  );

  if (oldPath) {
    await storageService.deleteFile(oldPath);
  }

  return mapSettingsDto(await getRawSettings());
}

export async function uploadMusicFile(buffer, extension, title) {
  const current = await getRawSettings();
  const newPath = await storageService.saveFile({
    buffer,
    folder: 'music',
    extension,
  });

  const nextTitle = (title || '').trim() || current.music_title || 'Birthday Melody';

  await db.run(
    `UPDATE birthday_settings
     SET music_file_path = ?,
         music_title = ?,
         music_enabled = 1,
         updated_at = datetime('now')
     WHERE id = 1`,
    [newPath, nextTitle]
  );

  if (current.music_file_path) {
    await storageService.deleteFile(current.music_file_path);
  }

  return mapSettingsDto(await getRawSettings());
}

export async function removeMusicFile() {
  const current = await getRawSettings();
  await db.run(
    `UPDATE birthday_settings
     SET music_file_path = NULL,
         music_enabled = 0,
         updated_at = datetime('now')
     WHERE id = 1`
  );

  if (current.music_file_path) {
    await storageService.deleteFile(current.music_file_path);
  }

  return mapSettingsDto(await getRawSettings());
}

export async function changeAdminPassword(adminId, currentPassword, newPassword) {
  const admin = await db.get('SELECT id, password_hash FROM admins WHERE id = ?', [adminId]);
  if (!admin) {
    throw new AppError(404, 'ADMIN_NOT_FOUND', 'Admin account not found.');
  }

  const valid = await bcrypt.compare(currentPassword, admin.password_hash);
  if (!valid) {
    throw new AppError(401, 'INVALID_PASSWORD', 'Current password is incorrect.');
  }

  const nextHash = await bcrypt.hash(newPassword, 12);
  await db.run(
    `UPDATE admins SET password_hash = ?, updated_at = datetime('now') WHERE id = ?`,
    [nextHash, adminId]
  );
}

export async function verifyLockPin(pin) {
  const row = await getRawSettings();
  if (!row.lock_enabled || !row.lock_pin_hash) {
    return { unlocked: true };
  }
  const ok = await bcrypt.compare(pin, row.lock_pin_hash);
  if (!ok) {
    throw new AppError(401, 'WRONG_PIN', 'Oops, galat passcode! Hint dekh kar phir try karo.');
  }
  return { unlocked: true };
}

export async function updateKawaiiFunSettings(input) {
  const current = await getRawSettings();
  let nextPinHash = current.lock_pin_hash || '';
  if (input.newPin && /^\d{4}$/.test(input.newPin)) {
    nextPinHash = await bcrypt.hash(input.newPin, 10);
  }
  await db.run(
    `UPDATE birthday_settings
     SET lock_enabled = ?,
         lock_pin_hash = ?,
         lock_hint = ?,
         open_when_json = ?,
         wheel_prizes_json = ?,
         gift_boxes_json = ?,
         updated_at = datetime('now')
     WHERE id = 1`,
    [
      input.lockEnabled ? 1 : 0,
      nextPinHash,
      input.lockHint,
      JSON.stringify(input.openWhen),
      JSON.stringify(input.wheelPrizes),
      JSON.stringify(input.giftBoxes),
    ]
  );
  return mapSettingsDto(await getRawSettings());
}
