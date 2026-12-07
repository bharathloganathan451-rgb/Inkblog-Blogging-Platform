import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import {
  Calendar,
  Camera,
  Edit3,
  Globe,
  KeyRound,
  MapPin,
  Trash2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { blogService } from '../services/blogService';
import { useAuth } from '../hooks/useAuth';
import { setUser } from '../features/auth/authSlice';
import { extractApiError, formatDate } from '../utils/formatters';
import Avatar from '../components/common/Avatar';
import ArticleCard from '../components/blog/ArticleCard';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';

export default function UserProfilePage() {
  const { username } = useParams();
  const dispatch = useDispatch();
  const { user: currentUser } = useAuth();
  const avatarInputRef = useRef(null);

  const targetUsername = username || currentUser?.username;
  const isOwner = Boolean(currentUser && currentUser.username === targetUsername);

  const [profileUser, setProfileUser] = useState(null);
  const [publishedPosts, setPublishedPosts] = useState([]);
  const [draftPosts, setDraftPosts] = useState([]);
  const [activeTab, setActiveTab] = useState('published');
  const [loading, setLoading] = useState(true);

  const [editingProfile, setEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({
    name: '',
    bio: '',
    avatar: '',
    location: '',
    website: '',
  });
  const [savingProfile, setSavingProfile] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [savingPassword, setSavingPassword] = useState(false);

  const loadProfile = async () => {
    if (!targetUsername) return;
    setLoading(true);
    try {
      const data = await blogService.getUserProfile(targetUsername);
      setProfileUser(data.user);
      setPublishedPosts(data.posts || []);
      setProfileForm({
        name: data.user.name || '',
        bio: data.user.profile?.bio || '',
        avatar: data.user.profile?.avatar || '',
        location: data.user.profile?.location || '',
        website: data.user.profile?.website || '',
      });

      if (currentUser && currentUser.username === targetUsername) {
        const drafts = await blogService.getMyPosts({ status: 'DRAFT' });
        setDraftPosts(drafts || []);
      } else {
        setDraftPosts([]);
      }
    } catch (err) {
      toast.error(extractApiError(err, 'Could not load profile.'));
      setProfileUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, [targetUsername, currentUser?.username]);

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingAvatar(true);
    try {
      const uploaded = await blogService.uploadImage(file, 'avatars');
      const updatedUser = await blogService.updateProfile({ avatar: uploaded.url });
      dispatch(setUser(updatedUser));
      setProfileForm((prev) => ({ ...prev, avatar: uploaded.url }));
      setProfileUser((prev) => ({ ...prev, profile: updatedUser.profile }));
      toast.success('Profile picture updated.');
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to upload avatar.'));
    } finally {
      setUploadingAvatar(false);
      e.target.value = '';
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const updatedUser = await blogService.updateProfile(profileForm);
      dispatch(setUser(updatedUser));
      setProfileUser((prev) => ({
        ...prev,
        name: updatedUser.name,
        profile: updatedUser.profile,
      }));
      setEditingProfile(false);
      toast.success('Profile updated successfully.');
    } catch (err) {
      toast.error(extractApiError(err, 'Could not update profile.'));
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (passwordForm.newPassword.length < 8) {
      toast.error('New password must be at least 8 characters.');
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error('New passwords do not match.');
      return;
    }
    setSavingPassword(true);
    try {
      await blogService.changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      toast.success('Password updated successfully.');
    } catch (err) {
      toast.error(extractApiError(err, 'Could not change password.'));
    } finally {
      setSavingPassword(false);
    }
  };

  const handleDeleteArticle = async (postId) => {
    if (!window.confirm('Delete this article permanently?')) return;
    try {
      await blogService.deletePost(postId);
      toast.success('Article deleted.');
      await loadProfile();
    } catch (err) {
      toast.error(extractApiError(err, 'Could not delete article.'));
    }
  };

  if (loading) {
    return <LoadingSpinner fullScreen label="Loading profile..." />;
  }

  if (!profileUser) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16">
        <EmptyState title="Profile not found" description="This user profile does not exist." />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Profile Header Card */}
      <div className="rounded-3xl border border-stone-200 bg-white p-6 sm:p-10">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <div className="relative w-fit">
              <Avatar src={profileUser.profile?.avatar} name={profileUser.name} size="xl" />
              {isOwner && (
                <>
                  <button
                    type="button"
                    disabled={uploadingAvatar}
                    onClick={() => avatarInputRef.current?.click()}
                    title="Update profile picture"
                    className="absolute bottom-0 right-0 flex h-8 w-8 items-center justify-center rounded-full border border-white bg-slate-900 text-white shadow hover:bg-indigo-700"
                  >
                    <Camera className="h-4 w-4" />
                  </button>
                  <input
                    ref={avatarInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    onChange={handleAvatarUpload}
                    className="hidden"
                  />
                </>
              )}
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="font-serif text-3xl font-bold text-slate-900">
                  {profileUser.name}
                </h1>
                {profileUser.role === 'ADMIN' && (
                  <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
                    Editor
                  </span>
                )}
              </div>
              <p className="text-sm font-medium text-slate-500">@{profileUser.username}</p>

              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-700">
                {profileUser.profile?.bio || 'Writer and contributor on INKBLOG.'}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" />
                  Joined {formatDate(profileUser.createdAt)}
                </span>
                {profileUser.profile?.location && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" />
                    {profileUser.profile.location}
                  </span>
                )}
                {profileUser.profile?.website && (
                  <a
                    href={profileUser.profile.website}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-indigo-700 hover:underline"
                  >
                    <Globe className="h-3.5 w-3.5" />
                    Website
                  </a>
                )}
                <span className="font-semibold text-slate-700">
                  {profileUser.publishedCount ?? publishedPosts.length} Published Articles
                </span>
              </div>
            </div>
          </div>

          {isOwner && (
            <button
              type="button"
              onClick={() => setEditingProfile((v) => !v)}
              className="inline-flex shrink-0 items-center gap-2 rounded-full border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-stone-50"
            >
              <Edit3 className="h-3.5 w-3.5" />
              {editingProfile ? 'Close Editor' : 'Edit Profile'}
            </button>
          )}
        </div>

        {/* Inline Edit Profile & Change Password Drawer */}
        {isOwner && editingProfile && (
          <div className="mt-8 grid grid-cols-1 gap-8 border-t border-stone-200 pt-8 lg:grid-cols-2">
            <form onSubmit={handleSaveProfile} className="space-y-4">
              <h2 className="font-serif text-xl font-bold text-slate-900">Profile Details</h2>
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={profileForm.name}
                  onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500">
                  Biography
                </label>
                <textarea
                  rows={3}
                  value={profileForm.bio}
                  onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-500">
                    Location
                  </label>
                  <input
                    type="text"
                    value={profileForm.location}
                    onChange={(e) => setProfileForm({ ...profileForm, location: e.target.value })}
                    placeholder="City, Country"
                    className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-500">
                    Website URL
                  </label>
                  <input
                    type="url"
                    value={profileForm.website}
                    onChange={(e) => setProfileForm({ ...profileForm, website: e.target.value })}
                    placeholder="https://..."
                    className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={savingProfile}
                className="rounded-full bg-slate-900 px-5 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                {savingProfile ? 'Saving...' : 'Save Profile Changes'}
              </button>
            </form>

            <form onSubmit={handlePasswordChange} className="space-y-4">
              <div className="flex items-center gap-2">
                <KeyRound className="h-4 w-4 text-indigo-700" />
                <h2 className="font-serif text-xl font-bold text-slate-900">Change Password</h2>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500">
                  Current Password
                </label>
                <input
                  type="password"
                  required
                  value={passwordForm.currentPassword}
                  onChange={(e) =>
                    setPasswordForm({ ...passwordForm, currentPassword: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500">
                  New Password
                </label>
                <input
                  type="password"
                  required
                  value={passwordForm.newPassword}
                  onChange={(e) =>
                    setPasswordForm({ ...passwordForm, newPassword: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  required
                  value={passwordForm.confirmPassword}
                  onChange={(e) =>
                    setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={savingPassword}
                className="rounded-full border border-slate-900 px-5 py-2 text-xs font-semibold text-slate-900 hover:bg-slate-900 hover:text-white disabled:opacity-50"
              >
                {savingPassword ? 'Updating...' : 'Update Password'}
              </button>
            </form>
          </div>
        )}
      </div>

      {/* Tabs for Published & Drafts */}
      <div className="mt-10 flex items-center gap-6 border-b border-stone-200">
        <button
          type="button"
          onClick={() => setActiveTab('published')}
          className={`border-b-2 pb-3 text-sm font-semibold transition ${
            activeTab === 'published'
              ? 'border-slate-900 text-slate-900'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          Published Articles ({publishedPosts.length})
        </button>
        {isOwner && (
          <button
            type="button"
            onClick={() => setActiveTab('drafts')}
            className={`border-b-2 pb-3 text-sm font-semibold transition ${
              activeTab === 'drafts'
                ? 'border-slate-900 text-slate-900'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            Drafts ({draftPosts.length})
          </button>
        )}
      </div>

      <div className="mt-8">
        {activeTab === 'published' ? (
          publishedPosts.length === 0 ? (
            <EmptyState
              title="No published articles yet"
              description={
                isOwner
                  ? 'Write and publish your first story to share it with the community.'
                  : 'This author has not published any stories yet.'
              }
            />
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {publishedPosts.map((post) => (
                <div key={post.id} className="flex flex-col gap-2">
                  <ArticleCard post={post} />
                  {isOwner && (
                    <div className="flex justify-end gap-2 px-1">
                      <Link
                        to={`/edit/${post.id}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-stone-200 bg-white px-3 py-1 text-xs font-medium text-slate-700 hover:bg-stone-50"
                      >
                        <Edit3 className="h-3 w-3" />
                        Edit
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleDeleteArticle(post.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-white px-3 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="h-3 w-3" />
                        Delete
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )
        ) : draftPosts.length === 0 ? (
          <EmptyState
            title="No drafts saved"
            description="Your unfinished stories and saved drafts will appear here."
          />
        ) : (
          <div className="space-y-4">
            {draftPosts.map((draft) => (
              <div
                key={draft.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-stone-200 bg-white p-5 sm:flex-row sm:items-center"
              >
                <div>
                  <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
                    DRAFT
                  </span>
                  <h3 className="mt-2 font-serif text-xl font-bold text-slate-900">
                    {draft.title}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    Last updated {formatDate(draft.updatedAt)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Link
                    to={`/edit/${draft.id}`}
                    className="rounded-full bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                  >
                    Continue Writing
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleDeleteArticle(draft.id)}
                    className="rounded-full border border-rose-200 px-4 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
