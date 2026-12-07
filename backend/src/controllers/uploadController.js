import ApiError from '../utils/apiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { getPublicFileUrl } from '../config/upload.js';

export const uploadSingleImage = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, 'Please select an image file to upload.');
  }

  const folder = req.query.folder === 'avatars' ? 'avatars' : 'articles';
  const url = getPublicFileUrl(req, folder, req.file.filename);

  res.status(201).json({
    success: true,
    message: 'Image uploaded successfully.',
    data: {
      url,
      filename: req.file.filename,
      mimetype: req.file.mimetype,
      size: req.file.size,
    },
  });
});
