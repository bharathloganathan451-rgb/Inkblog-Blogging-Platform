import api from './api';

export const blogService = {
  // Posts
  getPosts: (params) => api.get('/posts', { params }).then((r) => r.data.data),
  getPost: (slugOrId) => api.get(`/posts/${slugOrId}`).then((r) => r.data.data),
  createPost: (payload) => api.post('/posts', payload).then((r) => r.data.data.post),
  updatePost: (id, payload) => api.put(`/posts/${id}`, payload).then((r) => r.data.data.post),
  deletePost: (id) => api.delete(`/posts/${id}`).then((r) => r.data),
  publishPost: (id) => api.patch(`/posts/${id}/publish`).then((r) => r.data.data.post),
  archivePost: (id) => api.patch(`/posts/${id}/archive`).then((r) => r.data.data.post),

  // Comments
  getComments: (postId, params) =>
    api.get(`/posts/${postId}/comments`, { params }).then((r) => r.data.data),
  addComment: (postId, payload) =>
    api.post(`/posts/${postId}/comments`, payload).then((r) => r.data.data),
  updateComment: (commentId, content) =>
    api.put(`/comments/${commentId}`, { content }).then((r) => r.data.data.comment),
  deleteComment: (commentId) => api.delete(`/comments/${commentId}`).then((r) => r.data.data),
  toggleCommentLike: (commentId) =>
    api.post(`/comments/${commentId}/like`).then((r) => r.data.data),

  // Categories & Tags
  getCategories: () => api.get('/categories').then((r) => r.data.data.categories),
  createCategory: (payload) => api.post('/categories', payload).then((r) => r.data.data.category),
  updateCategory: (id, payload) =>
    api.put(`/categories/${id}`, payload).then((r) => r.data.data.category),
  deleteCategory: (id) => api.delete(`/categories/${id}`).then((r) => r.data),
  getTags: () => api.get('/tags').then((r) => r.data.data.tags),

  // Users & Profiles
  getUserProfile: (username) => api.get(`/users/${username}`).then((r) => r.data.data),
  updateProfile: (payload) => api.put('/users/profile', payload).then((r) => r.data.data.user),
  changePassword: (payload) => api.put('/users/password', payload).then((r) => r.data),
  getMyPosts: (params) => api.get('/users/my-posts', { params }).then((r) => r.data.data.posts),

  // User Dashboard
  getDashboardStats: () => api.get('/dashboard/stats').then((r) => r.data.data),
  getMyArticles: (params) =>
    api.get('/dashboard/my-articles', { params }).then((r) => r.data.data.articles),
  getMyComments: () => api.get('/dashboard/my-comments').then((r) => r.data.data),

  // Admin
  getAdminDashboard: () => api.get('/admin/dashboard').then((r) => r.data.data),
  getAdminUsers: (params) => api.get('/admin/users', { params }).then((r) => r.data.data),
  updateAdminUser: (id, payload) =>
    api.patch(`/admin/users/${id}`, payload).then((r) => r.data.data.user),
  getAdminPosts: (params) => api.get('/admin/posts', { params }).then((r) => r.data.data),
  getAdminComments: (params) => api.get('/admin/comments', { params }).then((r) => r.data.data),

  // Uploads
  uploadImage: (file, folder = 'articles') => {
    const formData = new FormData();
    formData.append('image', file);
    return api
      .post(`/uploads/image?folder=${folder}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data.data);
  },
};
