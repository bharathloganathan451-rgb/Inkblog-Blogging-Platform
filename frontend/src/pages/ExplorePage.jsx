import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Calendar, Filter, Search, X } from 'lucide-react';
import { blogService } from '../services/blogService';
import ArticleCard from '../components/blog/ArticleCard';
import Pagination from '../components/common/Pagination';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';

export default function ExplorePage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [searchInput, setSearchInput] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [dateRange, setDateRange] = useState(searchParams.get('dateRange') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || 'newest');
  const [page, setPage] = useState(Number(searchParams.get('page')) || 1);

  const [categories, setCategories] = useState([]);
  const [posts, setPosts] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    blogService.getCategories().then(setCategories).catch(() => {});
  }, []);

  useEffect(() => {
    const urlSearch = searchParams.get('search') || '';
    const urlCat = searchParams.get('category') || '';
    const urlDate = searchParams.get('dateRange') || '';
    const urlSort = searchParams.get('sort') || 'newest';
    const urlPage = Number(searchParams.get('page')) || 1;

    setSearchInput(urlSearch);
    setCategory(urlCat);
    setDateRange(urlDate);
    setSort(urlSort);
    setPage(urlPage);

    let active = true;
    setLoading(true);
    blogService
      .getPosts({
        search: urlSearch || undefined,
        category: urlCat || undefined,
        dateRange: urlDate || undefined,
        sort: urlSort,
        page: urlPage,
        limit: 9,
      })
      .then((data) => {
        if (!active) return;
        setPosts(data.posts || []);
        setPagination(data.pagination || { page: 1, totalPages: 1, total: 0 });
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [searchParams]);

  const updateParams = (updates) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, val]) => {
      if (val) {
        next.set(key, String(val));
      } else {
        next.delete(key);
      }
    });
    if (!('page' in updates)) {
      next.set('page', '1');
    }
    setSearchParams(next);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    updateParams({ search: searchInput.trim() });
  };

  const clearFilters = () => {
    setSearchInput('');
    setSearchParams({});
  };

  const hasFilters = Boolean(searchParams.get('search') || category || dateRange || sort !== 'newest');

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="border-b border-stone-200 pb-8">
        <h1 className="font-serif text-3xl font-bold text-slate-900 sm:text-4xl">
          Explore Articles
        </h1>
        <p className="mt-2 text-sm text-slate-600 sm:text-base">
          Search across titles and content, filter by category or publication window, and sort by recency or popularity.
        </p>

        {/* Filters Bar */}
        <div className="mt-6 grid grid-cols-1 gap-3 lg:grid-cols-12">
          <form onSubmit={handleSearchSubmit} className="relative lg:col-span-5">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search articles by title or content..."
              className="w-full rounded-xl border border-stone-300 bg-white py-2.5 pl-10 pr-24 text-sm text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
            <button
              type="submit"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              Search
            </button>
          </form>

          <div className="flex items-center gap-2 lg:col-span-3">
            <Filter className="h-4 w-4 shrink-0 text-slate-400" />
            <select
              aria-label="Filter by category"
              value={category}
              onChange={(e) => updateParams({ category: e.target.value })}
              className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none"
            >
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.slug}>
                  {c.name} ({c.postCount})
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2 lg:col-span-2">
            <Calendar className="h-4 w-4 shrink-0 text-slate-400" />
            <select
              aria-label="Filter by publication date"
              value={dateRange}
              onChange={(e) => updateParams({ dateRange: e.target.value })}
              className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none"
            >
              <option value="">Any Time</option>
              <option value="today">Today</option>
              <option value="week">Past 7 Days</option>
              <option value="month">Past 30 Days</option>
              <option value="year">Past Year</option>
            </select>
          </div>

          <div className="lg:col-span-2">
            <select
              aria-label="Sort articles"
              value={sort}
              onChange={(e) => updateParams({ sort: e.target.value })}
              className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="popular">Most Popular</option>
            </select>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span>
            Showing <strong>{posts.length}</strong> of <strong>{pagination.total}</strong> published articles
          </span>
          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1 rounded-full border border-stone-300 bg-white px-3 py-1 font-medium text-slate-700 hover:bg-stone-50"
            >
              <X className="h-3.5 w-3.5" />
              Reset Filters
            </button>
          )}
        </div>
      </div>

      <div className="mt-10">
        {loading ? (
          <LoadingSpinner label="Loading articles..." />
        ) : posts.length === 0 ? (
          <EmptyState
            title="No matching articles found"
            description="Try adjusting your search keywords, category, or publication date filters."
            action={
              hasFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="rounded-full bg-slate-900 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                >
                  Clear All Filters
                </button>
              )
            }
          />
        ) : (
          <>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {posts.map((post) => (
                <ArticleCard key={post.id} post={post} />
              ))}
            </div>
            <Pagination
              page={page}
              totalPages={pagination.totalPages}
              onPageChange={(nextPage) => updateParams({ page: nextPage })}
            />
          </>
        )}
      </div>
    </div>
  );
}
