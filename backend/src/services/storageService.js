import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { env } from '../config/env.js';

/**
 * Storage Service Abstraction
 * ---------------------------
 * Stores uploaded images and audio locally on disk during development.
 * All callers receive and store a normalized relative path like `photos/<uuid>.jpg`.
 *
 * To migrate to cloud storage (AWS S3, Cloudflare R2, Cloudinary, GCS) later:
 * implement `saveFile` and `deleteFile` with the same signature and return
 * the cloud URL/key in `relativePath` (or map via `toPublicUrl`).
 */
class LocalStorageService {
  constructor(baseDir) {
    this.baseDir = path.resolve(baseDir);
  }

  async ensureDirs() {
    await fs.mkdir(path.join(this.baseDir, 'photos'), { recursive: true });
    await fs.mkdir(path.join(this.baseDir, 'profile'), { recursive: true });
    await fs.mkdir(path.join(this.baseDir, 'surprise'), { recursive: true });
    await fs.mkdir(path.join(this.baseDir, 'music'), { recursive: true });
    await fs.mkdir(path.join(this.baseDir, 'stickers'), { recursive: true });
  }

  resolveSafePath(relativePath) {
    const clean = String(relativePath || '').replace(/^\/+/, '');
    const resolved = path.resolve(this.baseDir, clean);
    if (!resolved.startsWith(this.baseDir + path.sep)) {
      throw new Error('Invalid storage path');
    }
    return resolved;
  }

  async saveFile({ buffer, folder, extension }) {
    await this.ensureDirs();
    const safeFolder = path.basename(folder);
    const safeExt = extension.startsWith('.') ? extension : `.${extension}`;
    const fileName = `${crypto.randomUUID()}${safeExt}`;
    const relativePath = `${safeFolder}/${fileName}`;
    const targetPath = this.resolveSafePath(relativePath);
    await fs.writeFile(targetPath, buffer);
    return relativePath;
  }

  async deleteFile(relativePath) {
    if (!relativePath) return;
    try {
      const targetPath = this.resolveSafePath(relativePath);
      await fs.unlink(targetPath);
    } catch (err) {
      if (err.code !== 'ENOENT') {
        console.warn('[storage] Failed to delete file:', relativePath, err.message);
      }
    }
  }

  toPublicUrl(relativePath) {
    if (!relativePath) return null;
    if (/^https?:\/\//i.test(relativePath)) return relativePath;
    return `/uploads/${relativePath.replace(/^\/+/, '')}`;
  }
}

export const storageService = new LocalStorageService(env.uploadsDir);
