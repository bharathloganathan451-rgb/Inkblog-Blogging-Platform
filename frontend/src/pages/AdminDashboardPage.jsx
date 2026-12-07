import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  BookOpen,
  CheckCircle2,
  Edit3,
  FileEdit,
  FolderPlus,
  MessageSquare,
  Search,
  ShieldCheck,
  Trash2,
  Users,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { blogService } from '../services/blogService';
import { extractApiError, formatDate } from '../utils/formatters';
import LoadingSpinner from '../components/common/LoadingSpinner';
import Avatar from '../components/common/Avatar';

const ADMIN_TABS = [
  { id: 'overview', label: 'Analytics & Overview' },
  { id: 'users', label: 'User Management' },
  { id: 'posts', label: 'Blog Management' },
  { id: 'comments', label: 'Comment Moderation' },
  { id: 'categories', label: 'Category Management' },
];

const PIE_COLORS = ['#0F172A', '#4338CA', '#94A3B8'];

export default function AdminDashboardPage() {
  const [activeTab, setActiveTab] = useState('overview');
  const [dashboard, setDashboard] = useState(null);
  const [users, setUsers] = useState([]);
  const [userSearch, setUserSearch] = useState('');
  const [posts, setPosts] = useState([]);
  const [postSearch, setPostSearch] = useState('');
  const [postStatusFilter, setPostStatusFilter] = useState('');
  const [comments, setComments] = useState([]);
  const [commentSearch, setCommentSearch] = useState('');
  const [categories, setCategories] = useState([]);
  const [newCategory, setNewCategory] = useState({ name: '', description: '' });
  const [editingCat, setEditingCat] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadOverview = async () => {
    const data = await blogService.getAdminDashboard();
    setDashboard(data);
  };

  const loadUsers = async (q = userSearch) => {
    const res = await blogService.getAdminUsers({ search: q || undefined, limit: 30 });
    setUsers(res.users || []);
  };

  const loadPosts = async (q = postSearch, status = postStatusFilter) => {
    const res = await blogService.getAdminPosts({
      search: q || undefined,
      status: status || undefined,
      limit: 30,
    });
    setPosts(res.posts || []);
  };

  const loadComments = async (q = commentSearch) => {
    const res = await blogService.getAdminComments({ search: q || undefined, limit: 30 });
    setComments(res.comments || []);
  };

  const loadCategories = async () => {
    const cats = await blogService.getCategories();
    setCategories(cats || []);
  };

  useEffect(() => {
    Promise.all([loadOverview(), loadUsers(), loadPosts(), loadComments(), loadCategories()])
      .catch((err) => toast.error(extractApiError(err, 'Failed to load admin console.')))
      .finally(() => setLoading(false));
  }, []);

  const handleToggleUserStatus = async (u) => {
    try {
      await blogService.updateAdminUser(u.id, { isActive: !u.isActive });
      toast.success(`User ${u.isActive ? 'deactivated' : 'activated'}.`);
      await Promise.all([loadUsers(), loadOverview()]);
    } catch (err) {
      toast.error(extractApiError(err, 'Could not update user status.'));
    }
  };

  const handleChangeUserRole = async (u, nextRole) => {
    try {
      await blogService.updateAdminUser(u.id, { role: nextRole });
      toast.success(`Updated ${u.name}'s role to ${nextRole}.`);
      await loadUsers();
    } catch (err) {
      toast.error(extractApiError(err, 'Could not change user role.'));
    }
  };

  const handleTogglePostStatus = async (post) => {
    try {
      if (post.status === 'PUBLISHED') {
        await blogService.archivePost(post.id);
        toast.success('Article unpublished (archived).');
      } else {
        await blogService.publishPost(post.id);
        toast.success('Article published.');
      }
      await Promise.all([loadPosts(), loadOverview()]);
    } catch (err) {
      toast.error(extractApiError(err, 'Could not update article status.'));
    }
  };

  const handleDeletePost = async (id) => {
    if (!window.confirm('Remove this article permanently?')) return;
    try {
      await blogService.deletePost(id);
      toast.success('Article removed.');
      await Promise.all([loadPosts(), loadOverview()]);
    } catch (err) {
      toast.error(extractApiError(err, 'Could not remove article.'));
    }
  };

  const handleDeleteComment = async (id) => {
    if (!window.confirm('Remove this comment?')) return;
    try {
      await blogService.deleteComment(id);
      toast.success('Comment moderated and removed.');
      await Promise.all([loadComments(), loadOverview()]);
    } catch (err) {
      toast.error(extractApiError(err, 'Could not delete comment.'));
    }
  };

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    if (!newCategory.name.trim()) return;
    try {
      await blogService.createCategory({
        name: newCategory.name.trim(),
        description: newCategory.description.trim() || null,
      });
      setNewCategory({ name: '', description: '' });
      toast.success('Category created.');
      await Promise.all([loadCategories(), loadOverview()]);
    } catch (err) {
      toast.error(extractApiError(err, 'Could not create category.'));
    }
  };

  const handleUpdateCategory = async (e) => {
    e.preventDefault();
    if (!editingCat) return;
    try {
      await blogService.updateCategory(editingCat.id, {
        name: editingCat.name.trim(),
        description: editingCat.description?.trim() || null,
      });
      setEditingCat(null);
      toast.success('Category updated.');
      await Promise.all([loadCategories(), loadOverview()]);
    } catch (err) {
      toast.error(extractApiError(err, 'Could not update category.'));
    }
  };

  const handleDeleteCategory = async (id) => {
    if (!window.confirm('Delete this category?')) return;
    try {
      await blogService.deleteCategory(id);
      toast.success('Category deleted.');
      await Promise.all([loadCategories(), loadOverview()]);
    } catch (err) {
      toast.error(extractApiError(err, 'Could not delete category.'));
    }
  };

  if (loading) {
    return <LoadingSpinner fullScreen label="Loading Admin Dashboard..." />;
  }

  const ov = dashboard?.overview || {};

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-200 pb-6">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
            <ShieldCheck className="h-3.5 w-3.5" />
            Administrator Console
          </div>
          <h1 className="mt-2 font-serif text-3xl font-bold text-slate-900 sm:text-4xl">
            INKBLOG Governance & Analytics
          </h1>
        </div>

        <div className="flex flex-wrap gap-2">
          {ADMIN_TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                activeTab === t.id
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'border border-stone-200 bg-white text-slate-700 hover:bg-stone-50'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Overview KPIs */}
      <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-5">
        <div className="rounded-2xl border border-stone-200 bg-white p-5">
          <div className="flex items-center justify-between text-xs font-semibold uppercase text-slate-500">
            Users <Users className="h-4 w-4 text-indigo-700" />
          </div>
          <p className="mt-2 font-serif text-3xl font-bold text-slate-900">{ov.totalUsers ?? 0}</p>
        </div>

        <div className="rounded-2xl border border-stone-200 bg-white p-5">
          <div className="flex items-center justify-between text-xs font-semibold uppercase text-slate-500">
            Total Articles <BookOpen className="h-4 w-4 text-slate-700" />
          </div>
          <p className="mt-2 font-serif text-3xl font-bold text-slate-900">{ov.totalArticles ?? 0}</p>
        </div>

        <div className="rounded-2xl border border-stone-200 bg-white p-5">
          <div className="flex items-center justify-between text-xs font-semibold uppercase text-slate-500">
            Published <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 font-serif text-3xl font-bold text-slate-900">
            {ov.publishedArticles ?? 0}
          </p>
        </div>

        <div className="rounded-2xl border border-stone-200 bg-white p-5">
          <div className="flex items-center justify-between text-xs font-semibold uppercase text-slate-500">
            Drafts <FileEdit className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-2 font-serif text-3xl font-bold text-slate-900">{ov.draftArticles ?? 0}</p>
        </div>

        <div className="col-span-2 rounded-2xl border border-stone-200 bg-white p-5 lg:col-span-1">
          <div className="flex items-center justify-between text-xs font-semibold uppercase text-slate-500">
            Comments <MessageSquare className="h-4 w-4 text-indigo-700" />
          </div>
          <p className="mt-2 font-serif text-3xl font-bold text-slate-900">{ov.totalComments ?? 0}</p>
        </div>
      </div>

      {/* TAB 1: OVERVIEW & RECHARTS */}
      {activeTab === 'overview' && (
        <div className="mt-8 space-y-8">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="rounded-2xl border border-stone-200 bg-white p-6 lg:col-span-2">
              <h2 className="font-serif text-xl font-bold text-slate-900">
                Articles by Category
              </h2>
              <div className="mt-4 h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={dashboard?.charts?.categoryDistribution || []}
                    margin={{ top: 10, right: 16, left: 28, bottom: 24 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" />
                    <XAxis
                      dataKey="name"
                      tick={{ fontSize: 10 }}
                      interval={0}
                      angle={-18}
                      textAnchor="end"
                      height={70}
                    />
                    <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Bar dataKey="articles" fill="#4338CA" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-2xl border border-stone-200 bg-white p-6">
              <h2 className="font-serif text-xl font-bold text-slate-900">
                Article Status Mix
              </h2>
              <div className="mt-4 h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={dashboard?.charts?.statusBreakdown || []}
                      dataKey="count"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={85}
                      paddingAngle={4}
                    >
                      {(dashboard?.charts?.statusBreakdown || []).map((entry, idx) => (
                        <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-stone-200 bg-white p-6">
              <h2 className="font-serif text-xl font-bold text-slate-900">
                Top Article Views
              </h2>
              <div className="mt-4 h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={dashboard?.charts?.engagementChart || []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Bar dataKey="views" fill="#0F172A" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-2xl border border-stone-200 bg-white p-6">
              <h2 className="font-serif text-xl font-bold text-slate-900">
                Recently Registered Users
              </h2>
              <div className="mt-4 divide-y divide-stone-100">
                {(dashboard?.recentUsers || []).map((u) => (
                  <div key={u.id} className="flex items-center justify-between py-3">
                    <Link to={`/profile/${u.username}`} className="flex items-center gap-3">
                      <Avatar src={u.profile?.avatar} name={u.name} size="sm" />
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{u.name}</p>
                        <p className="text-xs text-slate-500">
                          @{u.username} • {u.email}
                        </p>
                      </div>
                    </Link>
                    <span className="text-xs text-slate-400">{formatDate(u.createdAt)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: USER MANAGEMENT */}
      {activeTab === 'users' && (
        <div className="mt-8 rounded-2xl border border-stone-200 bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="font-serif text-2xl font-bold text-slate-900">Registered Users</h2>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                loadUsers(userSearch);
              }}
              className="flex items-center gap-2"
            >
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  placeholder="Search users..."
                  className="rounded-xl border border-stone-300 py-2 pl-9 pr-3 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white"
              >
                Search
              </button>
            </form>
          </div>

          <div className="mt-6 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-stone-200 text-xs font-semibold uppercase text-slate-500">
                  <th className="py-3 pr-4">User</th>
                  <th className="py-3 pr-4">Role</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3 pr-4">Activity</th>
                  <th className="py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="py-3.5 pr-4">
                      <Link to={`/profile/${u.username}`} className="flex items-center gap-3">
                        <Avatar src={u.profile?.avatar} name={u.name} size="sm" />
                        <div>
                          <p className="font-semibold text-slate-900 hover:text-indigo-700">{u.name}</p>
                          <p className="text-xs text-slate-500">
                            @{u.username} • {u.email}
                          </p>
                        </div>
                      </Link>
                    </td>
                    <td className="py-3.5 pr-4">
                      <select
                        aria-label={`Role for ${u.username}`}
                        value={u.role}
                        onChange={(e) => handleChangeUserRole(u, e.target.value)}
                        className="rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1 text-xs font-semibold text-slate-700"
                      >
                        <option value="USER">USER</option>
                        <option value="ADMIN">ADMIN</option>
                      </select>
                    </td>
                    <td className="py-3.5 pr-4">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          u.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                        }`}
                      >
                        {u.isActive ? 'Active' : 'Deactivated'}
                      </span>
                    </td>
                    <td className="py-3.5 pr-4 text-xs text-slate-500">
                      {u._count?.posts ?? 0} posts • {u._count?.comments ?? 0} comments
                    </td>
                    <td className="py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => handleToggleUserStatus(u)}
                        className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                          u.isActive
                            ? 'border border-rose-200 text-rose-600 hover:bg-rose-50'
                            : 'bg-emerald-600 text-white hover:bg-emerald-700'
                        }`}
                      >
                        {u.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: BLOG MANAGEMENT */}
      {activeTab === 'posts' && (
        <div className="mt-8 rounded-2xl border border-stone-200 bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="font-serif text-2xl font-bold text-slate-900">All Articles</h2>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                loadPosts(postSearch, postStatusFilter);
              }}
              className="flex flex-wrap items-center gap-2"
            >
              <input
                type="search"
                value={postSearch}
                onChange={(e) => setPostSearch(e.target.value)}
                placeholder="Search title or author..."
                className="rounded-xl border border-stone-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
              <select
                value={postStatusFilter}
                onChange={(e) => {
                  setPostStatusFilter(e.target.value);
                  loadPosts(postSearch, e.target.value);
                }}
                className="rounded-xl border border-stone-300 px-3 py-2 text-sm"
              >
                <option value="">All Statuses</option>
                <option value="PUBLISHED">Published</option>
                <option value="DRAFT">Draft</option>
                <option value="ARCHIVED">Archived</option>
              </select>
              <button
                type="submit"
                className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white"
              >
                Filter
              </button>
            </form>
          </div>

          <div className="mt-6 space-y-3">
            {posts.map((p) => (
              <div
                key={p.id}
                className="flex flex-col justify-between gap-4 rounded-xl border border-stone-200 p-4 sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="rounded-full bg-stone-100 px-2.5 py-0.5 font-semibold text-slate-700">
                      {p.status}
                    </span>
                    <span className="text-slate-500">{p.category?.name}</span>
                    <span className="text-slate-400">by {p.author?.name}</span>
                  </div>
                  <Link
                    to={`/article/${p.slug}`}
                    className="mt-1 block truncate font-serif text-lg font-bold text-slate-900 hover:text-indigo-700"
                  >
                    {p.title}
                  </Link>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleTogglePostStatus(p)}
                    className="rounded-full border border-stone-300 px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-stone-50"
                  >
                    {p.status === 'PUBLISHED' ? 'Unpublish' : 'Publish'}
                  </button>
                  <Link
                    to={`/edit/${p.id}`}
                    className="inline-flex items-center gap-1 rounded-full border border-stone-300 px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-stone-50"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    Edit
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleDeletePost(p.id)}
                    className="inline-flex items-center gap-1 rounded-full border border-rose-200 px-3.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: COMMENT MODERATION */}
      {activeTab === 'comments' && (
        <div className="mt-8 rounded-2xl border border-stone-200 bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="font-serif text-2xl font-bold text-slate-900">Comment Moderation</h2>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                loadComments(commentSearch);
              }}
              className="flex items-center gap-2"
            >
              <input
                type="search"
                value={commentSearch}
                onChange={(e) => setCommentSearch(e.target.value)}
                placeholder="Search comments..."
                className="rounded-xl border border-stone-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white"
              >
                Search
              </button>
            </form>
          </div>

          <div className="mt-6 space-y-3">
            {comments.map((c) => (
              <div
                key={c.id}
                className="flex flex-col justify-between gap-4 rounded-xl border border-stone-200 p-4 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="font-semibold text-slate-900">{c.author?.name}</span>
                    <span>(@{c.author?.username})</span>
                    <span>• {formatDate(c.createdAt)}</span>
                  </div>
                  <p className="mt-1.5 text-sm text-slate-700">{c.content}</p>
                  <Link
                    to={`/article/${c.blogPost?.slug}`}
                    className="mt-1.5 inline-block text-xs font-medium text-indigo-700 hover:underline"
                  >
                    Article: {c.blogPost?.title}
                  </Link>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteComment(c.id)}
                  className="inline-flex shrink-0 items-center gap-1 rounded-full border border-rose-200 px-3.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Remove
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: CATEGORY MANAGEMENT */}
      {activeTab === 'categories' && (
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <form
            onSubmit={editingCat ? handleUpdateCategory : handleCreateCategory}
            className="h-fit rounded-2xl border border-stone-200 bg-white p-6 lg:col-span-4 space-y-4"
          >
            <div className="flex items-center gap-2">
              <FolderPlus className="h-5 w-5 text-indigo-700" />
              <h2 className="font-serif text-xl font-bold text-slate-900">
                {editingCat ? 'Edit Category' : 'Create Category'}
              </h2>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500">Name *</label>
              <input
                type="text"
                required
                value={editingCat ? editingCat.name : newCategory.name}
                onChange={(e) =>
                  editingCat
                    ? setEditingCat({ ...editingCat, name: e.target.value })
                    : setNewCategory({ ...newCategory, name: e.target.value })
                }
                placeholder="e.g. Cloud Architecture"
                className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500">
                Description
              </label>
              <textarea
                rows={3}
                value={editingCat ? editingCat.description || '' : newCategory.description}
                onChange={(e) =>
                  editingCat
                    ? setEditingCat({ ...editingCat, description: e.target.value })
                    : setNewCategory({ ...newCategory, description: e.target.value })
                }
                placeholder="Brief editorial scope..."
                className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div className="flex gap-2">
              <button
                type="submit"
                className="rounded-full bg-slate-900 px-5 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                {editingCat ? 'Save Category' : 'Add Category'}
              </button>
              {editingCat && (
                <button
                  type="button"
                  onClick={() => setEditingCat(null)}
                  className="rounded-full border border-stone-300 px-4 py-2 text-xs font-semibold text-slate-700"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="rounded-2xl border border-stone-200 bg-white p-6 lg:col-span-8">
            <h2 className="font-serif text-xl font-bold text-slate-900">
              Existing Categories ({categories.length})
            </h2>
            <div className="mt-4 divide-y divide-stone-100">
              {categories.map((cat) => (
                <div key={cat.id} className="flex items-center justify-between gap-4 py-3.5">
                  <div>
                    <p className="font-semibold text-slate-900">
                      {cat.name}{' '}
                      <span className="ml-2 rounded-full bg-stone-100 px-2 py-0.5 text-xs font-normal text-slate-500">
                        {cat.postCount} published
                      </span>
                    </p>
                    {cat.description && (
                      <p className="mt-0.5 text-xs text-slate-500">{cat.description}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingCat(cat)}
                      className="rounded-lg border border-stone-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-stone-50"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteCategory(cat.id)}
                      className="rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
