import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, FolderOpen } from 'lucide-react';
import { blogService } from '../services/blogService';
import LoadingSpinner from '../components/common/LoadingSpinner';

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    blogService
      .getCategories()
      .then(setCategories)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <h1 className="font-serif text-3xl font-bold text-slate-900 sm:text-4xl">
          Editorial Categories
        </h1>
        <p className="mt-3 text-base text-slate-600">
          Browse essays, engineering guides, and thoughtful commentary organized by topic.
        </p>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading categories..." />
      ) : (
        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to={`/explore?category=${cat.slug}`}
              className="group flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-6 transition hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700">
                    <FolderOpen className="h-5 w-5" />
                  </span>
                  <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-semibold text-slate-600">
                    {cat.postCount} {cat.postCount === 1 ? 'Article' : 'Articles'}
                  </span>
                </div>
                <h2 className="mt-5 font-serif text-2xl font-bold text-slate-900 group-hover:text-indigo-700">
                  {cat.name}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {cat.description || 'Explore curated articles and community discussions in this topic.'}
                </p>
              </div>
              <div className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-700">
                Browse stories <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
