import { useSelector } from 'react-redux';

export function useAuth() {
  const { user, initialized, loading, error } = useSelector((state) => state.auth);
  return {
    user,
    isAuthenticated: Boolean(user),
    isAdmin: user?.role === 'ADMIN',
    initialized,
    loading,
    error,
  };
}
