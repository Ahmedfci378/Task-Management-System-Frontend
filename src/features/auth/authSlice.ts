import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { axiosClient, extractErrorMessage } from '../../api/axiosClient';
import { setAccessToken } from '../../api/tokenManager';
import { ApiSuccessEnvelope, User } from '../../types';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  bootstrapped: boolean; // whether the initial "restore session" attempt has completed
  error: string | null;
}

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  status: 'idle',
  bootstrapped: false,
  error: null,
};

interface AuthResponseData {
  user: User;
  accessToken: string;
}

export const registerUser = createAsyncThunk<
  AuthResponseData,
  { email: string; password: string; fullName: string },
  { rejectValue: string }
>('auth/register', async (payload, { rejectWithValue }) => {
  try {
    const res = await axiosClient.post<ApiSuccessEnvelope<AuthResponseData>>('/auth/register', payload);
    return res.data.data;
  } catch (error) {
    return rejectWithValue(extractErrorMessage(error, 'Could not create your account.'));
  }
});

export const loginUser = createAsyncThunk<
  AuthResponseData,
  { email: string; password: string },
  { rejectValue: string }
>('auth/login', async (payload, { rejectWithValue }) => {
  try {
    const res = await axiosClient.post<ApiSuccessEnvelope<AuthResponseData>>('/auth/login', payload);
    return res.data.data;
  } catch (error) {
    return rejectWithValue(extractErrorMessage(error, 'Invalid email or password.'));
  }
});

/**
 * Attempts to restore a session on initial app load by exchanging the
 * httpOnly refresh cookie (if present) for a fresh access token, then
 * fetching the current user. Fails silently (no error surfaced to the UI)
 * since "not logged in yet" is an entirely normal state on first visit.
 */
export const restoreSession = createAsyncThunk<AuthResponseData | null>(
  'auth/restoreSession',
  async () => {
    try {
      const refreshRes = await axiosClient.post<ApiSuccessEnvelope<{ accessToken: string }>>('/auth/refresh');
      const accessToken = refreshRes.data.data.accessToken;
      setAccessToken(accessToken);

      const meRes = await axiosClient.get<ApiSuccessEnvelope<{ user: User }>>('/auth/me');
      return { user: meRes.data.data.user, accessToken };
    } catch {
      setAccessToken(null);
      return null;
    }
  }
);

export const logoutUser = createAsyncThunk('auth/logout', async () => {
  try {
    await axiosClient.post('/auth/logout');
  } catch {
    // Even if the network call fails, we still clear local state below.
  }
});

/**
 * Revokes all active sessions (refresh tokens) for the current user via
 * POST /auth/logout-all, then clears local credentials the same way a
 * normal logout does.
 */
export const logoutAllUser = createAsyncThunk('auth/logoutAll', async () => {
  try {
    await axiosClient.post('/auth/logout-all');
  } catch {
    // Even if the network call fails, we still clear local state below.
  }
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearCredentials(state) {
      state.user = null;
      state.isAuthenticated = false;
      setAccessToken(null);
    },
    clearAuthError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(registerUser.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action: PayloadAction<AuthResponseData>) => {
        state.status = 'succeeded';
        state.user = action.payload.user;
        state.isAuthenticated = true;
        setAccessToken(action.payload.accessToken);
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload ?? 'Registration failed';
      })

      .addCase(loginUser.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action: PayloadAction<AuthResponseData>) => {
        state.status = 'succeeded';
        state.user = action.payload.user;
        state.isAuthenticated = true;
        setAccessToken(action.payload.accessToken);
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload ?? 'Login failed';
      })

      .addCase(restoreSession.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(restoreSession.fulfilled, (state, action) => {
        state.status = 'idle';
        state.bootstrapped = true;
        if (action.payload) {
          state.user = action.payload.user;
          state.isAuthenticated = true;
        } else {
          state.user = null;
          state.isAuthenticated = false;
        }
      })
      .addCase(restoreSession.rejected, (state) => {
        state.status = 'idle';
        state.bootstrapped = true;
        state.user = null;
        state.isAuthenticated = false;
      })

      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        state.isAuthenticated = false;
        state.status = 'idle';
        setAccessToken(null);
      })

      .addCase(logoutAllUser.fulfilled, (state) => {
        state.user = null;
        state.isAuthenticated = false;
        state.status = 'idle';
        setAccessToken(null);
      });
  },
});

export const { clearCredentials, clearAuthError } = authSlice.actions;
export default authSlice.reducer;
