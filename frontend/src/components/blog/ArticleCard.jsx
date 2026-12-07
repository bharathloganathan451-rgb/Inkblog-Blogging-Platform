import { Link } from 'react-router-dom';
import { Clock, MessageCircle } from 'lucide-react';
import Avatar from '../common/Avatar';
import { formatDate, resolveMediaUrl } from '../../utils/formatters';

export default function ArticleCard({ post, variant = 'grid' }) {
  const coverUrl = resolveMediaUrl(post.coverImage);
  const displayDate = formatDate(post.publishedAt || post.createdAt);

  if (variant === 'featured') {
    return (
      <article className="group grid overflow-hidden rounded-2xl border border-stone-200 bg-white transition duration-300 hover:border-stone-300 hover:shadow-md md:grid-cols-12">
        <Link to={`/article/${post.slug}`} className="relative block overflow-hidden bg-stone-100 md:col-span-6">
          {coverUrl ? (
            <img
              src={coverUrl}
              alt={post.title}
              loading="lazy"
              className="h-64 w-full object-cover transition duration-500 group-hover:scale-[1.03] md:h-full"
            />
          ) : (
            <div className="flex h-64 w-full items-center justify-center bg-slate-900 text-stone-300 md:h-full">
              <span className="font-serif text-3xl italic">INKBLOG</span>
            </div>
          )}
        </Link>

        <div className="flex flex-col justify-between p-6 sm:p-8 md:col-span-6">
          <div>
            <div className="flex items-center gap-3">
              {post.category && (
                <Link
                  to={`/explore?category=${post.category.slug}`}
                  className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100"
                >
                  {post.category.name}
                </Link>
              )}
              <span className="text-xs font-medium text-slate-400">Featured Story</span>
            </div>

            <Link to={`/article/${post.slug}`} className="mt-4 block">
              <h3 className="font-serif text-2xl font-bold leading-snug text-slate-900 transition group-hover:text-indigo-700 sm:text-3xl">
                {post.title}
              </h3>
            </Link>

            <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-slate-600 sm:text-base">
              {post.subtitle || post.excerpt}
            </p>
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-stone-100 pt-5">
            <Link to={`/profile/${post.author?.username}`} className="flex items-center gap-3">
              <Avatar src={post.author?.profile?.avatar} name={post.author?.name} size="md" />
              <div>
                <p className="text-sm font-semibold text-slate-900 hover:text-indigo-700">
                  {post.author?.name}
                </p>
                <p className="text-xs text-slate-500">{displayDate}</p>
              </div>
            </Link>

            <div className="flex items-center gap-4 text-xs font-medium text-slate-500">
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                {post.readingTime} min read
              </span>
              <span className="inline-flex items-center gap-1">
                <MessageCircle className="h-3.5 w-3.5" />
                {post.commentCount ?? 0}
              </span>
            </div>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white transition duration-300 hover:-translate-y-0.5 hover:border-stone-300 hover:shadow-md">
      <Link to={`/article/${post.slug}`} className="relative block aspect-[16/10] overflow-hidden bg-stone-100">
        {coverUrl ? (
          <img
            src={coverUrl}
            alt={post.title}
            loading="lazy"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-slate-900 text-stone-300">
            <span className="font-serif text-2xl italic">INKBLOG</span>
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <div className="flex items-center justify-between gap-2">
            {post.category && (
              <Link
                to={`/explore?category=${post.category.slug}`}
                className="rounded-full bg-stone-100 px-2.5 py-1 text-xs font-semibold text-slate-700 transition hover:bg-indigo-50 hover:text-indigo-700"
              >
                {post.category.name}
              </Link>
            )}
            <span className="inline-flex items-center gap-1 text-xs text-slate-400">
              <Clock className="h-3.5 w-3.5" />
              {post.readingTime} min read
            </span>
          </div>

          <Link to={`/article/${post.slug}`} className="mt-3 block">
            <h3 className="line-clamp-2 font-serif text-xl font-bold leading-snug text-slate-900 transition group-hover:text-indigo-700">
              {post.title}
            </h3>
          </Link>

          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-600">
            {post.subtitle || post.excerpt}
          </p>
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-stone-100 pt-4">
          <Link to={`/profile/${post.author?.username}`} className="flex items-center gap-2.5 min-w-0">
            <Avatar src={post.author?.profile?.avatar} name={post.author?.name} size="sm" />
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-slate-900 hover:text-indigo-700">
                {post.author?.name}
              </p>
              <p className="text-[11px] text-slate-500">{displayDate}</p>
            </div>
          </Link>

          <Link
            to={`/article/${post.slug}#comments`}
            className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium text-slate-500 transition hover:bg-stone-100 hover:text-slate-900"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            <span>{post.commentCount ?? 0}</span>
          </Link>
        </div>
      </div>
    </article>
  );
}
