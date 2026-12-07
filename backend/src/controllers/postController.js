import asyncHandler from '../utils/asyncHandler.js';
import {
  changePostStatus,
  createPost,
  deletePost,
  getPostBySlugOrId,
  listPublishedPosts,
  updatePost,
} from '../services/postService.js';

export const getPosts = asyncHandler(async (req, res) => {
  const result = await listPublishedPosts(req.query);
  res.status(200).json({
    success: true,
    data: result,
  });
});

export const getPost = asyncHandler(async (req, res) => {
  const result = await getPostBySlugOrId(req.params.slug, req.user);
  res.status(200).json({
    success: true,
    data: result,
  });
});

export const createNewPost = asyncHandler(async (req, res) => {
  const post = await createPost(req.user.id, req.body);
  res.status(201).json({
    success: true,
    message:
      post.status === 'PUBLISHED'
        ? 'Article published successfully.'
        : 'Article saved as draft.',
    data: { post },
  });
});

export const updateExistingPost = asyncHandler(async (req, res) => {
  const post = await updatePost(req.params.id, req.user, req.body);
  res.status(200).json({
    success: true,
    message: 'Article updated successfully.',
    data: { post },
  });
});

export const removePost = asyncHandler(async (req, res) => {
  const deleted = await deletePost(req.params.id, req.user);
  res.status(200).json({
    success: true,
    message: 'Article deleted successfully.',
    data: deleted,
  });
});

export const publishPost = asyncHandler(async (req, res) => {
  const post = await changePostStatus(req.params.id, req.user, 'PUBLISHED');
  res.status(200).json({
    success: true,
    message: 'Article published successfully.',
    data: { post },
  });
});

export const archivePost = asyncHandler(async (req, res) => {
  const post = await changePostStatus(req.params.id, req.user, 'ARCHIVED');
  res.status(200).json({
    success: true,
    message: 'Article archived successfully.',
    data: { post },
  });
});
