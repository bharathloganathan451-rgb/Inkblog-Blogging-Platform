import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Compass, Flame, PenSquare, Sparkles } from 'lucide-react';
import { blogService } from '../services/blogService';
import { useAuth } from '../hooks/useAuth';
import ArticleCard from '../components/blog/ArticleCard';
import LoadingSpinner from '../components/common/LoadingSpinner';

export default function HomePage() {
  const { isAuthenticated } = useAuth();
  const [featured, setFeatured] = useState([]);
  const [trending, setTrending] = useState([]);
  const [latest, setLatest] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function loadHome() {
      try {
        const [featuredRes, trendingRes, latestRes, categoriesRes] = await Promise.all([
          blogService.getPosts({ featured: 'true', limit: 2 }),
          blogService.getPosts({ sort: 'popular', limit: 3 }),
          blogService.getPosts({ sort: 'newest', limit: 6 }),
          blogService.getCategories(),
        ]);
        if (!active) return;
        setFeatured(featuredRes.posts || []);
        setTrending(trendingRes.posts || []);
        setLatest(latestRes.posts || []);
        setCategories(categoriesRes || []);
      } catch {
        // Handled cleanly via empty sections if offline
      } finally {
        if (active) setLoading(false);
      }
    }
    loadHome();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      {/* Editorial Hero */}
      <section className="border-b border-stone-200 bg-white">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-24">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50/70 px-3.5 py-1 text-xs font-semibold text-indigo-800">
              <Sparkles className="h-3.5 w-3.5" />
              Share Ideas. Tell Stories. Inspire Minds.
            </div>

            <h1 className="mt-6 font-serif text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
              Your Ideas Deserve to Be Read.
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
              Discover inspiring stories, share your knowledge, and connect with a community of
              curious minds.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to="/explore"
                className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
              >
                <Compass className="h-4 w-4" />
                Explore Articles
              </Link>
              <Link
                to={isAuthenticated ? '/write' : '/register'}
                className="inline-flex items-center gap-2 rounded-full border border-stone-300 bg-white px-6 py-3 text-sm font-semibold text-slate-800 transition hover:border-slate-400 hover:bg-stone-50"
              >
                <PenSquare className="h-4 w-4" />
                Start Writing
              </Link>
            </div>
          </div>

          {/* Editorial Illustration Panel */}
          <div className="lg:col-span-5">
            <div className="relative rounded-3xl border border-stone-200 bg-[#FAFAF9] p-6 shadow-sm sm:p-8">
              <div className="flex items-center justify-between border-b border-stone-200 pb-4">
                <span className="font-mono text-xs uppercase tracking-widest text-slate-400">
                  ISSUE NO. 01 — INKBLOG JOURNAL
                </span>
                <span className="h-2.5 w-2.5 rounded-full bg-indigo-600" />
              </div>

              <div className="mt-6 space-y-5">
                <div className="rounded-2xl border border-stone-200 bg-white p-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-indigo-700">
                    Editorial Craft
                  </p>
                  <p className="mt-2 font-serif text-xl font-semibold leading-snug text-slate-900">
                    “Thoughtful writing turns fleeting insights into lasting conversations.”
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="rounded-xl border border-stone-200 bg-white p-3">
                    <p className="font-serif text-2xl font-bold text-slate-900">20+</p>
                    <p className="text-[11px] font-medium text-slate-500">Published Essays</p>
                  </div>
                  <div className="rounded-xl border border-stone-200 bg-white p-3">
                    <p className="font-serif text-2xl font-bold text-slate-900">8</p>
                    <p className="text-[11px] font-medium text-slate-500">Curated Topics</p>
                  </div>
                  <div className="rounded-xl border border-stone-200 bg-white p-3">
                    <p className="font-serif text-2xl font-bold text-indigo-700">Live</p>
                    <p className="text-[11px] font-medium text-slate-500">Discussions</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {loading ? (
        <LoadingSpinner label="Curating stories..." />
      ) : (
        <div className="mx-auto max-w-7xl space-y-16 px-4 py-14 sm:px-6 lg:px-8">
          {/* Popular Categories Strip */}
          {categories.length > 0 && (
            <section>
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-2xl font-bold text-slate-900">Popular Categories</h2>
                <Link
                  to="/categories"
                  className="inline-flex items-center gap-1 text-sm font-medium text-indigo-700 hover:text-indigo-800"
                >
                  View all <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
              <div className="mt-5 flex flex-wrap gap-2.5">
                {categories.map((cat) => (
                  <Link
                    key={cat.id}
                    to={`/explore?category=${cat.slug}`}
                    className="inline-flex items-center gap-2 rounded-full border border-stone-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50/60 hover:text-indigo-800"
                  >
                    <span>{cat.name}</span>
                    <span className="rounded-full bg-stone-100 px-2 py-0.5 text-xs text-slate-500">
                      {cat.postCount}
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Featured Articles */}
          {featured.length > 0 && (
            <section>
              <div className="flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-indigo-700" />
                <h2 className="font-serif text-2xl font-bold text-slate-900 sm:text-3xl">
                  Featured Stories
                </h2>
              </div>
              <div className="mt-6 space-y-6">
                {featured.map((post) => (
                  <ArticleCard key={post.id} post={post} variant="featured" />
                ))}
              </div>
            </section>
          )}

          {/* Trending Articles */}
          {trending.length > 0 && (
            <section>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Flame className="h-5 w-5 text-indigo-700" />
                  <h2 className="font-serif text-2xl font-bold text-slate-900 sm:text-3xl">
                    Trending on INKBLOG
                  </h2>
                </div>
                <Link
                  to="/explore?sort=popular"
                  className="inline-flex items-center gap-1 text-sm font-medium text-indigo-700 hover:text-indigo-800"
                >
                  See trending <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
              <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {trending.map((post) => (
                  <ArticleCard key={post.id} post={post} />
                ))}
              </div>
            </section>
          )}

          {/* Recently Published Stories */}
          {latest.length > 0 && (
            <section>
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-serif text-2xl font-bold text-slate-900 sm:text-3xl">
                    Latest & Recently Published
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Fresh perspectives from engineers, designers, and writers.
                  </p>
                </div>
                <Link
                  to="/explore"
                  className="inline-flex items-center gap-1 text-sm font-medium text-indigo-700 hover:text-indigo-800"
                >
                  Browse all <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
              <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {latest.map((post) => (
                  <ArticleCard key={post.id} post={post} />
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
