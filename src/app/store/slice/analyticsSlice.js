// src/store/slices/analyticsSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const API_BASE = 'https://customer-eg.pbr.com.ng/api';

// ── Start Session ───────────────────────────────────────────────
export const startSession = createAsyncThunk(
  'analytics/startSession',
  async ({ sessionId, userId, companyId }, { rejectWithValue }) => {
    try {
      const response = await axios.post(`${API_BASE}/analytics/session/start`, {
        sessionId,
        userId,
        companyId,
      });
      return response.data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || 'Failed to start session'
      );
    }
  }
);

// ── End Session ─────────────────────────────────────────────────
export const endSession = createAsyncThunk(
  'analytics/endSession',
  async ({ sessionId }, { rejectWithValue }) => {
    try {
      const response = await axios.post(`${API_BASE}/analytics/session/end`, {
        sessionId,
      });
      return response.data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || 'Failed to end session'
      );
    }
  }
);

// ── Track Page View ─────────────────────────────────────────────
export const trackPageView = createAsyncThunk(
  'analytics/trackPageView',
  async ({ page, userId, companyId }, { rejectWithValue }) => {
    try {
      const response = await axios.post(`${API_BASE}/analytics/page-view`, {
        page,
        userId,
        companyId,
      });
      return response.data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || 'Failed to track page view'
      );
    }
  }
);

// ── Track Page Time ─────────────────────────────────────────────
export const trackPageTime = createAsyncThunk(
  'analytics/trackPageTime',
  async ({ page, timeSpent, userId, companyId }, { rejectWithValue }) => {
    try {
      const response = await axios.post(`${API_BASE}/analytics/page-time`, {
        page,
        timeSpent,
        userId,
        companyId,
      });
      return response.data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || 'Failed to track page time'
      );
    }
  }
);

// ── Track Feature Usage ─────────────────────────────────────────
export const trackFeature = createAsyncThunk(
  'analytics/trackFeature',
  async ({ feature, userId, companyId }, { rejectWithValue }) => {
    try {
      const response = await axios.post(`${API_BASE}/analytics/feature`, {
        feature,
        userId,
        companyId,
      });
      return response.data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || 'Failed to track feature'
      );
    }
  }
);

// ── Track Custom Event ──────────────────────────────────────────
export const trackEvent = createAsyncThunk(
  'analytics/trackEvent',
  async ({ eventType, metadata = {}, userId, companyId }, { rejectWithValue }) => {
    try {
      const response = await axios.post(`${API_BASE}/analytics/event`, {
        eventType,
        metadata,
        userId,
        companyId,
      });
      return response.data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || 'Failed to track event'
      );
    }
  }
);

const initialState = {
  sessionId: null,
  loading: false,
  error: null,
};

const analyticsSlice = createSlice({
  name: 'analytics',
  initialState,
  reducers: {
    setSessionId: (state, action) => {
      state.sessionId = action.payload;
    },
    clearSession: (state) => {
      state.sessionId = null;
    },
  },
  extraReducers: (builder) => {
    // Start session
    builder.addCase(startSession.fulfilled, (state, action) => {
      state.loading = false;
    });
    builder.addCase(startSession.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload;
    });

    // End session
    builder.addCase(endSession.fulfilled, (state) => {
      state.loading = false;
      state.sessionId = null;
    });

    // Other actions just set loading/error (we don't store much state)
    ['trackPageView', 'trackPageTime', 'trackFeature', 'trackEvent'].forEach((action) => {
      builder
        .addCase(action.pending, (state) => {
          state.loading = true;
          state.error = null;
        })
        .addCase(action.fulfilled, (state) => {
          state.loading = false;
        })
        .addCase(action.rejected, (state, action) => {
          state.loading = false;
          state.error = action.payload;
        });
    });
  },
});

export const { setSessionId, clearSession } = analyticsSlice.actions;
export default analyticsSlice.reducer;