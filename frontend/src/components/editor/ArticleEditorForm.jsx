import { useEffect, useRef, useState } from 'react';
import DOMPurify from 'dompurify';
import {
  Clock,
  Eye,
  FileText,
  ImagePlus,
  Send,
  Tag as TagIcon,
  Trash2,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { blogService } from '../../services/blogService';
import {
  countWordsFromHtml,
  estimateReadingTime,
  extractApiError,
  resolveMediaUrl,
} from '../../utils/formatters';
import RichTextEditor from './RichTextEditor';

export default function ArticleEditorForm({
  initialData = null,
  mode = 'create',
  onSubmitPost,
}) {
  const coverInputRef = useRef(null);
  const [categories, setCategories] = useState([]);

  const [title, setTitle] = useState(initialData?.title || '');
  const [subtitle, setSubtitle] = useState(initialData?.subtitle || '');
  const [categoryId, setCategoryId] = useState(initialData?.categoryId || initialData?.category?.id || '');
  const [coverImage, setCoverImage] = useState(initialData?.coverImage || '');
  const [content, setContent] = useState(initialData?.content || '');
  const [tags, setTags] = useState(
    Array.isArray(initialData?.tags) ? initialData.tags.map((t) => t.name || t) : []
  );
  const [tagInput, setTagInput] = useState('');

  const [previewMode, setPreviewMode] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    blogService
      .getCategories()
      .then((cats) => {
        setCategories(cats);
        if (!categoryId && cats.length > 0 && !initialData) {
          setCategoryId(cats[0].id);
        }
      })
      .catch(() => {});
  }, []);

  const wordCount = countWordsFromHtml(content);
  const readingTime = estimateReadingTime(content);

  const handleCoverUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingCover(true);
    try {
      const data = await blogService.uploadImage(file, 'articles');
      setCoverImage(data.url);
      toast.success('Cover image uploaded.');
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to upload cover image.'));
    } finally {
      setUploadingCover(false);
      e.target.value = '';
    }
  };

  const addTag = (raw) => {
    const clean = raw.trim().replace(/^#/, '');
    if (!clean) return;
    if (tags.includes(clean)) {
      setTagInput('');
      return;
    }
    if (tags.length >= 10) {
      toast.error('Maximum 10 tags allowed.');
      return;
    }
    setTags([...tags, clean]);
    setTagInput('');
  };

  const handleTagKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addTag(tagInput);
    }
  };

  const handleSave = async (targetStatus) => {
    if (title.trim().length < 3) {
      toast.error('Please enter an article title (at least 3 characters).');
      return;
    }
    if (!categoryId) {
      toast.error('Please select a category.');
      return;
    }
    if (countWordsFromHtml(content) < 3) {
      toast.error('Please write some article content before saving.');
      return;
    }

    setSaving(true);
    try {
      await onSubmitPost({
        title: title.trim(),
        subtitle: subtitle.trim() || null,
        categoryId,
        coverImage: coverImage.trim() || null,
        content,
        tags,
        status: targetStatus,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Top Action Bar */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-stone-200 pb-5">
        <div>
          <h1 className="font-serif text-3xl font-bold text-slate-900">
            {mode === 'edit' ? 'Edit Article' : 'Write a New Story'}
          </h1>
          <div className="mt-1.5 flex items-center gap-4 text-xs font-medium text-slate-500">
            <span className="inline-flex items-center gap-1">
              <FileText className="h-3.5 w-3.5" />
              {wordCount} words
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              {readingTime} min read
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setPreviewMode((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-full border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-stone-50"
          >
            <Eye className="h-3.5 w-3.5" />
            {previewMode ? 'Back to Editor' : 'Preview'}
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave('DRAFT')}
            className="rounded-full border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 transition hover:bg-stone-50 disabled:opacity-50"
          >
            {mode === 'edit' && initialData?.status === 'PUBLISHED' ? 'Move to Draft' : 'Save Draft'}
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave('PUBLISHED')}
            className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-50"
          >
            <Send className="h-3.5 w-3.5" />
            {saving
              ? 'Saving...'
              : mode === 'edit' && initialData?.status === 'PUBLISHED'
                ? 'Publish Updates'
                : 'Publish Article'}
          </button>
        </div>
      </div>

      {previewMode ? (
        <div className="rounded-3xl border border-stone-200 bg-white p-8 sm:p-12">
          <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
            {categories.find((c) => c.id === categoryId)?.name || 'Category'}
          </span>
          <h2 className="mt-4 font-serif text-4xl font-bold text-slate-900">
            {title || 'Untitled Story'}
          </h2>
          {subtitle && <p className="mt-3 text-lg text-slate-600">{subtitle}</p>}
          {coverImage && (
            <img
              src={resolveMediaUrl(coverImage)}
              alt="Cover preview"
              className="mt-6 max-h-[420px] w-full rounded-2xl object-cover"
            />
          )}
          <div
            className="editorial-prose mt-8"
            dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(content) }}
          />
        </div>
      ) : (
        <div className="space-y-6">
          {/* Title & Subtitle */}
          <div className="rounded-2xl border border-stone-200 bg-white p-6 space-y-4">
            <div>
              <label htmlFor="article-title" className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
                Article Title *
              </label>
              <input
                id="article-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Write a clear, compelling headline..."
                className="mt-1.5 w-full border-0 border-b border-stone-200 pb-2 font-serif text-2xl font-bold text-slate-900 placeholder:text-slate-300 focus:border-indigo-600 focus:outline-none sm:text-3xl"
              />
            </div>

            <div>
              <label htmlFor="article-subtitle" className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
                Subtitle / Excerpt
              </label>
              <input
                id="article-subtitle"
                type="text"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                placeholder="A brief one-sentence summary for readers..."
                className="mt-1.5 w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {/* Metadata: Cover Image, Category, Tags */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-stone-200 bg-white p-6">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Cover Image
                </label>
                {coverImage && (
                  <button
                    type="button"
                    onClick={() => setCoverImage('')}
                    className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 hover:underline"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </button>
                )}
              </div>

              {coverImage ? (
                <img
                  src={resolveMediaUrl(coverImage)}
                  alt="Article cover"
                  className="mt-3 h-44 w-full rounded-xl border border-stone-200 object-cover"
                />
              ) : (
                <button
                  type="button"
                  disabled={uploadingCover}
                  onClick={() => coverInputRef.current?.click()}
                  className="mt-3 flex h-44 w-full flex-col items-center justify-center rounded-xl border-2 border-dashed border-stone-300 bg-stone-50 text-slate-500 transition hover:border-indigo-400 hover:bg-indigo-50/40"
                >
                  <ImagePlus className="h-7 w-7 text-slate-400" />
                  <span className="mt-2 text-xs font-semibold">
                    {uploadingCover ? 'Uploading cover image...' : 'Click to upload cover image'}
                  </span>
                  <span className="mt-1 text-[11px] text-slate-400">JPG, PNG, WEBP, GIF up to 5MB</span>
                </button>
              )}

              <input
                ref={coverInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={handleCoverUpload}
                className="hidden"
              />

              <input
                type="url"
                value={coverImage}
                onChange={(e) => setCoverImage(e.target.value)}
                placeholder="Or paste an external image URL (https://...)"
                className="mt-3 w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs text-slate-700 focus:border-indigo-500 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="rounded-2xl border border-stone-200 bg-white p-6 space-y-5">
              <div>
                <label htmlFor="article-category" className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Category *
                </label>
                <select
                  id="article-category"
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="mt-2 w-full rounded-xl border border-stone-300 bg-stone-50 px-3.5 py-2.5 text-sm text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none"
                >
                  <option value="">Select a category</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="article-tags" className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Tags (Press Enter or comma to add)
                </label>
                <div className="mt-2 flex items-center gap-2">
                  <div className="relative flex-1">
                    <TagIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="article-tags"
                      type="text"
                      value={tagInput}
                      onChange={(e) => setTagInput(e.target.value)}
                      onKeyDown={handleTagKeyDown}
                      placeholder="e.g. React, Architecture"
                      className="w-full rounded-xl border border-stone-300 bg-stone-50 py-2 pl-9 pr-3 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => addTag(tagInput)}
                    className="rounded-xl border border-stone-300 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-stone-50"
                  >
                    Add
                  </button>
                </div>

                {tags.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {tags.map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-800"
                      >
                        #{tag}
                        <button
                          type="button"
                          onClick={() => setTags(tags.filter((t) => t !== tag))}
                          className="rounded-full p-0.5 hover:bg-indigo-200"
                          aria-label={`Remove ${tag}`}
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Rich Text Editor */}
          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-500">
              Article Content *
            </label>
            <RichTextEditor value={content} onChange={setContent} />
          </div>
        </div>
      )}
    </div>
  );
}
