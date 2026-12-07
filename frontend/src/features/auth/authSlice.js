import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import api, { clearStoredToken, getStoredToken, setStoredToken } from '../../services/api';
import { extractApiError } from '../../utils/formatters';

export const fetchCurrentUser = createAsyncThunk('auth/me', async (_, { rejectWithValue }) => {
  const token = getStoredToken();
  if (!token) return null;
  try {
    const res = await api.get('/auth/me');
    return res.data.data.user;
  } catch (err) {
    clearStoredToken();
    return rejectWithValue(extractApiError(err, 'Session expired'));
  }
});

export const registerUser = createAsyncThunk(
  'auth/register',
  async (payload, { rejectWithValue }) => {
    try {
      const res = await api.post('/auth/register', payload);
      const { user, token } = res.data.data;
      setStoredToken(token, true);
      return user;
    } catch (err) {
      return rejectWithValue(extractApiError(err, 'Registration failed'));
    }
  }
);

export const loginUser = createAsyncThunk(
  'auth/login',
  async ({ identifier, password, rememberMe = true }, { rejectWithValue }) => {
    try {
      const res = await api.post('/auth/login', { identifier, password, rememberMe });
      const { user, token } = res.data.data;
      setStoredToken(token, rememberMe);
      return user;
    } catch (err) {
      return rejectWithValue(extractApiError(err, 'Login failed'));
    }
  }
);

export const logoutUser = createAsyncThunk('auth/logout', async () => {
  try {
    await api.post('/auth/logout');
  } catch {
    // Ignore network error on logout cleanup
  }
  clearStoredToken();
  return null;
});

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: null,
    initialized: false,
    loading: false,
    error: null,
  },
  reducers: {
    setUser(state, action) {
      state.user = action.payload;
    },
    clearAuthError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCurrentUser.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchCurrentUser.fulfilled, (state, action) => {
        state.loading = false;
        state.initialized = true;
        state.user = action.payload;
      })
      .addCase(fetchCurrentUser.rejected, (state) => {
        state.loading = false;
        state.initialized = true;
        state.user = null;
      })
      .addCase(registerUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.loading = false;
        state.initialized = true;
        state.user = action.payload;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.initialized = true;
        state.user = action.payload;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        state.loading = false;
        state.error = null;
      });
  },
});

export const { setUser, clearAuthError } = authSlice.actions;
export default authSlice.reducer;
