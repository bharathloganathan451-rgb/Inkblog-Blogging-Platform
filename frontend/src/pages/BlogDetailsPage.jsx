import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import DOMPurify from 'dompurify';
import {
  Calendar,
  Check,
  Clock,
  Copy,
  Edit3,
  Eye,
  Linkedin,
  MessageCircle,
  Share2,
  Twitter,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { blogService } from '../services/blogService';
import { useAuth } from '../hooks/useAuth';
import { extractApiError, formatDate, resolveMediaUrl } from '../utils/formatters';
import Avatar from '../components/common/Avatar';
import LoadingSpinner from '../components/common/LoadingSpinner';
import CommentSection from '../components/comments/CommentSection';
import ArticleCard from '../components/blog/ArticleCard';

export default function BlogDetailsPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();

  const [post, setPost] = useState(null);
  const [relatedPosts, setRelatedPosts] = useState([]);
  const [commentCount, setCommentCount] = useState(0);
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    blogService
      .getPost(slug)
      .then((data) => {
        if (!active) return;
        setPost(data.post);
        setRelatedPosts(data.relatedPosts || []);
        setCommentCount(data.post?.commentCount ?? 0);
      })
      .catch((err) => {
        if (!active) return;
        toast.error(extractApiError(err, 'Article not found.'));
        navigate('/explore', { replace: true });
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug, navigate]);

  if (loading) {
    return <LoadingSpinner fullScreen label="Loading article..." />;
  }

  if (!post) return null;

  const coverUrl = resolveMediaUrl(post.coverImage);
  const canEdit = user && (user.id === post.author?.id || isAdmin);
  const shareUrl = window.location.href;
  const cleanHtml = DOMPurify.sanitize(post.content || '');

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      toast.success('Article link copied to clipboard.');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Could not copy link.');
    }
  };

  return (
    <article className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header Metadata */}
      <header>
        <div className="flex flex-wrap items-center gap-3">
          {post.category && (
            <Link
              to={`/explore?category=${post.category.slug}`}
              className="rounded-full bg-indigo-50 px-3.5 py-1 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
            >
              {post.category.name}
            </Link>
          )}
          {post.status !== 'PUBLISHED' && (
            <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
              {post.status}
            </span>
          )}
          <span className="inline-flex items-center gap-1 text-xs text-slate-500">
            <Clock className="h-3.5 w-3.5" />
            {post.readingTime} min read
          </span>
          <span className="inline-flex items-center gap-1 text-xs text-slate-500">
            <Eye className="h-3.5 w-3.5" />
            {post.viewsCount} views
          </span>
        </div>

        <h1 className="mt-5 font-serif text-3xl font-bold leading-tight tracking-tight text-slate-900 sm:text-5xl">
          {post.title}
        </h1>

        {post.subtitle && (
          <p className="mt-4 text-lg leading-relaxed text-slate-600 sm:text-xl">
            {post.subtitle}
          </p>
        )}

        {/* Author + Date + Actions */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-y border-stone-200 py-5">
          <Link to={`/profile/${post.author?.username}`} className="flex items-center gap-3.5">
            <Avatar src={post.author?.profile?.avatar} name={post.author?.name} size="md" />
            <div>
              <p className="text-sm font-semibold text-slate-900 hover:text-indigo-700">
                {post.author?.name}
              </p>
              <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" />
                  Published {formatDate(post.publishedAt || post.createdAt)}
                </span>
                {post.updatedAt && post.updatedAt !== post.createdAt && (
                  <span>• Updated {formatDate(post.updatedAt)}</span>
                )}
              </div>
            </div>
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href="#comments"
              className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-stone-50"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              {commentCount}
            </a>

            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-stone-50"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied' : 'Copy Link'}
            </button>

            <a
              href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(post.title)}&url=${encodeURIComponent(shareUrl)}`}
              target="_blank"
              rel="noreferrer"
              aria-label="Share on X"
              className="rounded-full border border-stone-200 bg-white p-2 text-slate-600 hover:bg-stone-50 hover:text-slate-900"
            >
              <Twitter className="h-3.5 w-3.5" />
            </a>

            <a
              href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`}
              target="_blank"
              rel="noreferrer"
              aria-label="Share on LinkedIn"
              className="rounded-full border border-stone-200 bg-white p-2 text-slate-600 hover:bg-stone-50 hover:text-slate-900"
            >
              <Linkedin className="h-3.5 w-3.5" />
            </a>

            {canEdit && (
              <Link
                to={`/edit/${post.id}`}
                className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                <Edit3 className="h-3.5 w-3.5" />
                Edit Article
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Cover Image */}
      {coverUrl && (
        <figure className="mt-8 overflow-hidden rounded-2xl border border-stone-200 bg-stone-100">
          <img
            src={coverUrl}
            alt={post.title}
            className="max-h-[480px] w-full object-cover"
          />
        </figure>
      )}

      {/* Article Body */}
      <div
        className="editorial-prose mt-10"
        dangerouslySetInnerHTML={{ __html: cleanHtml }}
      />

      {/* Tags */}
      {Array.isArray(post.tags) && post.tags.length > 0 && (
        <div className="mt-10 flex flex-wrap items-center gap-2 border-t border-stone-200 pt-6">
          <span className="mr-1 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Tags:
          </span>
          {post.tags.map((tag) => (
            <Link
              key={tag.id}
              to={`/explore?tag=${tag.slug}`}
              className="rounded-full border border-stone-200 bg-white px-3 py-1 text-xs font-medium text-slate-700 hover:border-indigo-300 hover:text-indigo-700"
            >
              #{tag.name}
            </Link>
          ))}
        </div>
      )}

      {/* Share & Author Bio Box */}
      <div className="mt-10 flex flex-col justify-between gap-6 rounded-2xl border border-stone-200 bg-white p-6 sm:flex-row sm:items-center">
        <div className="flex items-start gap-4">
          <Link to={`/profile/${post.author?.username}`}>
            <Avatar src={post.author?.profile?.avatar} name={post.author?.name} size="lg" />
          </Link>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Written by
            </p>
            <Link
              to={`/profile/${post.author?.username}`}
              className="font-serif text-xl font-bold text-slate-900 hover:text-indigo-700"
            >
              {post.author?.name}
            </Link>
            <p className="mt-1 max-w-xl text-sm text-slate-600">
              {post.author?.profile?.bio || 'Contributor on INKBLOG sharing essays and practical engineering insights.'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleCopyLink}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full border border-stone-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-stone-50"
        >
          <Share2 className="h-3.5 w-3.5" />
          Share Story
        </button>
      </div>

      {/* Comments Section */}
      <CommentSection postId={post.id} onCountChange={setCommentCount} />

      {/* Related Articles */}
      {relatedPosts.length > 0 && (
        <section className="mt-16">
          <h2 className="font-serif text-2xl font-bold text-slate-900">
            Related Stories in {post.category?.name}
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
            {relatedPosts.map((rel) => (
              <ArticleCard key={rel.id} post={rel} />
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
