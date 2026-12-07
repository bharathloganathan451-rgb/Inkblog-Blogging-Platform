import asyncHandler from '../utils/asyncHandler.js';
import {
  createComment,
  deleteComment,
  listCommentsForPost,
  toggleCommentLike,
  updateComment,
} from '../services/commentService.js';

export const getPostComments = asyncHandler(async (req, res) => {
  const result = await listCommentsForPost(req.params.id, req.user, req.query);
  res.status(200).json({
    success: true,
    data: result,
  });
});

export const addComment = asyncHandler(async (req, res) => {
  const result = await createComment(req.params.id, req.user.id, req.body);
  res.status(201).json({
    success: true,
    message: 'Comment added successfully.',
    data: result,
  });
});

export const editComment = asyncHandler(async (req, res) => {
  const comment = await updateComment(req.params.id, req.user, req.body.content);
  res.status(200).json({
    success: true,
    message: 'Comment updated successfully.',
    data: { comment },
  });
});

export const removeComment = asyncHandler(async (req, res) => {
  const result = await deleteComment(req.params.id, req.user);
  res.status(200).json({
    success: true,
    message: 'Comment deleted successfully.',
    data: result,
  });
});

export const likeComment = asyncHandler(async (req, res) => {
  const result = await toggleCommentLike(req.params.id, req.user.id);
  res.status(200).json({
    success: true,
    data: result,
  });
});
