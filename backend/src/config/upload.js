import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import multer from 'multer';
import { fileURLToPath } from 'url';
import env from './env.js';
import ApiError from '../utils/apiError.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const uploadsRootPath = path.resolve(__dirname, '../../', env.uploadDir);

if (!fs.existsSync(uploadsRootPath)) {
  fs.mkdirSync(uploadsRootPath, { recursive: true });
}

const ALLOWED_MIME_TYPES = new Map([
  ['image/jpeg', ['.jpg', '.jpeg']],
  ['image/png', ['.png']],
  ['image/webp', ['.webp']],
  ['image/gif', ['.gif']],
]);

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const folder = req.query.folder === 'avatars' ? 'avatars' : 'articles';
    const targetDir = path.join(uploadsRootPath, folder);
    if (!fs.existsSync(targetDir)) {
      fs.mkdirSync(targetDir, { recursive: true });
    }
    cb(null, targetDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const safeExt = ['.jpg', '.jpeg', '.png', '.webp', '.gif'].includes(ext) ? ext : '.png';
    const uniqueId = `${Date.now()}-${crypto.randomBytes(8).toString('hex')}`;
    cb(null, `${uniqueId}${safeExt}`);
  },
});

const fileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  const allowedExts = ALLOWED_MIME_TYPES.get(file.mimetype);

  if (!allowedExts || !allowedExts.includes(ext)) {
    return cb(
      new ApiError(
        400,
        'Invalid image file. Only JPG, JPEG, PNG, WEBP, and GIF images are allowed.'
      )
    );
  }
  cb(null, true);
};

export const uploadImage = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: env.maxFileSizeMb * 1024 * 1024,
    files: 1,
  },
});

export function getPublicFileUrl(req, folder, filename) {
  return `/uploads/${folder}/${filename}`;
}
