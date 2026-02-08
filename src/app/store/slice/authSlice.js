// src/store/slices/authSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const API_BASE = 'https://customer-eg.pbr.com.ng/api';

/**
 * Login user with email and password
 */
export const loginUser = createAsyncThunk(
  'auth/loginUser',
  async ({ email, password }, { rejectWithValue }) => {
    try {
      const response = await axios.post(
        `${API_BASE}/users/login`,
        { email, password },
        {
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
        }
      );

      const { success, token, user } = response.data;

      if (!success || !token || !user) {
        throw new Error('Invalid login response');
      }

      // Store token and full user object in localStorage
      localStorage.setItem('authToken', token);
      localStorage.setItem('authUser', JSON.stringify(user));

      // Set global auth header
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;

      return {
        token,
        user: {
          _id: user._id,
          email: user.email,
          fullname: user.fullname,
          companyName: user.companyName,
          companyId: user.companyId,
          country: user.country,
          atcLevel: user.atcLevel || [],
          role: user.role,
          therapyAreas: user.therapyAreas || [],
          createdAt: user.createdAt,
          updatedAt: user.updatedAt,
        },
      };
    } catch (err) {
      if (err.response) {
        const { status, data } = err.response;
        if (status === 400) return rejectWithValue(data?.message || 'Missing email or password');
        if (status === 401) return rejectWithValue('Invalid credentials');
        if (data?.message) return rejectWithValue(data.message);
      }
      return rejectWithValue(err.message || 'Login failed');
    }
  }
);

const initialState = {
  user: null,
  token: null,
  isAuthenticated: false,
  loading: false,
  error: null,
  usersInCompany: [],
};

const authSlice = createSlice({
  name: 'auth',
  initialState,

  reducers: {
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      state.error = null;
      state.usersInCompany = [];
      localStorage.removeItem('authToken');
      localStorage.removeItem('authUser');
      delete axios.defaults.headers.common['Authorization'];
    },

    clearError: (state) => {
      state.error = null;
    },

    // Restore both token and user from localStorage on app start / page refresh
    restoreSession: (state) => {
      const token = localStorage.getItem('authToken');
      const userJson = localStorage.getItem('authUser');

      if (token && userJson) {
        try {
          const parsedUser = JSON.parse(userJson);
          state.token = token;
          state.user = {
            _id: parsedUser._id,
            email: parsedUser.email,
            fullname: parsedUser.fullname,
            companyName: parsedUser.companyName,
            companyId: parsedUser.companyId,
            country: parsedUser.country,
            atcLevel: parsedUser.atcLevel || [],
            role: parsedUser.role,
            therapyAreas: parsedUser.therapyAreas || [],
            createdAt: parsedUser.createdAt,
            updatedAt: parsedUser.updatedAt,
          };
          state.isAuthenticated = true;

          // Re-apply token to axios
          axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        } catch (e) {
          console.error('Failed to restore user from localStorage:', e);
          state.logout(); // clean up broken data
        }
      }
    },
  },

  extraReducers: (builder) => {
    // ── loginUser ───────────────────────────────────────────────
    builder
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.token = action.payload.token;
        state.user = action.payload.user;
        state.isAuthenticated = true;
        state.error = null;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Login failed';
        state.isAuthenticated = false;
      });
  },
});

export const { logout, clearError, restoreSession } = authSlice.actions;
export default authSlice.reducer;