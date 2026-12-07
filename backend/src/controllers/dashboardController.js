import prisma from '../config/prisma.js';
import asyncHandler from '../utils/asyncHandler.js';
import { formatPost, postCardSelect } from '../services/postService.js';

export const getDashboardStats = asyncHandler(async (req, res) => {
  const userId = req.user.id;

  const [publishedCount, draftCount, archivedCount, commentsReceived, viewsAgg, recentComments] =
    await Promise.all([
      prisma.blogPost.count({ where: { authorId: userId, status: 'PUBLISHED' } }),
      prisma.blogPost.count({ where: { authorId: userId, status: 'DRAFT' } }),
      prisma.blogPost.count({ where: { authorId: userId, status: 'ARCHIVED' } }),
      prisma.comment.count({ where: { blogPost: { authorId: userId } } }),
      prisma.blogPost.aggregate({
        where: { authorId: userId },
        _sum: { viewsCount: true },
      }),
      prisma.comment.findMany({
        where: { blogPost: { authorId: userId } },
        orderBy: { createdAt: 'desc' },
        take: 5,
        include: {
          author: {
            select: {
              id: true,
              name: true,
              username: true,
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
      stats: {
        publishedCount,
        draftCount,
        archivedCount,
        totalArticles: publishedCount + draftCount + archivedCount,
        commentsReceived,
        totalViews: viewsAgg._sum.viewsCount || 0,
      },
      recentActivity: recentComments,
    },
  });
});

export const getMyArticles = asyncHandler(async (req, res) => {
  const where = { authorId: req.user.id };
  if (req.query.status && ['DRAFT', 'PUBLISHED', 'ARCHIVED'].includes(req.query.status)) {
    where.status = req.query.status;
  }
  if (req.query.search) {
    const q = req.query.search.trim();
    where.OR = [
      { title: { contains: q, mode: 'insensitive' } },
      { subtitle: { contains: q, mode: 'insensitive' } },
    ];
  }

  const articles = await prisma.blogPost.findMany({
    where,
    select: postCardSelect,
    orderBy: { updatedAt: 'desc' },
  });

  res.status(200).json({
    success: true,
    data: { articles: articles.map(formatPost) },
  });
});

export const getMyComments = asyncHandler(async (req, res) => {
  const userId = req.user.id;

  const [receivedComments, authoredComments] = await Promise.all([
    prisma.comment.findMany({
      where: { blogPost: { authorId: userId } },
      orderBy: { createdAt: 'desc' },
      take: 50,
      include: {
        author: {
          select: {
            id: true,
            name: true,
            username: true,
            profile: { select: { avatar: true } },
          },
        },
        blogPost: { select: { id: true, title: true, slug: true } },
      },
    }),
    prisma.comment.findMany({
      where: { authorId: userId },
      orderBy: { createdAt: 'desc' },
      take: 50,
      include: {
        blogPost: { select: { id: true, title: true, slug: true } },
      },
    }),
  ]);

  res.status(200).json({
    success: true,
    data: { receivedComments, authoredComments },
  });
});
