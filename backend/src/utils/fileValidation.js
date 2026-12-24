import { AppError } from './errors.js';

const IMAGE_SIGNATURES = [
  {
    ext: '.jpg',
    mimes: ['image/jpeg', 'image/jpg'],
    match: (buf) => buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff,
  },
  {
    ext: '.png',
    mimes: ['image/png'],
    match: (buf) =>
      buf.length >= 8 &&
      buf[0] === 0x89 &&
      buf[1] === 0x50 &&
      buf[2] === 0x4e &&
      buf[3] === 0x47 &&
      buf[4] === 0x0d &&
      buf[5] === 0x0a &&
      buf[6] === 0x1a &&
      buf[7] === 0x0a,
  },
  {
    ext: '.webp',
    mimes: ['image/webp'],
    match: (buf) =>
      buf.length >= 12 &&
      buf.toString('ascii', 0, 4) === 'RIFF' &&
      buf.toString('ascii', 8, 12) === 'WEBP',
  },
  {
    ext: '.gif',
    mimes: ['image/gif'],
    match: (buf) =>
      buf.length >= 6 &&
      (buf.toString('ascii', 0, 6) === 'GIF87a' || buf.toString('ascii', 0, 6) === 'GIF89a'),
  },
];

const AUDIO_SIGNATURES = [
  {
    ext: '.mp3',
    mimes: ['audio/mpeg', 'audio/mp3', 'audio/x-mpeg', 'audio/mpeg3'],
    match: (buf) => {
      if (buf.length < 3) return false;
      if (buf.toString('ascii', 0, 3) === 'ID3') return true;
      // MPEG audio frame sync (11 bits set)
      return buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0;
    },
  },
  {
    ext: '.wav',
    mimes: ['audio/wav', 'audio/wave', 'audio/x-wav'],
    match: (buf) =>
      buf.length >= 12 &&
      buf.toString('ascii', 0, 4) === 'RIFF' &&
      buf.toString('ascii', 8, 12) === 'WAVE',
  },
  {
    ext: '.ogg',
    mimes: ['audio/ogg', 'application/ogg'],
    match: (buf) => buf.length >= 4 && buf.toString('ascii', 0, 4) === 'OggS',
  },
  {
    ext: '.m4a',
    mimes: ['audio/mp4', 'audio/x-m4a', 'audio/aac'],
    match: (buf) => buf.length >= 12 && buf.toString('ascii', 4, 8) === 'ftyp',
  },
];

export function validateImageUpload(file) {
  if (!file || !file.buffer || file.buffer.length === 0) {
    throw new AppError(400, 'FILE_REQUIRED', 'Please choose an image file to upload.');
  }

  const matched = IMAGE_SIGNATURES.find(
    (sig) => sig.mimes.includes(file.mimetype) && sig.match(file.buffer)
  );

  if (!matched) {
    throw new AppError(
      400,
      'INVALID_IMAGE_FILE',
      'Only valid JPG, PNG, WebP, or GIF images are allowed.'
    );
  }

  return matched.ext;
}

export function validateAudioUpload(file) {
  if (!file || !file.buffer || file.buffer.length === 0) {
    throw new AppError(400, 'FILE_REQUIRED', 'Please choose an audio file to upload.');
  }

  const matched = AUDIO_SIGNATURES.find(
    (sig) => sig.mimes.includes(file.mimetype) && sig.match(file.buffer)
  );

  if (!matched) {
    throw new AppError(
      400,
      'INVALID_AUDIO_FILE',
      'Only valid MP3, WAV, OGG, or M4A audio files are allowed.'
    );
  }

  return matched.ext;
}
