import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { AppError, asyncHandler } from '../utils/errors.js';
import { noteSchema, publicWishSchema, unlockPinSchema } from '../utils/validators.js';
import {
  createAppNote,
  createPublicWish,
  deleteAppNote,
  getAppNotes,
  getAppNotifications,
  getPublicBirthdayPayload,
  getPublicPhotos,
  getPublicSurprise,
  getPublicTheme,
  getPublicWishes,
  updateAppNote,
  verifyLockPin,
} from '../services/birthdayService.js';

export const publicRouter = Router();

const wishRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      code: 'RATE_LIMITED',
      message: 'Too many wishes submitted recently. Please try again in a few minutes.',
    },
  },
});

const noteRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      code: 'RATE_LIMITED',
      message: 'Too many note requests. Please wait a moment.',
    },
  },
});

const unlockRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      code: 'RATE_LIMITED',
      message: 'Bahut saari tries ho gayi — ek minute baad hint dekh kar try karo!',
    },
  },
});

publicRouter.post(
  '/unlock',
  unlockRateLimiter,
  asyncHandler(async (req, res) => {
    const { pin } = unlockPinSchema.parse(req.body);
    const result = await verifyLockPin(pin);
    res.json({ success: true, data: result });
  })
);

publicRouter.get(
  '/birthday',
  asyncHandler(async (_req, res) => {
    const data = await getPublicBirthdayPayload();
    res.json({ success: true, data });
  })
);

publicRouter.get(
  '/photos',
  asyncHandler(async (_req, res) => {
    const photos = await getPublicPhotos();
    res.json({ success: true, data: photos });
  })
);

publicRouter.get(
  '/surprise',
  asyncHandler(async (_req, res) => {
    const surprise = await getPublicSurprise();
    res.json({ success: true, data: surprise });
  })
);

publicRouter.get(
  '/theme',
  asyncHandler(async (_req, res) => {
    const theme = await getPublicTheme();
    res.json({ success: true, data: theme });
  })
);

publicRouter.get(
  '/wishes',
  asyncHandler(async (_req, res) => {
    const wishes = await getPublicWishes();
    res.json({ success: true, data: wishes });
  })
);

publicRouter.post(
  '/wishes',
  wishRateLimiter,
  asyncHandler(async (req, res) => {
    const input = publicWishSchema.parse(req.body);
    const result = await createPublicWish(input);
    res.status(201).json({ success: true, data: result });
  })
);

// App Notifications Feed (polled by Android App foreground + WorkManager)
publicRouter.get(
  '/notifications',
  asyncHandler(async (req, res) => {
    const sinceId = Math.max(0, Number(req.query.sinceId) || 0);
    const notifications = await getAppNotifications(sinceId);
    res.json({ success: true, data: notifications });
  })
);

// Synced Birthday Notes (Note App feature for Android App & Website)
publicRouter.get(
  '/notes',
  asyncHandler(async (_req, res) => {
    const notes = await getAppNotes();
    res.json({ success: true, data: notes });
  })
);

publicRouter.post(
  '/notes',
  noteRateLimiter,
  asyncHandler(async (req, res) => {
    const input = noteSchema.parse(req.body);
    const created = await createAppNote(input);
    res.status(201).json({ success: true, data: created });
  })
);

publicRouter.put(
  '/notes/:id',
  noteRateLimiter,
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

publicRouter.delete(
  '/notes/:id',
  noteRateLimiter,
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      throw new AppError(400, 'INVALID_ID', 'Invalid note ID.');
    }
    await deleteAppNote(id);
    res.json({ success: true, data: { deletedId: id } });
  })
);
