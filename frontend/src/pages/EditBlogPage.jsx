import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { blogService } from '../services/blogService';
import { useAuth } from '../hooks/useAuth';
import { extractApiError } from '../utils/formatters';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ArticleEditorForm from '../components/editor/ArticleEditorForm';

export default function EditBlogPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();

  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    blogService
      .getPost(id)
      .then((data) => {
        if (!active) return;
        const found = data.post;
        if (!isAdmin && found.author?.id !== user?.id) {
          toast.error('You are not authorized to edit this article.');
          navigate('/dashboard', { replace: true });
          return;
        }
        setPost(found);
      })
      .catch((err) => {
        if (!active) return;
        toast.error(extractApiError(err, 'Article not found.'));
        navigate('/dashboard', { replace: true });
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, user, isAdmin, navigate]);

  const handleUpdate = async (payload) => {
    try {
      const updated = await blogService.updatePost(post.id, payload);
      toast.success('Article updated successfully.');
      if (updated.status === 'PUBLISHED') {
        navigate(`/article/${updated.slug}`);
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to update article.'));
    }
  };

  if (loading) {
    return <LoadingSpinner fullScreen label="Loading editor..." />;
  }

  if (!post) return null;

  return <ArticleEditorForm mode="edit" initialData={post} onSubmitPost={handleUpdate} />;
}
