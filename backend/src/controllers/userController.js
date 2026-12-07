import bcrypt from 'bcryptjs';
import prisma from '../config/prisma.js';
import ApiError from '../utils/apiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { sanitizePlainText } from '../utils/sanitize.js';
import { formatPost, postCardSelect } from '../services/postService.js';

export const getUserProfile = asyncHandler(async (req, res) => {
  const username = req.params.username.toLowerCase();

  const user = await prisma.user.findUnique({
    where: { username },
    select: {
      id: true,
      name: true,
      username: true,
      role: true,
      isActive: true,
      createdAt: true,
      profile: true,
      _count: {
        select: {
          posts: { where: { status: 'PUBLISHED' } },
          comments: true,
        },
      },
    },
  });

  if (!user || !user.isActive) {
    throw new ApiError(404, 'User profile not found.');
  }

  const posts = await prisma.blogPost.findMany({
    where: { authorId: user.id, status: 'PUBLISHED' },
    select: postCardSelect,
    orderBy: [{ publishedAt: 'desc' }, { createdAt: 'desc' }],
  });

  res.status(200).json({
    success: true,
    data: {
      user: {
        id: user.id,
        name: user.name,
        username: user.username,
        role: user.role,
        createdAt: user.createdAt,
        profile: user.profile,
        publishedCount: user._count.posts,
        commentsCount: user._count.comments,
      },
      posts: posts.map(formatPost),
    },
  });
});

export const updateMyProfile = asyncHandler(async (req, res) => {
  const { name, bio, avatar, website, location } = req.body;

  if (name !== undefined) {
    await prisma.user.update({
      where: { id: req.user.id },
      data: { name: sanitizePlainText(name) },
    });
  }

  const profileData = {};
  if (bio !== undefined) profileData.bio = bio ? sanitizePlainText(bio) : '';
  if (avatar !== undefined) profileData.avatar = avatar || '';
  if (website !== undefined) profileData.website = website || '';
  if (location !== undefined) profileData.location = location ? sanitizePlainText(location) : '';

  await prisma.userProfile.upsert({
    where: { userId: req.user.id },
    update: profileData,
    create: {
      userId: req.user.id,
      ...profileData,
    },
  });

  const updatedUser = await prisma.user.findUnique({
    where: { id: req.user.id },
    select: {
      id: true,
      name: true,
      username: true,
      email: true,
      role: true,
      isActive: true,
      createdAt: true,
      profile: true,
    },
  });

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully.',
    data: { user: updatedUser },
  });
});

export const changeMyPassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  const user = await prisma.user.findUnique({
    where: { id: req.user.id },
    select: { id: true, password: true },
  });

  const valid = await bcrypt.compare(currentPassword, user.password);
  if (!valid) {
    throw new ApiError(400, 'Current password is incorrect.');
  }

  const hashedPassword = await bcrypt.hash(newPassword, 10);
  await prisma.user.update({
    where: { id: req.user.id },
    data: { password: hashedPassword },
  });

  res.status(200).json({
    success: true,
    message: 'Password updated successfully.',
  });
});

export const getMyPosts = asyncHandler(async (req, res) => {
  const where = { authorId: req.user.id };
  if (req.query.status && ['DRAFT', 'PUBLISHED', 'ARCHIVED'].includes(req.query.status)) {
    where.status = req.query.status;
  }

  const posts = await prisma.blogPost.findMany({
    where,
    select: postCardSelect,
    orderBy: { updatedAt: 'desc' },
  });

  res.status(200).json({
    success: true,
    data: { posts: posts.map(formatPost) },
  });
});
