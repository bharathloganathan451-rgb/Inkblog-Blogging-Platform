import prisma from '../config/prisma.js';
import ApiError from '../utils/apiError.js';
import { sanitizePlainText } from '../utils/sanitize.js';

const commentAuthorSelect = {
  id: true,
  name: true,
  username: true,
  role: true,
  profile: {
    select: {
      avatar: true,
    },
  },
};

function formatComment(comment, currentUserId = null) {
  const likesCount = comment._count?.likes ?? 0;
  const likedByMe = currentUserId
    ? Array.isArray(comment.likes) && comment.likes.some((l) => l.userId === currentUserId)
    : false;

  return {
    id: comment.id,
    content: comment.content,
    blogPostId: comment.blogPostId,
    parentId: comment.parentId,
    createdAt: comment.createdAt,
    updatedAt: comment.updatedAt,
    author: comment.author,
    likesCount,
    likedByMe,
    replies: Array.isArray(comment.replies)
      ? comment.replies.map((r) => formatComment(r, currentUserId))
      : [],
  };
}

export async function listCommentsForPost(postIdOrSlug, currentUser = null, query = {}) {
  const post = await prisma.blogPost.findFirst({
    where: { OR: [{ id: postIdOrSlug }, { slug: postIdOrSlug }] },
    select: { id: true, status: true, authorId: true },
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
  }

  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(query.limit) || 50));
  const skip = (page - 1) * limit;

  const [totalCount, topLevelTotal, topComments] = await Promise.all([
    prisma.comment.count({ where: { blogPostId: post.id } }),
    prisma.comment.count({ where: { blogPostId: post.id, parentId: null } }),
    prisma.comment.findMany({
      where: { blogPostId: post.id, parentId: null },
      orderBy: { createdAt: 'asc' },
      skip,
      take: limit,
      include: {
        author: { select: commentAuthorSelect },
        _count: { select: { likes: true } },
        likes: currentUser ? { where: { userId: currentUser.id }, select: { userId: true } } : false,
        replies: {
          orderBy: { createdAt: 'asc' },
          include: {
            author: { select: commentAuthorSelect },
            _count: { select: { likes: true } },
            likes: currentUser
              ? { where: { userId: currentUser.id }, select: { userId: true } }
              : false,
          },
        },
      },
    }),
  ]);

  return {
    comments: topComments.map((c) => formatComment(c, currentUser?.id)),
    totalCount,
    pagination: {
      page,
      limit,
      total: topLevelTotal,
      totalPages: Math.max(1, Math.ceil(topLevelTotal / limit)),
    },
  };
}

export async function createComment(postIdOrSlug, userId, { content, parentId }) {
  const post = await prisma.blogPost.findFirst({
    where: { OR: [{ id: postIdOrSlug }, { slug: postIdOrSlug }] },
    select: { id: true, status: true },
  });

  if (!post) {
    throw new ApiError(404, 'Article not found.');
  }

  if (post.status !== 'PUBLISHED') {
    throw new ApiError(400, 'Comments can only be added to published articles.');
  }

  let resolvedParentId = null;
  if (parentId) {
    const parent = await prisma.comment.findUnique({ where: { id: parentId } });
    if (!parent || parent.blogPostId !== post.id) {
      throw new ApiError(400, 'Parent comment does not belong to this article.');
    }
    // Keep reply threads clean (2 levels max)
    resolvedParentId = parent.parentId || parent.id;
  }

  const cleanContent = sanitizePlainText(content);
  if (!cleanContent) {
    throw new ApiError(400, 'Comment content cannot be empty.');
  }

  const comment = await prisma.comment.create({
    data: {
      content: cleanContent,
      authorId: userId,
      blogPostId: post.id,
      parentId: resolvedParentId,
    },
    include: {
      author: { select: commentAuthorSelect },
      _count: { select: { likes: true } },
    },
  });

  const totalCount = await prisma.comment.count({ where: { blogPostId: post.id } });

  return {
    comment: formatComment({ ...comment, replies: [] }, userId),
    totalCount,
  };
}

export async function updateComment(commentId, currentUser, content) {
  const existing = await prisma.comment.findUnique({ where: { id: commentId } });
  if (!existing) {
    throw new ApiError(404, 'Comment not found.');
  }

  if (existing.authorId !== currentUser.id && currentUser.role !== 'ADMIN') {
    throw new ApiError(403, 'You are not authorized to edit this comment.');
  }

  const cleanContent = sanitizePlainText(content);
  if (!cleanContent) {
    throw new ApiError(400, 'Comment content cannot be empty.');
  }

  const updated = await prisma.comment.update({
    where: { id: commentId },
    data: { content: cleanContent },
    include: {
      author: { select: commentAuthorSelect },
      _count: { select: { likes: true } },
      likes: { where: { userId: currentUser.id }, select: { userId: true } },
    },
  });

  return formatComment(updated, currentUser.id);
}

export async function deleteComment(commentId, currentUser) {
  const existing = await prisma.comment.findUnique({ where: { id: commentId } });
  if (!existing) {
    throw new ApiError(404, 'Comment not found.');
  }

  if (existing.authorId !== currentUser.id && currentUser.role !== 'ADMIN') {
    throw new ApiError(403, 'You are not authorized to delete this comment.');
  }

  await prisma.comment.delete({ where: { id: commentId } });
  const totalCount = await prisma.comment.count({ where: { blogPostId: existing.blogPostId } });

  return { id: commentId, blogPostId: existing.blogPostId, totalCount };
}

export async function toggleCommentLike(commentId, userId) {
  const existing = await prisma.comment.findUnique({ where: { id: commentId } });
  if (!existing) {
    throw new ApiError(404, 'Comment not found.');
  }

  const existingLike = await prisma.commentLike.findUnique({
    where: {
      userId_commentId: { userId, commentId },
    },
  });

  let liked = false;
  if (existingLike) {
    await prisma.commentLike.delete({
      where: { userId_commentId: { userId, commentId } },
    });
    liked = false;
  } else {
    await prisma.commentLike.create({
      data: { userId, commentId },
    });
    liked = true;
  }

  const likesCount = await prisma.commentLike.count({ where: { commentId } });
  return { commentId, liked, likesCount };
}
