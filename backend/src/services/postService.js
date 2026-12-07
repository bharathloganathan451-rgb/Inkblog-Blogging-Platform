import prisma from '../config/prisma.js';
import ApiError from '../utils/apiError.js';
import { uniqueSlug, slugify } from '../utils/slugify.js';
import { buildExcerpt, calculateReadingTime } from '../utils/readingTime.js';
import { sanitizeArticleHtml, sanitizePlainText } from '../utils/sanitize.js';

export const postCardSelect = {
  id: true,
  title: true,
  slug: true,
  subtitle: true,
  excerpt: true,
  coverImage: true,
  status: true,
  isFeatured: true,
  viewsCount: true,
  readingTime: true,
  publishedAt: true,
  createdAt: true,
  updatedAt: true,
  author: {
    select: {
      id: true,
      name: true,
      username: true,
      profile: {
        select: {
          avatar: true,
          bio: true,
        },
      },
    },
  },
  category: {
    select: {
      id: true,
      name: true,
      slug: true,
    },
  },
  tags: {
    select: {
      tag: {
        select: {
          id: true,
          name: true,
          slug: true,
        },
      },
    },
  },
  _count: {
    select: {
      comments: true,
    },
  },
};

export function formatPost(post) {
  if (!post) return null;
  return {
    ...post,
    tags: Array.isArray(post.tags) ? post.tags.map((item) => item.tag) : [],
    commentCount: post._count?.comments ?? 0,
  };
}

function getDateFilter(dateRange, from, to) {
  const now = new Date();
  if (dateRange === 'today') {
    const start = new Date(now);
    start.setHours(0, 0, 0, 0);
    return { gte: start };
  }
  if (dateRange === 'week') {
    return { gte: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000) };
  }
  if (dateRange === 'month') {
    return { gte: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000) };
  }
  if (dateRange === 'year') {
    return { gte: new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000) };
  }
  if (from || to) {
    const range = {};
    if (from) range.gte = new Date(from);
    if (to) range.lte = new Date(to);
    return range;
  }
  return undefined;
}

export async function listPublishedPosts(query) {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(query.limit) || 9));
  const skip = (page - 1) * limit;

  const where = {
    status: 'PUBLISHED',
  };

  if (query.search) {
    const q = query.search.trim();
    where.OR = [
      { title: { contains: q, mode: 'insensitive' } },
      { subtitle: { contains: q, mode: 'insensitive' } },
      { content: { contains: q, mode: 'insensitive' } },
      { excerpt: { contains: q, mode: 'insensitive' } },
    ];
  }

  if (query.category) {
    where.category = {
      OR: [{ slug: query.category }, { id: query.category }],
    };
  }

  if (query.tag) {
    where.tags = {
      some: {
        tag: {
          OR: [{ slug: query.tag }, { name: { equals: query.tag, mode: 'insensitive' } }],
        },
      },
    };
  }

  if (query.author) {
    where.author = { username: query.author };
  }

  if (query.featured === 'true') {
    where.isFeatured = true;
  }

  const publishedAtFilter = getDateFilter(query.dateRange, query.from, query.to);
  if (publishedAtFilter) {
    where.publishedAt = publishedAtFilter;
  }

  let orderBy = [{ publishedAt: 'desc' }, { createdAt: 'desc' }];
  if (query.sort === 'oldest') {
    orderBy = [{ publishedAt: 'asc' }, { createdAt: 'asc' }];
  } else if (query.sort === 'popular') {
    orderBy = [{ viewsCount: 'desc' }, { comments: { _count: 'desc' } }, { publishedAt: 'desc' }];
  }

  const [total, posts] = await Promise.all([
    prisma.blogPost.count({ where }),
    prisma.blogPost.findMany({
      where,
      select: postCardSelect,
      orderBy,
      skip,
      take: limit,
    }),
  ]);

  return {
    posts: posts.map(formatPost),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

export async function getPostBySlugOrId(identifier, currentUser = null) {
  const post = await prisma.blogPost.findFirst({
    where: {
      OR: [{ slug: identifier }, { id: identifier }],
    },
    select: {
      ...postCardSelect,
      content: true,
      authorId: true,
      categoryId: true,
    },
  });

  if (!post) {
    throw new ApiError(404, 'Article not found.');
  }

  if (post.status !== 'PUBLISHED') {
    const canView =
      currentUser && (currentUser.id === post.authorId || currentUser.role === 'ADMIN');
    if (!canView) {
      throw new ApiError(404, 'Article not found.');
    }
  } else {
    // Increment views asynchronously without blocking response
    await prisma.blogPost.update({
      where: { id: post.id },
      data: { viewsCount: { increment: 1 } },
    });
    post.viewsCount += 1;
  }

  const relatedRaw = await prisma.blogPost.findMany({
    where: {
      status: 'PUBLISHED',
      categoryId: post.categoryId,
      id: { not: post.id },
    },
    select: postCardSelect,
    orderBy: { publishedAt: 'desc' },
    take: 3,
  });

  return {
    post: formatPost(post),
    relatedPosts: relatedRaw.map(formatPost),
  };
}

async function resolveTagConnects(tagNames = []) {
  const cleaned = [...new Set(tagNames.map((t) => sanitizePlainText(t)).filter(Boolean))].slice(0, 10);
  const tagRecords = [];

  for (const name of cleaned) {
    const slug = slugify(name);
    if (!slug) continue;
    const tag = await prisma.tag.upsert({
      where: { slug },
      update: {},
      create: { name, slug },
    });
    tagRecords.push(tag);
  }
  return tagRecords;
}

export async function createPost(authorId, payload) {
  const category = await prisma.category.findUnique({ where: { id: payload.categoryId } });
  if (!category) {
    throw new ApiError(400, 'Selected category does not exist.');
  }

  const cleanContent = sanitizeArticleHtml(payload.content);
  const cleanTitle = sanitizePlainText(payload.title);
  const cleanSubtitle = payload.subtitle ? sanitizePlainText(payload.subtitle) : null;
  const cleanExcerpt = payload.excerpt
    ? sanitizePlainText(payload.excerpt)
    : buildExcerpt(cleanContent);

  const tagRecords = await resolveTagConnects(payload.tags || []);
  const status = payload.status || 'DRAFT';

  const post = await prisma.blogPost.create({
    data: {
      title: cleanTitle,
      slug: uniqueSlug(cleanTitle),
      subtitle: cleanSubtitle,
      excerpt: cleanExcerpt,
      content: cleanContent,
      coverImage: payload.coverImage || null,
      status,
      authorId,
      categoryId: category.id,
      readingTime: calculateReadingTime(cleanContent),
      publishedAt: status === 'PUBLISHED' ? new Date() : null,
      tags: {
        create: tagRecords.map((tag) => ({
          tag: { connect: { id: tag.id } },
        })),
      },
    },
    select: {
      ...postCardSelect,
      content: true,
    },
  });

  return formatPost(post);
}

export async function updatePost(postId, currentUser, payload) {
  const existing = await prisma.blogPost.findUnique({ where: { id: postId } });
  if (!existing) {
    throw new ApiError(404, 'Article not found.');
  }

  if (existing.authorId !== currentUser.id && currentUser.role !== 'ADMIN') {
    throw new ApiError(403, 'You are not authorized to edit this article.');
  }

  if (payload.categoryId) {
    const category = await prisma.category.findUnique({ where: { id: payload.categoryId } });
    if (!category) {
      throw new ApiError(400, 'Selected category does not exist.');
    }
  }

  const data = {};
  if (payload.title !== undefined) data.title = sanitizePlainText(payload.title);
  if (payload.subtitle !== undefined) {
    data.subtitle = payload.subtitle ? sanitizePlainText(payload.subtitle) : null;
  }
  if (payload.content !== undefined) {
    data.content = sanitizeArticleHtml(payload.content);
    data.readingTime = calculateReadingTime(data.content);
    if (payload.excerpt === undefined) {
      data.excerpt = buildExcerpt(data.content);
    }
  }
  if (payload.excerpt !== undefined) {
    data.excerpt = payload.excerpt ? sanitizePlainText(payload.excerpt) : buildExcerpt(data.content || existing.content);
  }
  if (payload.coverImage !== undefined) data.coverImage = payload.coverImage || null;
  if (payload.categoryId !== undefined) data.categoryId = payload.categoryId;
  if (payload.isFeatured !== undefined && currentUser.role === 'ADMIN') {
    data.isFeatured = payload.isFeatured;
  }

  if (payload.status !== undefined) {
    data.status = payload.status;
    if (payload.status === 'PUBLISHED' && !existing.publishedAt) {
      data.publishedAt = new Date();
    }
  }

  if (Array.isArray(payload.tags)) {
    const tagRecords = await resolveTagConnects(payload.tags);
    await prisma.blogPostTag.deleteMany({ where: { blogPostId: postId } });
    data.tags = {
      create: tagRecords.map((tag) => ({
        tag: { connect: { id: tag.id } },
      })),
    };
  }

  const updated = await prisma.blogPost.update({
    where: { id: postId },
    data,
    select: {
      ...postCardSelect,
      content: true,
    },
  });

  return formatPost(updated);
}

export async function deletePost(postId, currentUser) {
  const existing = await prisma.blogPost.findUnique({ where: { id: postId } });
  if (!existing) {
    throw new ApiError(404, 'Article not found.');
  }

  if (existing.authorId !== currentUser.id && currentUser.role !== 'ADMIN') {
    throw new ApiError(403, 'You are not authorized to delete this article.');
  }

  await prisma.blogPost.delete({ where: { id: postId } });
  return { id: postId };
}

export async function changePostStatus(postId, currentUser, status) {
  const existing = await prisma.blogPost.findUnique({ where: { id: postId } });
  if (!existing) {
    throw new ApiError(404, 'Article not found.');
  }

  if (existing.authorId !== currentUser.id && currentUser.role !== 'ADMIN') {
    throw new ApiError(403, 'You are not authorized to change this article status.');
  }

  const updated = await prisma.blogPost.update({
    where: { id: postId },
    data: {
      status,
      publishedAt: status === 'PUBLISHED' ? existing.publishedAt || new Date() : existing.publishedAt,
    },
    select: postCardSelect,
  });

  return formatPost(updated);
}
