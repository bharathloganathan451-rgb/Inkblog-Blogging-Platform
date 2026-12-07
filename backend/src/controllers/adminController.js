import prisma from '../config/prisma.js';
import ApiError from '../utils/apiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { formatPost, postCardSelect } from '../services/postService.js';

export const getAdminDashboard = asyncHandler(async (req, res) => {
  const [
    totalUsers,
    activeUsers,
    totalArticles,
    publishedArticles,
    draftArticles,
    archivedArticles,
    totalComments,
    totalCategories,
    recentUsers,
    categoriesWithCounts,
    topPosts,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { isActive: true } }),
    prisma.blogPost.count(),
    prisma.blogPost.count({ where: { status: 'PUBLISHED' } }),
    prisma.blogPost.count({ where: { status: 'DRAFT' } }),
    prisma.blogPost.count({ where: { status: 'ARCHIVED' } }),
    prisma.comment.count(),
    prisma.category.count(),
    prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      take: 6,
      select: {
        id: true,
        name: true,
        username: true,
        email: true,
        role: true,
        isActive: true,
        createdAt: true,
        profile: { select: { avatar: true } },
        _count: { select: { posts: true, comments: true } },
      },
    }),
    prisma.category.findMany({
      orderBy: { name: 'asc' },
      include: {
        _count: { select: { posts: true } },
      },
    }),
    prisma.blogPost.findMany({
      where: { status: 'PUBLISHED' },
      orderBy: { viewsCount: 'desc' },
      take: 6,
      select: {
        id: true,
        title: true,
        viewsCount: true,
        _count: { select: { comments: true } },
      },
    }),
  ]);

  const categoryDistribution = categoriesWithCounts.map((c) => ({
    name: c.name,
    articles: c._count.posts,
  }));

  const statusBreakdown = [
    { name: 'Published', count: publishedArticles },
    { name: 'Draft', count: draftArticles },
    { name: 'Archived', count: archivedArticles },
  ];

  const engagementChart = topPosts.map((p) => ({
    name: p.title.length > 22 ? `${p.title.slice(0, 22)}...` : p.title,
    views: p.viewsCount,
    comments: p._count.comments,
  }));

  res.status(200).json({
    success: true,
    data: {
      overview: {
        totalUsers,
        activeUsers,
        totalArticles,
        publishedArticles,
        draftArticles,
        archivedArticles,
        totalComments,
        totalCategories,
      },
      recentUsers,
      charts: {
        categoryDistribution,
        statusBreakdown,
        engagementChart,
      },
    },
  });
});

export const getAdminUsers = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 15));
  const skip = (page - 1) * limit;

  const where = {};
  if (req.query.search) {
    const q = req.query.search.trim();
    where.OR = [
      { name: { contains: q, mode: 'insensitive' } },
      { username: { contains: q, mode: 'insensitive' } },
      { email: { contains: q, mode: 'insensitive' } },
    ];
  }
  if (req.query.role && ['USER', 'ADMIN'].includes(req.query.role)) {
    where.role = req.query.role;
  }
  if (req.query.isActive === 'true') where.isActive = true;
  if (req.query.isActive === 'false') where.isActive = false;

  const [total, users] = await Promise.all([
    prisma.user.count({ where }),
    prisma.user.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
      select: {
        id: true,
        name: true,
        username: true,
        email: true,
        role: true,
        isActive: true,
        createdAt: true,
        profile: { select: { avatar: true, location: true } },
        _count: { select: { posts: true, comments: true } },
      },
    }),
  ]);

  res.status(200).json({
    success: true,
    data: {
      users,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    },
  });
});

export const updateAdminUser = asyncHandler(async (req, res) => {
  const targetId = req.params.id;
  const existing = await prisma.user.findUnique({ where: { id: targetId } });
  if (!existing) {
    throw new ApiError(404, 'User not found.');
  }

  if (targetId === req.user.id) {
    if (req.body.isActive === false) {
      throw new ApiError(400, 'You cannot deactivate your own administrator account.');
    }
    if (req.body.role && req.body.role !== 'ADMIN') {
      throw new ApiError(400, 'You cannot remove your own administrator role.');
    }
  }

  const updated = await prisma.user.update({
    where: { id: targetId },
    data: {
      ...(req.body.role !== undefined ? { role: req.body.role } : {}),
      ...(req.body.isActive !== undefined ? { isActive: req.body.isActive } : {}),
    },
    select: {
      id: true,
      name: true,
      username: true,
      email: true,
      role: true,
      isActive: true,
      createdAt: true,
      profile: { select: { avatar: true } },
      _count: { select: { posts: true, comments: true } },
    },
  });

  res.status(200).json({
    success: true,
    message: 'User updated successfully.',
    data: { user: updated },
  });
});

export const getAdminPosts = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 15));
  const skip = (page - 1) * limit;

  const where = {};
  if (req.query.status && ['DRAFT', 'PUBLISHED', 'ARCHIVED'].includes(req.query.status)) {
    where.status = req.query.status;
  }
  if (req.query.category) {
    where.category = { OR: [{ id: req.query.category }, { slug: req.query.category }] };
  }
  if (req.query.search) {
    const q = req.query.search.trim();
    where.OR = [
      { title: { contains: q, mode: 'insensitive' } },
      { author: { name: { contains: q, mode: 'insensitive' } } },
    ];
  }

  const [total, posts] = await Promise.all([
    prisma.blogPost.count({ where }),
    prisma.blogPost.findMany({
      where,
      select: postCardSelect,
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
  ]);

  res.status(200).json({
    success: true,
    data: {
      posts: posts.map(formatPost),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    },
  });
});

export const getAdminComments = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));
  const skip = (page - 1) * limit;

  const where = {};
  if (req.query.search) {
    const q = req.query.search.trim();
    where.OR = [
      { content: { contains: q, mode: 'insensitive' } },
      { author: { name: { contains: q, mode: 'insensitive' } } },
      { blogPost: { title: { contains: q, mode: 'insensitive' } } },
    ];
  }

  const [total, comments] = await Promise.all([
    prisma.comment.count({ where }),
    prisma.comment.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
      include: {
        author: {
          select: {
            id: true,
            name: true,
            username: true,
            email: true,
            profile: { select: { avatar: true } },
          },
        },
        blogPost: {
          select: { id: true, title: true, slug: true },
        },
      },
    }),
  ]);

  res.status(200).json({
    success: true,
    data: {
      comments,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    },
  });
});
