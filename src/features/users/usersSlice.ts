import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { axiosClient, extractErrorMessage } from '../../api/axiosClient';
import { ApiSuccessEnvelope, GlobalRole, PaginationMeta, User } from '../../types';

interface UsersState {
  profile: User | null;
  profileStatus: 'idle' | 'loading' | 'succeeded' | 'failed';
  profileError: string | null;

  updateProfileStatus: 'idle' | 'loading' | 'succeeded' | 'failed';
  updateProfileError: string | null;

  changePasswordStatus: 'idle' | 'loading' | 'succeeded' | 'failed';
  changePasswordError: string | null;

  items: User[];
  meta: PaginationMeta | null;
  listStatus: 'idle' | 'loading' | 'succeeded' | 'failed';
  listError: string | null;

  current: User | null;
  currentStatus: 'idle' | 'loading' | 'succeeded' | 'failed';
  currentError: string | null;

  updateRoleStatus: 'idle' | 'loading' | 'succeeded' | 'failed';
  updateRoleError: string | null;

  deactivateStatus: 'idle' | 'loading' | 'succeeded' | 'failed';
  deactivateError: string | null;
}

const initialState: UsersState = {
  profile: null,
  profileStatus: 'idle',
  profileError: null,

  updateProfileStatus: 'idle',
  updateProfileError: null,

  changePasswordStatus: 'idle',
  changePasswordError: null,

  items: [],
  meta: null,
  listStatus: 'idle',
  listError: null,

  current: null,
  currentStatus: 'idle',
  currentError: null,

  updateRoleStatus: 'idle',
  updateRoleError: null,

  deactivateStatus: 'idle',
  deactivateError: null,
};

// GET /users/me
export const fetchMyProfile = createAsyncThunk<User, void, { rejectValue: string }>(
  'users/fetchMyProfile',
  async (_, { rejectWithValue }) => {
    try {
      const res = await axiosClient.get<ApiSuccessEnvelope<{ user: User }>>('/users/me');
      return res.data.data.user;
    } catch (error) {
      return rejectWithValue(extractErrorMessage(error, 'Could not load your profile.'));
    }
  }
);

// PATCH /users/me
export const updateMyProfile = createAsyncThunk<
  User,
  { fullName?: string; avatarUrl?: string },
  { rejectValue: string }
>('users/updateMyProfile', async (payload, { rejectWithValue }) => {
  try {
    const res = await axiosClient.patch<ApiSuccessEnvelope<{ user: User }>>('/users/me', payload);
    return res.data.data.user;
  } catch (error) {
    return rejectWithValue(extractErrorMessage(error, 'Could not update your profile.'));
  }
});

// PATCH /users/me/password
export const changeMyPassword = createAsyncThunk<
  void,
  { currentPassword: string; newPassword: string },
  { rejectValue: string }
>('users/changeMyPassword', async (payload, { rejectWithValue }) => {
  try {
    await axiosClient.patch('/users/me/password', payload);
  } catch (error) {
    return rejectWithValue(extractErrorMessage(error, 'Could not change your password.'));
  }
});

// GET /users (admin only)
export const fetchUsers = createAsyncThunk<
  { data: User[]; meta: PaginationMeta },
  { page?: number; limit?: number; search?: string } | undefined,
  { rejectValue: string }
>('users/fetchAll', async (params, { rejectWithValue }) => {
  try {
    const res = await axiosClient.get<ApiSuccessEnvelope<User[]>>('/users', {
      params: { page: params?.page ?? 1, limit: params?.limit ?? 20, search: params?.search || undefined },
    });
    return { data: res.data.data, meta: res.data.meta as PaginationMeta };
  } catch (error) {
    return rejectWithValue(extractErrorMessage(error, 'Could not load users.'));
  }
});

// GET /users/:id (admin only)
export const fetchUserById = createAsyncThunk<User, string, { rejectValue: string }>(
  'users/fetchById',
  async (id, { rejectWithValue }) => {
    try {
      const res = await axiosClient.get<ApiSuccessEnvelope<{ user: User }>>(`/users/${id}`);
      return res.data.data.user;
    } catch (error) {
      return rejectWithValue(extractErrorMessage(error, 'Could not load this user.'));
    }
  }
);

// PATCH /users/:id/role (admin only)
export const updateUserRole = createAsyncThunk<
  User,
  { id: string; globalRole: GlobalRole },
  { rejectValue: string }
>('users/updateRole', async ({ id, globalRole }, { rejectWithValue }) => {
  try {
    const res = await axiosClient.patch<ApiSuccessEnvelope<{ user: User }>>(`/users/${id}/role`, {
      globalRole,
    });
    return res.data.data.user;
  } catch (error) {
    return rejectWithValue(extractErrorMessage(error, "Could not update this user's role."));
  }
});

// DELETE /users/:id (admin only, deactivates the user)
export const deactivateUser = createAsyncThunk<{ id: string }, string, { rejectValue: string }>(
  'users/deactivate',
  async (id, { rejectWithValue }) => {
    try {
      await axiosClient.delete(`/users/${id}`);
      return { id };
    } catch (error) {
      return rejectWithValue(extractErrorMessage(error, 'Could not deactivate this user.'));
    }
  }
);

const usersSlice = createSlice({
  name: 'users',
  initialState,
  reducers: {
    clearProfileError(state) {
      state.profileError = null;
      state.profileStatus = 'idle';
    },
    clearUpdateProfileError(state) {
      state.updateProfileError = null;
      state.updateProfileStatus = 'idle';
    },
    clearChangePasswordStatus(state) {
      state.changePasswordError = null;
      state.changePasswordStatus = 'idle';
    },
    clearCurrentUser(state) {
      state.current = null;
      state.currentStatus = 'idle';
      state.currentError = null;
    },
    clearUpdateRoleError(state) {
      state.updateRoleError = null;
      state.updateRoleStatus = 'idle';
    },
    clearDeactivateError(state) {
      state.deactivateError = null;
      state.deactivateStatus = 'idle';
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMyProfile.pending, (state) => {
        state.profileStatus = 'loading';
        state.profileError = null;
      })
      .addCase(fetchMyProfile.fulfilled, (state, action: PayloadAction<User>) => {
        state.profileStatus = 'succeeded';
        state.profile = action.payload;
      })
      .addCase(fetchMyProfile.rejected, (state, action) => {
        state.profileStatus = 'failed';
        state.profileError = action.payload ?? 'Could not load your profile.';
      })

      .addCase(updateMyProfile.pending, (state) => {
        state.updateProfileStatus = 'loading';
        state.updateProfileError = null;
      })
      .addCase(updateMyProfile.fulfilled, (state, action: PayloadAction<User>) => {
        state.updateProfileStatus = 'succeeded';
        state.profile = action.payload;
      })
      .addCase(updateMyProfile.rejected, (state, action) => {
        state.updateProfileStatus = 'failed';
        state.updateProfileError = action.payload ?? 'Could not update your profile.';
      })

      .addCase(changeMyPassword.pending, (state) => {
        state.changePasswordStatus = 'loading';
        state.changePasswordError = null;
      })
      .addCase(changeMyPassword.fulfilled, (state) => {
        state.changePasswordStatus = 'succeeded';
      })
      .addCase(changeMyPassword.rejected, (state, action) => {
        state.changePasswordStatus = 'failed';
        state.changePasswordError = action.payload ?? 'Could not change your password.';
      })

      .addCase(fetchUsers.pending, (state) => {
        state.listStatus = 'loading';
        state.listError = null;
      })
      .addCase(fetchUsers.fulfilled, (state, action: PayloadAction<{ data: User[]; meta: PaginationMeta }>) => {
        state.listStatus = 'succeeded';
        state.items = action.payload.data;
        state.meta = action.payload.meta;
      })
      .addCase(fetchUsers.rejected, (state, action) => {
        state.listStatus = 'failed';
        state.listError = action.payload ?? 'Could not load users.';
      })

      .addCase(fetchUserById.pending, (state) => {
        state.currentStatus = 'loading';
        state.currentError = null;
      })
      .addCase(fetchUserById.fulfilled, (state, action: PayloadAction<User>) => {
        state.currentStatus = 'succeeded';
        state.current = action.payload;
      })
      .addCase(fetchUserById.rejected, (state, action) => {
        state.currentStatus = 'failed';
        state.currentError = action.payload ?? 'Could not load this user.';
      })

      .addCase(updateUserRole.pending, (state) => {
        state.updateRoleStatus = 'loading';
        state.updateRoleError = null;
      })
      .addCase(updateUserRole.fulfilled, (state, action: PayloadAction<User>) => {
        state.updateRoleStatus = 'succeeded';
        state.items = state.items.map((u) => (u.id === action.payload.id ? action.payload : u));
        if (state.current?.id === action.payload.id) {
          state.current = action.payload;
        }
      })
      .addCase(updateUserRole.rejected, (state, action) => {
        state.updateRoleStatus = 'failed';
        state.updateRoleError = action.payload ?? "Could not update this user's role.";
      })

      .addCase(deactivateUser.pending, (state) => {
        state.deactivateStatus = 'loading';
        state.deactivateError = null;
      })
      .addCase(deactivateUser.fulfilled, (state, action: PayloadAction<{ id: string }>) => {
        state.deactivateStatus = 'succeeded';
        state.items = state.items.map((u) =>
          u.id === action.payload.id ? { ...u, isActive: false } : u
        );
      })
      .addCase(deactivateUser.rejected, (state, action) => {
        state.deactivateStatus = 'failed';
        state.deactivateError = action.payload ?? 'Could not deactivate this user.';
      });
  },
});

export const {
  clearProfileError,
  clearUpdateProfileError,
  clearChangePasswordStatus,
  clearCurrentUser,
  clearUpdateRoleError,
  clearDeactivateError,
} = usersSlice.actions;
export default usersSlice.reducer;
