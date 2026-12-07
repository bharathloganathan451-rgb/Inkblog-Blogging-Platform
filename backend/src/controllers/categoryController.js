import prisma from '../config/prisma.js';
import ApiError from '../utils/apiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { slugify } from '../utils/slugify.js';
import { sanitizePlainText } from '../utils/sanitize.js';

export const getCategories = asyncHandler(async (req, res) => {
  const categories = await prisma.category.findMany({
    orderBy: { name: 'asc' },
    include: {
      _count: {
        select: {
          posts: {
            where: { status: 'PUBLISHED' },
          },
        },
      },
    },
  });

  const formatted = categories.map((cat) => ({
    id: cat.id,
    name: cat.name,
    slug: cat.slug,
    description: cat.description,
    createdAt: cat.createdAt,
    postCount: cat._count.posts,
  }));

  res.status(200).json({
    success: true,
    data: { categories: formatted },
  });
});

export const createCategory = asyncHandler(async (req, res) => {
  const name = sanitizePlainText(req.body.name);
  const slug = slugify(name);
  if (!slug) {
    throw new ApiError(400, 'Category name must contain alphanumeric characters.');
  }

  const category = await prisma.category.create({
    data: {
      name,
      slug,
      description: req.body.description ? sanitizePlainText(req.body.description) : null,
    },
  });

  res.status(201).json({
    success: true,
    message: 'Category created successfully.',
    data: { category: { ...category, postCount: 0 } },
  });
});

export const updateCategory = asyncHandler(async (req, res) => {
  const existing = await prisma.category.findUnique({ where: { id: req.params.id } });
  if (!existing) {
    throw new ApiError(404, 'Category not found.');
  }

  const data = {};
  if (req.body.name !== undefined) {
    data.name = sanitizePlainText(req.body.name);
    data.slug = slugify(data.name) || existing.slug;
  }
  if (req.body.description !== undefined) {
    data.description = req.body.description ? sanitizePlainText(req.body.description) : null;
  }

  const category = await prisma.category.update({
    where: { id: req.params.id },
    data,
    include: {
      _count: {
        select: { posts: { where: { status: 'PUBLISHED' } } },
      },
    },
  });

  res.status(200).json({
    success: true,
    message: 'Category updated successfully.',
    data: { category: { ...category, postCount: category._count.posts } },
  });
});

export const deleteCategory = asyncHandler(async (req, res) => {
  const existing = await prisma.category.findUnique({
    where: { id: req.params.id },
    include: { _count: { select: { posts: true } } },
  });

  if (!existing) {
    throw new ApiError(404, 'Category not found.');
  }

  if (existing._count.posts > 0) {
    throw new ApiError(
      400,
      'Cannot delete a category that still contains articles. Reassign those articles first.'
    );
  }

  await prisma.category.delete({ where: { id: req.params.id } });

  res.status(200).json({
    success: true,
    message: 'Category deleted successfully.',
    data: { id: req.params.id },
  });
});
