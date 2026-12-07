import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Heart,
  MessageCircle,
  Pencil,
  Reply,
  Send,
  Trash2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../hooks/useAuth';
import { blogService } from '../../services/blogService';
import { extractApiError, formatRelativeTime } from '../../utils/formatters';
import Avatar from '../common/Avatar';
import LoadingSpinner from '../common/LoadingSpinner';

function CommentItem({
  comment,
  currentUser,
  isAdmin,
  onReply,
  onEdit,
  onDelete,
  onToggleLike,
  isReply = false,
}) {
  const [editing, setEditing] = useState(false);
  const [editText, setEditText] = useState(comment.content);
  const [replyOpen, setReplyOpen] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const canModify = currentUser && (currentUser.id === comment.author?.id || isAdmin);

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editText.trim()) return;
    setSubmitting(true);
    try {
      await onEdit(comment.id, editText.trim());
      setEditing(false);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSendReply = async (e) => {
    e.preventDefault();
    if (!replyText.trim()) return;
    setSubmitting(true);
    try {
      await onReply(comment.id, replyText.trim());
      setReplyText('');
      setReplyOpen(false);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={`${isReply ? 'mt-4 border-l-2 border-stone-200 pl-4 sm:pl-6' : 'py-5 border-b border-stone-200 last:border-b-0'}`}>
      <div className="flex items-start gap-3">
        <Link to={`/profile/${comment.author?.username}`}>
          <Avatar src={comment.author?.profile?.avatar} name={comment.author?.name} size="sm" />
        </Link>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Link
                to={`/profile/${comment.author?.username}`}
                className="text-sm font-semibold text-slate-900 hover:text-indigo-700"
              >
                {comment.author?.name}
              </Link>
              <span className="text-xs text-slate-400">@{comment.author?.username}</span>
              <span className="text-xs text-slate-400">•</span>
              <span className="text-xs text-slate-500">
                {formatRelativeTime(comment.createdAt)}
              </span>
              {comment.updatedAt !== comment.createdAt && (
                <span className="text-[11px] italic text-slate-400">(edited)</span>
              )}
            </div>

            {canModify && !editing && (
              <div className="flex items-center gap-1">
                {currentUser?.id === comment.author?.id && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditText(comment.content);
                      setEditing(true);
                    }}
                    className="rounded-lg p-1.5 text-slate-400 transition hover:bg-stone-100 hover:text-slate-700"
                    title="Edit comment"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onDelete(comment.id)}
                  className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                  title="Delete comment"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>

          {editing ? (
            <form onSubmit={handleSaveEdit} className="mt-2.5 space-y-2">
              <textarea
                rows={3}
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
                className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
              <div className="flex items-center gap-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                >
                  Save Changes
                </button>
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  className="rounded-lg border border-stone-300 px-3.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-stone-50"
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <p className="mt-1.5 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
              {comment.content}
            </p>
          )}

          <div className="mt-2.5 flex items-center gap-4">
            <button
              type="button"
              onClick={() => onToggleLike(comment.id)}
              className={`inline-flex items-center gap-1.5 text-xs font-medium transition ${
                comment.likedByMe
                  ? 'text-rose-600'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <Heart className={`h-3.5 w-3.5 ${comment.likedByMe ? 'fill-rose-600' : ''}`} />
              <span>{comment.likesCount ?? 0}</span>
            </button>

            {!isReply && currentUser && (
              <button
                type="button"
                onClick={() => setReplyOpen((v) => !v)}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 transition hover:text-indigo-700"
              >
                <Reply className="h-3.5 w-3.5" />
                Reply
              </button>
            )}
          </div>

          {replyOpen && (
            <form onSubmit={handleSendReply} className="mt-3 space-y-2">
              <textarea
                rows={2}
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder={`Reply to ${comment.author?.name}...`}
                className="w-full rounded-xl border border-stone-300 bg-stone-50 px-3.5 py-2 text-sm text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
              <div className="flex items-center gap-2">
                <button
                  type="submit"
                  disabled={submitting || !replyText.trim()}
                  className="rounded-lg bg-indigo-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-800 disabled:opacity-50"
                >
                  Post Reply
                </button>
                <button
                  type="button"
                  onClick={() => setReplyOpen(false)}
                  className="rounded-lg px-3 py-1.5 text-xs font-medium text-slate-500 hover:bg-stone-100"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {Array.isArray(comment.replies) && comment.replies.length > 0 && (
            <div className="mt-2">
              {comment.replies.map((reply) => (
                <CommentItem
                  key={reply.id}
                  comment={reply}
                  currentUser={currentUser}
                  isAdmin={isAdmin}
                  onReply={onReply}
                  onEdit={onEdit}
                  onDelete={onDelete}
                  onToggleLike={onToggleLike}
                  isReply
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function CommentSection({ postId, onCountChange }) {
  const { user, isAuthenticated, isAdmin } = useAuth();
  const [comments, setComments] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [newComment, setNewComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadComments = async () => {
    try {
      const data = await blogService.getComments(postId);
      setComments(data.comments || []);
      setTotalCount(data.totalCount || 0);
      onCountChange?.(data.totalCount || 0);
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to load comments.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (postId) {
      setLoading(true);
      loadComments();
    }
  }, [postId]);

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    setSubmitting(true);
    try {
      await blogService.addComment(postId, { content: newComment.trim() });
      setNewComment('');
      toast.success('Comment published.');
      await loadComments();
    } catch (err) {
      toast.error(extractApiError(err, 'Could not post comment.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleReply = async (parentId, content) => {
    try {
      await blogService.addComment(postId, { content, parentId });
      toast.success('Reply posted.');
      await loadComments();
    } catch (err) {
      toast.error(extractApiError(err, 'Could not post reply.'));
    }
  };

  const handleEdit = async (commentId, content) => {
    try {
      await blogService.updateComment(commentId, content);
      toast.success('Comment updated.');
      await loadComments();
    } catch (err) {
      toast.error(extractApiError(err, 'Could not update comment.'));
    }
  };

  const handleDelete = async (commentId) => {
    if (!window.confirm('Delete this comment? This action cannot be undone.')) return;
    try {
      await blogService.deleteComment(commentId);
      toast.success('Comment deleted.');
      await loadComments();
    } catch (err) {
      toast.error(extractApiError(err, 'Could not delete comment.'));
    }
  };

  const handleToggleLike = async (commentId) => {
    if (!isAuthenticated) {
      toast.error('Please log in to like comments.');
      return;
    }
    try {
      await blogService.toggleCommentLike(commentId);
      await loadComments();
    } catch (err) {
      toast.error(extractApiError(err, 'Could not update like.'));
    }
  };

  return (
    <section id="comments" className="mt-14 rounded-2xl border border-stone-200 bg-white p-6 sm:p-8">
      <div className="flex items-center justify-between border-b border-stone-200 pb-4">
        <div className="flex items-center gap-2.5">
          <MessageCircle className="h-5 w-5 text-indigo-700" />
          <h2 className="font-serif text-2xl font-bold text-slate-900">
            Responses ({totalCount})
          </h2>
        </div>
      </div>

      {isAuthenticated ? (
        <form onSubmit={handleAddComment} className="mt-6">
          <div className="flex items-start gap-3">
            <Avatar src={user?.profile?.avatar} name={user?.name} size="sm" />
            <div className="flex-1">
              <textarea
                rows={3}
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Share your thoughts respectfully..."
                className="w-full rounded-xl border border-stone-300 bg-stone-50 px-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 transition focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
              <div className="mt-3 flex justify-end">
                <button
                  type="submit"
                  disabled={submitting || !newComment.trim()}
                  className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-5 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Send className="h-3.5 w-3.5" />
                  {submitting ? 'Posting...' : 'Post Comment'}
                </button>
              </div>
            </div>
          </div>
        </form>
      ) : (
        <div className="mt-6 rounded-xl border border-stone-200 bg-stone-50 p-5 text-center">
          <p className="text-sm text-slate-600">
            Join the conversation. Sign in to share your response on this article.
          </p>
          <div className="mt-3 flex items-center justify-center gap-3">
            <Link
              to="/login"
              className="rounded-full bg-slate-900 px-5 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              Log In
            </Link>
            <Link
              to="/register"
              className="rounded-full border border-stone-300 bg-white px-5 py-2 text-xs font-semibold text-slate-700 hover:bg-stone-100"
            >
              Create Account
            </Link>
          </div>
        </div>
      )}

      <div className="mt-6">
        {loading ? (
          <LoadingSpinner label="Loading discussion..." />
        ) : comments.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">
            No responses yet. Be the first to start the discussion.
          </p>
        ) : (
          <div>
            {comments.map((comment) => (
              <CommentItem
                key={comment.id}
                comment={comment}
                currentUser={user}
                isAdmin={isAdmin}
                onReply={handleReply}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onToggleLike={handleToggleLike}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
