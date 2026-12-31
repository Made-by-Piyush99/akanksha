import { Router } from 'express';
import bcrypt from 'bcryptjs';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { db } from '../db/database.js';
import { AppError, asyncHandler } from '../utils/errors.js';
import {
  clearAuthCookies,
  createAdminSession,
  hashSessionToken,
  requireAdminAuth,
  SESSION_COOKIE_NAME,
  setAuthCookies,
} from '../middleware/auth.js';
import { uploadAudioMiddleware, uploadImageMiddleware } from '../middleware/upload.js';
import { validateAudioUpload, validateImageUpload } from '../utils/fileValidation.js';
import {
  STICKER_SLOTS,
  animationsSchema,
  birthdayDetailsSchema,
  changePasswordSchema,
  kawaiiFunSchema,
  letterSchema,
  loginSchema,
  musicSettingsSchema,
  noteSchema,
  notificationSchema,
  photoMetaSchema,
  photoReorderSchema,
  quizQuestionSchema,
  reasonSchema,
  scratchCardSchema,
  surpriseSchema,
  themeSchema,
  welcomeCakeSchema,
  wishModerationSettingsSchema,
} from '../utils/validators.js';
import {
  changeAdminPassword,
  createAppNote,
  createAppNotification,
  createGalleryPhoto,
  createQuizQuestion,
  createSpecialReason,
  deleteAppNote,
  deleteAppNotification,
  deleteGalleryPhoto,
  deleteQuizQuestion,
  deleteSpecialReason,
  deleteWish,
  getAdminDashboardPayload,
  getAllWishesAdmin,
  getAppNotes,
  getAppNotifications,
  getPublicPhotos,
  getQuizQuestions,
  removeCustomSticker,
  removeMusicFile,
  removeProfilePhoto,
  removeSurprisePhoto,
  reorderGalleryPhotos,
  setWishApproval,
  updateAnimations,
  updateBirthdayDetails,
  updateGalleryPhoto,
  updateKawaiiFunSettings,
  updateLetter,
  updateMusicSettings,
  updateProfilePhoto,
  updateQuizQuestion,
  updateScratchCard,
  updateSurprisePhoto,
  updateSurpriseText,
  updateTheme,
  updateWelcomeCake,
  updateWishesSettings,
  uploadCustomSticker,
  uploadMusicFile,
  useBuiltinMusicFile,
} from '../services/birthdayService.js';

export const adminRouter = Router();

const loginRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      code: 'RATE_LIMITED',
      message: 'Too many login attempts. Please wait 15 minutes and try again.',
    },
  },
});

adminRouter.get(
  '/setup-status',
  asyncHandler(async (_req, res) => {
    const row = await db.get('SELECT COUNT(*) AS count FROM admins');
    res.json({
      success: true,
      data: {
        hasAdmin: Number(row?.count || 0) > 0,
      },
    });
  })
);

adminRouter.post(
  '/login',
  loginRateLimiter,
  asyncHandler(async (req, res) => {
    const input = loginSchema.parse(req.body);

    const admin = await db.get(
      'SELECT id, username, password_hash FROM admins WHERE username = ?',
      [input.username]
    );

    const dummyHash = '$2b$12$C6UzMDM.H6dfI/f/IKcEeO6tY5fW1p4H8Z5nJ0f9Q9iW3mB5vG6K2';
    const passwordValid = admin
      ? await bcrypt.compare(input.password, admin.password_hash)
      : await bcrypt.compare(input.password, dummyHash).then(() => false);

    if (!admin || !passwordValid) {
      throw new AppError(401, 'INVALID_CREDENTIALS', 'Incorrect username or password.');
    }

    const session = await createAdminSession(admin.id);

    if (input.clientType === 'mobile') {
      return res.json({
        success: true,
        data: {
          admin: { id: admin.id, username: admin.username },
          token: session.rawToken,
          expiresAt: session.expiresAt,
        },
      });
    }

    setAuthCookies(res, session);
    return res.json({
      success: true,
      data: {
        admin: { id: admin.id, username: admin.username },
        csrfToken: session.csrfToken,
        expiresAt: session.expiresAt,
      },
    });
  })
);

adminRouter.post(
  '/logout',
  requireAdminAuth,
  asyncHandler(async (req, res) => {
    const authHeader = req.get('authorization') || '';
    const bearerToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    const cookieToken = req.cookies?.[SESSION_COOKIE_NAME] || '';
    const rawToken = bearerToken || cookieToken;

    if (rawToken) {
      await db.run('DELETE FROM admin_sessions WHERE token_hash = ?', [
        hashSessionToken(rawToken),
      ]);
    }
    clearAuthCookies(res);
    res.json({ success: true, data: { loggedOut: true } });
  })
);

adminRouter.get(
  '/session',
  requireAdminAuth,
  asyncHandler(async (req, res) => {
    res.json({
      success: true,
      data: {
        authenticated: true,
        admin: {
          id: req.admin.id,
          username: req.admin.username,
        },
        csrfToken: req.admin.csrfToken,
      },
    });
  })
);

// Protected Admin routes below
adminRouter.use(requireAdminAuth);

adminRouter.put(
  '/password',
  asyncHandler(async (req, res) => {
    const input = changePasswordSchema.parse(req.body);
    await changeAdminPassword(req.admin.id, input.currentPassword, input.newPassword);
    res.json({ success: true, data: { updated: true } });
  })
);

adminRouter.get(
  '/settings',
  asyncHandler(async (_req, res) => {
    const data = await getAdminDashboardPayload();
    res.json({ success: true, data });
  })
);

adminRouter.put(
  '/birthday',
  asyncHandler(async (req, res) => {
    const input = birthdayDetailsSchema.parse(req.body);
    const updated = await updateBirthdayDetails(input);
    res.json({ success: true, data: updated });
  })
);

adminRouter.post(
  '/profile-photo',
  uploadImageMiddleware,
  asyncHandler(async (req, res) => {
    const ext = validateImageUpload(req.file);
    const updated = await updateProfilePhoto(req.file.buffer, ext);
    res.json({ success: true, data: updated });
  })
);

adminRouter.delete(
  '/profile-photo',
  asyncHandler(async (_req, res) => {
    const updated = await removeProfilePhoto();
    res.json({ success: true, data: updated });
  })
);

adminRouter.put(
  '/letter',
  asyncHandler(async (req, res) => {
    const input = letterSchema.parse(req.body);
    const updated = await updateLetter(input);
    res.json({ success: true, data: updated });
  })
);

adminRouter.put(
  '/surprise',
  asyncHandler(async (req, res) => {
    const input = surpriseSchema.parse(req.body);
    const updated = await updateSurpriseText(input);
    res.json({ success: true, data: updated });
  })
);

adminRouter.put(
  '/scratch-card',
  asyncHandler(async (req, res) => {
    const input = scratchCardSchema.parse(req.body);
    const updated = await updateScratchCard(input);
    res.json({ success: true, data: updated });
  })
);

adminRouter.post(
  '/surprise-photo',
  uploadImageMiddleware,
  asyncHandler(async (req, res) => {
    const ext = validateImageUpload(req.file);
    const updated = await updateSurprisePhoto(req.file.buffer, ext);
    res.json({ success: true, data: updated });
  })
);

adminRouter.delete(
  '/surprise-photo',
  asyncHandler(async (_req, res) => {
    const updated = await removeSurprisePhoto();
    res.json({ success: true, data: updated });
  })
);

adminRouter.put(
  '/theme',
  asyncHandler(async (req, res) => {
    const input = themeSchema.parse(req.body);
    const updated = await updateTheme(input);
    res.json({ success: true, data: updated });
  })
);

adminRouter.get(
  '/photos',
  asyncHandler(async (_req, res) => {
    const photos = await getPublicPhotos();
    res.json({ success: true, data: photos });
  })
);

adminRouter.post(
  '/photos',
  uploadImageMiddleware,
  asyncHandler(async (req, res) => {
    const ext = validateImageUpload(req.file);
    const meta = photoMetaSchema.parse({
      title: req.body?.title,
      description: req.body?.description || '',
      photoDate: req.body?.photoDate || '',
    });

    const created = await createGalleryPhoto({
      ...meta,
      buffer: req.file.buffer,
      extension: ext,
    });
    res.status(201).json({ success: true, data: created });
  })
);

adminRouter.put(
  '/photos/reorder',
  asyncHandler(async (req, res) => {
    const { orderedIds } = photoReorderSchema.parse(req.body);
    const photos = await reorderGalleryPhotos(orderedIds);
    res.json({ success: true, data: photos });
  })
);

adminRouter.put(
  '/photos/:id',
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      throw new AppError(400, 'INVALID_ID', 'Invalid photo ID.');
    }
    const input = photoMetaSchema.parse(req.body);
    const updated = await updateGalleryPhoto(id, input);
    res.json({ success: true, data: updated });
  })
);

adminRouter.delete(
  '/photos/:id',
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      throw new AppError(400, 'INVALID_ID', 'Invalid photo ID.');
    }
    await deleteGalleryPhoto(id);
    res.json({ success: true, data: { deletedId: id } });
  })
);

// Quiz Management
adminRouter.get(
  '/quiz',
  asyncHandler(async (_req, res) => {
    const questions = await getQuizQuestions();
    res.json({ success: true, data: questions });
  })
);

adminRouter.post(
  '/quiz',
  asyncHandler(async (req, res) => {
    const input = quizQuestionSchema.parse(req.body);
    const created = await createQuizQuestion(input);
    res.status(201).json({ success: true, data: created });
  })
);

adminRouter.put(
  '/quiz/:id',
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      throw new AppError(400, 'INVALID_ID', 'Invalid question ID.');
    }
    const input = quizQuestionSchema.parse(req.body);
    const updated = await updateQuizQuestion(id, input);
    res.json({ success: true, data: updated });
  })
);

adminRouter.delete(
  '/quiz/:id',
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      throw new AppError(400, 'INVALID_ID', 'Invalid question ID.');
    }
    await deleteQuizQuestion(id);
    res.json({ success: true, data: { deletedId: id } });
  })
);

// Special Reasons Jar
adminRouter.post(
  '/reasons',
  asyncHandler(async (req, res) => {
    const input = reasonSchema.parse(req.body);
    const created = await createSpecialReason(input.text);
    res.status(201).json({ success: true, data: created });
  })
);

adminRouter.delete(
  '/reasons/:id',
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      throw new AppError(400, 'INVALID_ID', 'Invalid reason ID.');
    }
    await deleteSpecialReason(id);
    res.json({ success: true, data: { deletedId: id } });
  })
);

// Wishes Wall Moderation
adminRouter.get(
  '/wishes',
  asyncHandler(async (_req, res) => {
    const wishes = await getAllWishesAdmin();
    res.json({ success: true, data: wishes });
  })
);

adminRouter.put(
  '/wishes/settings',
  asyncHandler(async (req, res) => {
    const input = wishModerationSettingsSchema.parse(req.body);
    const updated = await updateWishesSettings(input);
    res.json({ success: true, data: updated });
  })
);

adminRouter.put(
  '/wishes/:id/approval',
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      throw new AppError(400, 'INVALID_ID', 'Invalid wish ID.');
    }
    const { isApproved } = z.object({ isApproved: z.boolean() }).parse(req.body);
    const updated = await setWishApproval(id, isApproved);
    res.json({ success: true, data: updated });
  })
);

adminRouter.delete(
  '/wishes/:id',
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      throw new AppError(400, 'INVALID_ID', 'Invalid wish ID.');
    }
    await deleteWish(id);
    res.json({ success: true, data: { deletedId: id } });
  })
);

// Music Management
adminRouter.put(
  '/music/settings',
  asyncHandler(async (req, res) => {
    const input = musicSettingsSchema.parse(req.body);
    const updated = await updateMusicSettings(input);
    res.json({ success: true, data: updated });
  })
);

adminRouter.post(
  '/music/builtin',
  asyncHandler(async (_req, res) => {
    const updated = await useBuiltinMusicFile();
    res.json({ success: true, data: updated });
  })
);

// Welcome, Cake Wish, Animations & Custom Stickers/GIFs
adminRouter.put(
  '/welcome-cake',
  asyncHandler(async (req, res) => {
    const input = welcomeCakeSchema.parse(req.body);
    const updated = await updateWelcomeCake(input);
    res.json({ success: true, data: updated });
  })
);

adminRouter.put(
  '/animations',
  asyncHandler(async (req, res) => {
    const input = animationsSchema.parse(req.body);
    const updated = await updateAnimations(input);
    res.json({ success: true, data: updated });
  })
);

adminRouter.put(
  '/kawaii-fun',
  asyncHandler(async (req, res) => {
    const input = kawaiiFunSchema.parse(req.body);
    const updated = await updateKawaiiFunSettings(input);
    res.json({ success: true, data: updated });
  })
);

adminRouter.post(
  '/stickers/:slot',
  uploadImageMiddleware,
  asyncHandler(async (req, res) => {
    const { slot } = req.params;
    if (!STICKER_SLOTS.includes(slot)) {
      throw new AppError(400, 'INVALID_SLOT', 'Invalid sticker slot.');
    }
    const ext = validateImageUpload(req.file);
    const updated = await uploadCustomSticker(slot, req.file.buffer, ext);
    res.json({ success: true, data: updated });
  })
);

adminRouter.delete(
  '/stickers/:slot',
  asyncHandler(async (req, res) => {
    const { slot } = req.params;
    if (!STICKER_SLOTS.includes(slot)) {
      throw new AppError(400, 'INVALID_SLOT', 'Invalid sticker slot.');
    }
    const updated = await removeCustomSticker(slot);
    res.json({ success: true, data: updated });
  })
);

// App Notifications Management (Admin -> Android App)
adminRouter.get(
  '/notifications',
  asyncHandler(async (_req, res) => {
    const notifications = await getAppNotifications(0);
    res.json({ success: true, data: notifications });
  })
);

adminRouter.post(
  '/notifications',
  asyncHandler(async (req, res) => {
    const input = notificationSchema.parse(req.body);
    const created = await createAppNotification(input);
    res.status(201).json({ success: true, data: created });
  })
);

adminRouter.delete(
  '/notifications/:id',
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      throw new AppError(400, 'INVALID_ID', 'Invalid notification ID.');
    }
    await deleteAppNotification(id);
    res.json({ success: true, data: { deletedId: id } });
  })
);

// App Notes Management (Synced Notes from Admin)
adminRouter.get(
  '/notes',
  asyncHandler(async (_req, res) => {
    const notes = await getAppNotes();
    res.json({ success: true, data: notes });
  })
);

adminRouter.post(
  '/notes',
  asyncHandler(async (req, res) => {
    const input = noteSchema.parse({
      ...req.body,
      authorLabel: req.body?.authorLabel || 'From Admin',
    });
    const created = await createAppNote(input);
    res.status(201).json({ success: true, data: created });
  })
);

adminRouter.put(
  '/notes/:id',
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      throw new AppError(400, 'INVALID_ID', 'Invalid note ID.');
    }
    const input = noteSchema.parse(req.body);
    const updated = await updateAppNote(id, input);
    res.json({ success: true, data: updated });
  })
);

adminRouter.delete(
  '/notes/:id',
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      throw new AppError(400, 'INVALID_ID', 'Invalid note ID.');
    }
    await deleteAppNote(id);
    res.json({ success: true, data: { deletedId: id } });
  })
);

adminRouter.post(
  '/music/upload',
  uploadAudioMiddleware,
  asyncHandler(async (req, res) => {
    const ext = validateAudioUpload(req.file);
    const title = typeof req.body?.musicTitle === 'string' ? req.body.musicTitle : '';
    const updated = await uploadMusicFile(req.file.buffer, ext, title);
    res.json({ success: true, data: updated });
  })
);

adminRouter.delete(
  '/music',
  asyncHandler(async (_req, res) => {
    const updated = await removeMusicFile();
    res.json({ success: true, data: updated });
  })
);
