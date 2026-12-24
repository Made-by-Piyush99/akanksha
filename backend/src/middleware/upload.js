import multer from 'multer';

const memoryStorage = multer.memoryStorage();

export const uploadImageMiddleware = multer({
  storage: memoryStorage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB
    files: 1,
  },
}).single('photo');

export const uploadAudioMiddleware = multer({
  storage: memoryStorage,
  limits: {
    fileSize: 15 * 1024 * 1024, // 15 MB
    files: 1,
  },
}).single('audio');
