import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import {
  Archive,
  BookOpen,
  CheckCircle2,
  Edit3,
  Eye,
  FileEdit,
  MessageCircle,
  PenSquare,
  Settings,
  Trash2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { blogService } from '../services/blogService';
import { useAuth } from '../hooks/useAuth';
import { setUser } from '../features/auth/authSlice';
import { extractApiError, formatDate, formatRelativeTime } from '../utils/formatters';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';
import Avatar from '../components/common/Avatar';

const TABS = [
  { id: 'all', label: 'My Articles' },
  { id: 'drafts', label: 'Drafts' },
  { id: 'published', label: 'Published Articles' },
  { id: 'comments', label: 'Comments' },
  { id: 'settings', label: 'Profile Settings' },
];

export default function UserDashboardPage() {
  const dispatch = useDispatch();
  const { user } = useAuth();

  const [activeTab, setActiveTab] = useState('all');
  const [stats, setStats] = useState(null);
  const [recentActivity, setRecentActivity] = useState([]);
  const [articles, setArticles] = useState([]);
  const [commentsData, setCommentsData] = useState({ receivedComments: [], authoredComments: [] });
  const [loading, setLoading] = useState(true);

  const [settingsForm, setSettingsForm] = useState({
    name: user?.name || '',
    bio: user?.profile?.bio || '',
    location: user?.profile?.location || '',
    website: user?.profile?.website || '',
  });
  const [savingSettings, setSavingSettings] = useState(false);

  const loadDashboard = async () => {
    setLoading(true);
    try {
      const [statsRes, articlesRes, commentsRes] = await Promise.all([
        blogService.getDashboardStats(),
        blogService.getMyArticles(),
        blogService.getMyComments(),
      ]);
      setStats(statsRes.stats);
      setRecentActivity(statsRes.recentActivity || []);
      setArticles(articlesRes || []);
      setCommentsData(commentsRes || { receivedComments: [], authoredComments: [] });
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to load dashboard.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  useEffect(() => {
    if (user) {
      setSettingsForm({
        name: user.name || '',
        bio: user.profile?.bio || '',
        location: user.profile?.location || '',
        website: user.profile?.website || '',
      });
    }
  }, [user]);

  const handlePublish = async (id) => {
    try {
      await blogService.publishPost(id);
      toast.success('Article published.');
      await loadDashboard();
    } catch (err) {
      toast.error(extractApiError(err, 'Could not publish article.'));
    }
  };

  const handleArchive = async (id) => {
    try {
      await blogService.archivePost(id);
      toast.success('Article archived.');
      await loadDashboard();
    } catch (err) {
      toast.error(extractApiError(err, 'Could not archive article.'));
    }
  };

  const handleDeleteArticle = async (id) => {
    if (!window.confirm('Delete this article permanently?')) return;
    try {
      await blogService.deletePost(id);
      toast.success('Article deleted.');
      await loadDashboard();
    } catch (err) {
      toast.error(extractApiError(err, 'Could not delete article.'));
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const updated = await blogService.updateProfile(settingsForm);
      dispatch(setUser(updated));
      toast.success('Profile settings saved.');
    } catch (err) {
      toast.error(extractApiError(err, 'Could not update profile settings.'));
    } finally {
      setSavingSettings(false);
    }
  };

  const filteredArticles =
    activeTab === 'drafts'
      ? articles.filter((a) => a.status === 'DRAFT')
      : activeTab === 'published'
        ? articles.filter((a) => a.status === 'PUBLISHED')
        : articles;

  if (loading) {
    return <LoadingSpinner fullScreen label="Loading your workspace..." />;
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-slate-900 sm:text-4xl">
            Writer Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage your articles, drafts, reader responses, and profile settings.
          </p>
        </div>

        <Link
          to="/write"
          className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
        >
          <PenSquare className="h-4 w-4" />
          New Article
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-stone-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Published Articles
            </span>
            <BookOpen className="h-4 w-4 text-indigo-700" />
          </div>
          <p className="mt-3 font-serif text-3xl font-bold text-slate-900">
            {stats?.publishedCount ?? 0}
          </p>
        </div>

        <div className="rounded-2xl border border-stone-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Saved Drafts
            </span>
            <FileEdit className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-3 font-serif text-3xl font-bold text-slate-900">
            {stats?.draftCount ?? 0}
          </p>
        </div>

        <div className="rounded-2xl border border-stone-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Comments Received
            </span>
            <MessageCircle className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-3 font-serif text-3xl font-bold text-slate-900">
            {stats?.commentsReceived ?? 0}
          </p>
        </div>

        <div className="rounded-2xl border border-stone-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Total Article Views
            </span>
            <Eye className="h-4 w-4 text-slate-600" />
          </div>
          <p className="mt-3 font-serif text-3xl font-bold text-slate-900">
            {stats?.totalViews ?? 0}
          </p>
        </div>
      </div>

      {/* Recent Activity */}
      {recentActivity.length > 0 && (
        <div className="mt-8 rounded-2xl border border-stone-200 bg-white p-6">
          <h2 className="font-serif text-xl font-bold text-slate-900">Recent Reader Activity</h2>
          <div className="mt-4 divide-y divide-stone-100">
            {recentActivity.map((act) => (
              <div key={act.id} className="flex items-start justify-between gap-4 py-3">
                <div className="flex items-start gap-3">
                  <Avatar src={act.author?.profile?.avatar} name={act.author?.name} size="sm" />
                  <div className="text-sm">
                    <p className="text-slate-700">
                      <span className="font-semibold text-slate-900">{act.author?.name}</span>{' '}
                      commented on{' '}
                      <Link
                        to={`/article/${act.blogPost?.slug}`}
                        className="font-medium text-indigo-700 hover:underline"
                      >
                        {act.blogPost?.title}
                      </Link>
                    </p>
                    <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">“{act.content}”</p>
                  </div>
                </div>
                <span className="shrink-0 text-xs text-slate-400">
                  {formatRelativeTime(act.createdAt)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="mt-10 flex flex-wrap items-center gap-2 border-b border-stone-200 pb-3">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
              activeTab === tab.id
                ? 'bg-slate-900 text-white'
                : 'bg-white text-slate-600 hover:bg-stone-100'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="mt-6">
        {(activeTab === 'all' || activeTab === 'drafts' || activeTab === 'published') && (
          filteredArticles.length === 0 ? (
            <EmptyState
              title="No articles in this view"
              description="Create a new draft or publish an article to see it listed here."
              action={
                <Link
                  to="/write"
                  className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-5 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  Write Article
                </Link>
              }
            />
          ) : (
            <div className="space-y-3">
              {filteredArticles.map((article) => (
                <div
                  key={article.id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-stone-200 bg-white p-5 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          article.status === 'PUBLISHED'
                            ? 'bg-emerald-50 text-emerald-700'
                            : article.status === 'DRAFT'
                              ? 'bg-amber-50 text-amber-800'
                              : 'bg-stone-100 text-slate-600'
                        }`}
                      >
                        {article.status}
                      </span>
                      {article.category && (
                        <span className="text-xs font-medium text-slate-500">
                          {article.category.name}
                        </span>
                      )}
                      <span className="text-xs text-slate-400">
                        • Updated {formatDate(article.updatedAt)}
                      </span>
                    </div>

                    <Link
                      to={
                        article.status === 'PUBLISHED'
                          ? `/article/${article.slug}`
                          : `/edit/${article.id}`
                      }
                      className="mt-1.5 block truncate font-serif text-xl font-bold text-slate-900 hover:text-indigo-700"
                    >
                      {article.title}
                    </Link>

                    <div className="mt-1.5 flex items-center gap-4 text-xs text-slate-500">
                      <span>{article.readingTime} min read</span>
                      <span>{article.viewsCount} views</span>
                      <span>{article.commentCount ?? 0} comments</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {article.status !== 'PUBLISHED' && (
                      <button
                        type="button"
                        onClick={() => handlePublish(article.id)}
                        className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Publish
                      </button>
                    )}
                    {article.status === 'PUBLISHED' && (
                      <button
                        type="button"
                        onClick={() => handleArchive(article.id)}
                        className="inline-flex items-center gap-1 rounded-full border border-stone-200 px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-stone-50"
                      >
                        <Archive className="h-3.5 w-3.5" />
                        Archive
                      </button>
                    )}
                    <Link
                      to={`/edit/${article.id}`}
                      className="inline-flex items-center gap-1 rounded-full border border-stone-200 px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-stone-50"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      Edit
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleDeleteArticle(article.id)}
                      className="inline-flex items-center gap-1 rounded-full border border-rose-200 px-3.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )
        )}

        {activeTab === 'comments' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-stone-200 bg-white p-6">
              <h2 className="font-serif text-xl font-bold text-slate-900">
                Comments on Your Articles ({commentsData.receivedComments.length})
              </h2>
              <div className="mt-4 space-y-4">
                {commentsData.receivedComments.length === 0 ? (
                  <p className="text-sm text-slate-500">No comments received yet.</p>
                ) : (
                  commentsData.receivedComments.map((c) => (
                    <div key={c.id} className="rounded-xl border border-stone-100 bg-stone-50 p-4">
                      <div className="flex items-center justify-between text-xs text-slate-500">
                        <span className="font-semibold text-slate-800">{c.author?.name}</span>
                        <span>{formatRelativeTime(c.createdAt)}</span>
                      </div>
                      <p className="mt-1.5 text-sm text-slate-700">{c.content}</p>
                      <Link
                        to={`/article/${c.blogPost?.slug}`}
                        className="mt-2 inline-block text-xs font-medium text-indigo-700 hover:underline"
                      >
                        On: {c.blogPost?.title}
                      </Link>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-stone-200 bg-white p-6">
              <h2 className="font-serif text-xl font-bold text-slate-900">
                Your Recent Comments ({commentsData.authoredComments.length})
              </h2>
              <div className="mt-4 space-y-4">
                {commentsData.authoredComments.length === 0 ? (
                  <p className="text-sm text-slate-500">You have not posted any comments yet.</p>
                ) : (
                  commentsData.authoredComments.map((c) => (
                    <div key={c.id} className="rounded-xl border border-stone-100 bg-stone-50 p-4">
                      <div className="flex items-center justify-between text-xs text-slate-500">
                        <Link
                          to={`/article/${c.blogPost?.slug}`}
                          className="font-medium text-indigo-700 hover:underline"
                        >
                          {c.blogPost?.title}
                        </Link>
                        <span>{formatRelativeTime(c.createdAt)}</span>
                      </div>
                      <p className="mt-1.5 text-sm text-slate-700">{c.content}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="max-w-2xl rounded-2xl border border-stone-200 bg-white p-6 sm:p-8">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Settings className="h-5 w-5 text-indigo-700" />
                <h2 className="font-serif text-2xl font-bold text-slate-900">Profile Settings</h2>
              </div>
              <Link
                to={`/profile/${user?.username}`}
                className="text-xs font-semibold text-indigo-700 hover:underline"
              >
                View Public Profile
              </Link>
            </div>

            <form onSubmit={handleSaveSettings} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={settingsForm.name}
                  onChange={(e) => setSettingsForm({ ...settingsForm, name: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500">
                  Biography
                </label>
                <textarea
                  rows={3}
                  value={settingsForm.bio}
                  onChange={(e) => setSettingsForm({ ...settingsForm, bio: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-500">
                    Location
                  </label>
                  <input
                    type="text"
                    value={settingsForm.location}
                    onChange={(e) => setSettingsForm({ ...settingsForm, location: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-500">
                    Website
                  </label>
                  <input
                    type="url"
                    value={settingsForm.website}
                    onChange={(e) => setSettingsForm({ ...settingsForm, website: e.target.value })}
                    placeholder="https://..."
                    className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={savingSettings}
                className="rounded-full bg-slate-900 px-6 py-2.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                {savingSettings ? 'Saving...' : 'Save Settings'}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
