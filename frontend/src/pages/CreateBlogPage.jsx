import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { blogService } from '../services/blogService';
import { extractApiError } from '../utils/formatters';
import ArticleEditorForm from '../components/editor/ArticleEditorForm';

export default function CreateBlogPage() {
  const navigate = useNavigate();

  const handleCreate = async (payload) => {
    try {
      const post = await blogService.createPost(payload);
      if (post.status === 'PUBLISHED') {
        toast.success('Article published!');
        navigate(`/article/${post.slug}`);
      } else {
        toast.success('Draft saved to your dashboard.');
        navigate('/dashboard');
      }
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to save article.'));
    }
  };

  return <ArticleEditorForm mode="create" onSubmitPost={handleCreate} />;
}
