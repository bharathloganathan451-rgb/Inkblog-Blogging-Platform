import prisma from '../config/prisma.js';
import ApiError from '../utils/apiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { slugify } from '../utils/slugify.js';
import { sanitizePlainText } from '../utils/sanitize.js';

export const getTags = asyncHandler(async (req, res) => {
  const tags = await prisma.tag.findMany({
    orderBy: { name: 'asc' },
    include: {
      _count: {
        select: { posts: true },
      },
    },
  });

  res.status(200).json({
    success: true,
    data: {
      tags: tags.map((t) => ({
        id: t.id,
        name: t.name,
        slug: t.slug,
        postCount: t._count.posts,
      })),
    },
  });
});

export const createTag = asyncHandler(async (req, res) => {
  const name = sanitizePlainText(req.body.name);
  const slug = slugify(name);
  if (!slug) {
    throw new ApiError(400, 'Tag name must contain alphanumeric characters.');
  }

  const tag = await prisma.tag.upsert({
    where: { slug },
    update: {},
    create: { name, slug },
  });

  res.status(201).json({
    success: true,
    message: 'Tag ready.',
    data: { tag },
  });
});
