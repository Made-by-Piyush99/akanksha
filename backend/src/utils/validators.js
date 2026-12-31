import { z } from 'zod';

const hexColorRegex = /^#[0-9a-fA-F]{6}$/;
const dateRegex = /^\d{4}-\d{2}-\d{2}$/;

function isValidTimeZone(tz) {
  try {
    Intl.DateTimeFormat(undefined, { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

export const loginSchema = z.object({
  username: z.string().trim().min(2, 'Username is required').max(64),
  password: z.string().min(1, 'Password is required').max(200),
  clientType: z.enum(['web', 'mobile']).optional().default('web'),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required').max(200),
  newPassword: z
    .string()
    .min(8, 'New password must be at least 8 characters long')
    .max(200),
});

export const birthdayDetailsSchema = z.object({
  personName: z.string().trim().min(1, 'Birthday person name is required').max(80),
  birthdayDate: z
    .string()
    .trim()
    .regex(dateRegex, 'Birthday date must be in YYYY-MM-DD format'),
  timezone: z
    .string()
    .trim()
    .min(1, 'Timezone is required')
    .refine(isValidTimeZone, 'Please provide a valid IANA timezone (e.g. Asia/Kolkata)'),
  shortGreeting: z.string().trim().min(1, 'Short greeting is required').max(240),
  mainMessage: z.string().trim().min(1, 'Main birthday message is required').max(2000),
  senderName: z.string().trim().min(1, 'Sender name is required').max(80),
  footerText: z.string().trim().max(240).optional().default(''),
  footerAuthor: z.string().trim().max(80).optional().default(''),
});

export const letterSchema = z.object({
  letterHeading: z.string().trim().min(1, 'Letter heading is required').max(140),
  letterBody: z.string().trim().min(1, 'Letter content is required').max(6000),
  senderName: z.string().trim().min(1, 'Sender name is required').max(80),
});

export const surpriseSchema = z.object({
  surpriseHeading: z.string().trim().min(1, 'Surprise heading is required').max(140),
  surpriseMessage: z.string().trim().min(1, 'Surprise message is required').max(3000),
});

export const scratchCardSchema = z.object({
  scratchTitle: z.string().trim().min(1, 'Scratch card title is required').max(120),
  scratchSubtitle: z.string().trim().min(1, 'Scratch card subtitle is required').max(200),
  scratchReward: z.string().trim().min(1, 'Gift pass text is required').max(500),
});

export const themeSchema = z.object({
  primaryColor: z.string().trim().regex(hexColorRegex, 'Primary colour must be a valid hex colour'),
  backgroundColor: z
    .string()
    .trim()
    .regex(hexColorRegex, 'Background colour must be a valid hex colour'),
  celebrationTheme: z.enum([
    'pastel-rose',
    'golden-hour',
    'lavender-dream',
    'mint-confetti',
  ]),
  showBearGifs: z.boolean().optional().default(true),
  visibleSections: z.object({
    welcome: z.boolean(),
    hero: z.boolean(),
    countdown: z.boolean(),
    gallery: z.boolean(),
    letter: z.boolean(),
    cake: z.boolean(),
    reasonsJar: z.boolean().optional().default(true),
    games: z.boolean().optional().default(true),
    scratchCard: z.boolean().optional().default(true),
    wishes: z.boolean().optional().default(true),
    surprise: z.boolean(),
    footer: z.boolean(),
  }),
});

export const reasonSchema = z.object({
  text: z.string().trim().min(2, 'Reason text must be at least 2 characters').max(240),
});

export const photoMetaSchema = z.object({
  title: z.string().trim().min(1, 'Photo title is required').max(120),
  description: z.string().trim().max(500).optional().default(''),
  photoDate: z.string().trim().max(40).optional().default(''),
});

export const photoReorderSchema = z.object({
  orderedIds: z
    .array(z.number().int().positive())
    .min(1, 'At least one photo ID is required'),
});

export const musicSettingsSchema = z.object({
  musicEnabled: z.boolean(),
  musicTitle: z.string().trim().min(1, 'Music title is required').max(120),
  musicAutoplayOnOpen: z.boolean().optional().default(true),
  musicVolume: z.number().min(0.1).max(1).optional().default(0.7),
});

export const welcomeCakeSchema = z.object({
  welcomeHeading: z.string().trim().min(1, 'Welcome heading is required').max(160),
  welcomeSubtitle: z.string().trim().min(1, 'Welcome subtitle is required').max(300),
  welcomeButtonText: z.string().trim().min(1, 'Button text is required').max(60),
  enableRunawayNo: z.boolean(),
  cakeWishMessage: z.string().trim().max(400).optional().default(''),
});

export const animationsSchema = z.object({
  animationPreset: z.enum([
    'kawaii-bounce',
    'gentle-dream',
    'party-sparkle',
    'minimal-calm',
  ]),
  ambientEffect: z.enum([
    'stars-hearts',
    'floating-balloons',
    'sparkle-confetti',
    'none',
  ]),
});

export const STICKER_SLOTS = ['welcome', 'hero', 'letter', 'cake', 'jar', 'gift'];

export const notificationSchema = z.object({
  title: z.string().trim().min(1, 'Notification title is required').max(100),
  body: z.string().trim().min(1, 'Notification message is required').max(300),
  category: z
    .enum(['birthday', 'surprise', 'reminder', 'love', 'general'])
    .optional()
    .default('general'),
});

export const noteSchema = z.object({
  title: z.string().trim().min(1, 'Note title is required').max(120),
  content: z.string().trim().max(4000).optional().default(''),
  colorTag: z
    .enum(['rose', 'amber', 'lavender', 'mint', 'sky'])
    .optional()
    .default('rose'),
  isPinned: z.boolean().optional().default(false),
  authorLabel: z.string().trim().max(40).optional().default('My Note'),
});

export const quizQuestionSchema = z
  .object({
    question: z.string().trim().min(3, 'Question must be at least 3 characters').max(220),
    options: z
      .array(z.string().trim().min(1, 'Option cannot be empty').max(100))
      .min(2, 'Provide at least 2 options')
      .max(4, 'Maximum 4 options allowed'),
    correctIndex: z.number().int().min(0).max(3),
    funFact: z.string().trim().max(260).optional().default(''),
  })
  .refine((val) => val.correctIndex < val.options.length, {
    message: 'Correct option index must match one of the provided options',
    path: ['correctIndex'],
  });

export const publicWishSchema = z.object({
  authorName: z.string().trim().min(1, 'Please enter your name').max(60),
  relation: z.string().trim().max(50).optional().default(''),
  message: z.string().trim().min(3, 'Please write a birthday wish').max(500),
});

export const wishModerationSettingsSchema = z.object({
  wishesRequireApproval: z.boolean(),
});

export const unlockPinSchema = z.object({
  pin: z.string().trim().regex(/^\d{4}$/, 'Please enter a 4-digit PIN.'),
});

export const kawaiiFunSchema = z.object({
  lockEnabled: z.boolean(),
  newPin: z
    .string()
    .trim()
    .refine((v) => v === '' || /^\d{4}$/.test(v), 'PIN must be exactly 4 digits.')
    .optional()
    .default(''),
  lockHint: z.string().trim().min(1, 'Lock hint is required').max(140),
  openWhen: z
    .array(
      z.object({
        id: z.string().trim().min(1).max(32),
        label: z.string().trim().min(1).max(60),
        theme: z.enum(['rose', 'lavender', 'butter', 'mint']).default('rose'),
        character: z.string().trim().min(1).max(40).default('panda-wave'),
        title: z.string().trim().min(1).max(100),
        message: z.string().trim().min(1).max(1200),
      })
    )
    .min(1)
    .max(6),
  wheelPrizes: z
    .array(
      z.object({
        label: z.string().trim().min(1).max(40),
        color: z.string().trim().regex(hexColorRegex),
      })
    )
    .min(4)
    .max(8),
  giftBoxes: z
    .array(
      z.object({
        id: z.string().trim().min(1).max(32),
        title: z.string().trim().min(1).max(80),
        badge: z.string().trim().min(1).max(40),
        character: z.string().trim().min(1).max(40).default('panda-wave'),
        message: z.string().trim().min(1).max(400),
      })
    )
    .length(3),
});
