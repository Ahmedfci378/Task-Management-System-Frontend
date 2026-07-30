import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { axiosClient, extractErrorMessage } from '../../api/axiosClient';
import { ApiSuccessEnvelope, PaginationMeta, Project, ProjectMember } from '../../types';

interface ProjectsState {
  items: Project[];
  meta: PaginationMeta | null;
  listStatus: 'idle' | 'loading' | 'succeeded' | 'failed';
  listError: string | null;

  current: Project | null;
  currentStatus: 'idle' | 'loading' | 'succeeded' | 'failed';
  currentError: string | null;

  members: ProjectMember[];
  membersStatus: 'idle' | 'loading' | 'succeeded' | 'failed';

  createStatus: 'idle' | 'loading' | 'succeeded' | 'failed';
  createError: string | null;

  updateStatus: 'idle' | 'loading' | 'succeeded' | 'failed';
  updateError: string | null;

  archiveStatus: 'idle' | 'loading' | 'succeeded' | 'failed';
  archiveError: string | null;

  transferStatus: 'idle' | 'loading' | 'succeeded' | 'failed';
  transferError: string | null;
}

const initialState: ProjectsState = {
  items: [],
  meta: null,
  listStatus: 'idle',
  listError: null,

  current: null,
  currentStatus: 'idle',
  currentError: null,

  members: [],
  membersStatus: 'idle',

  createStatus: 'idle',
  createError: null,

  updateStatus: 'idle',
  updateError: null,

  archiveStatus: 'idle',
  archiveError: null,

  transferStatus: 'idle',
  transferError: null,
};

export const fetchProjects = createAsyncThunk<
  { data: Project[]; meta: PaginationMeta },
  { page?: number; search?: string } | undefined,
  { rejectValue: string }
>('projects/fetchAll', async (params, { rejectWithValue }) => {
  try {
    const res = await axiosClient.get<ApiSuccessEnvelope<Project[]>>('/projects', {
      params: { page: params?.page ?? 1, limit: 20, search: params?.search || undefined },
    });
    return { data: res.data.data, meta: res.data.meta as PaginationMeta };
  } catch (error) {
    return rejectWithValue(extractErrorMessage(error, 'Could not load projects.'));
  }
});

export const fetchProjectById = createAsyncThunk<Project, string, { rejectValue: string }>(
  'projects/fetchById',
  async (projectId, { rejectWithValue }) => {
    try {
      const res = await axiosClient.get<ApiSuccessEnvelope<{ project: Project }>>(`/projects/${projectId}`);
      return res.data.data.project;
    } catch (error) {
      return rejectWithValue(extractErrorMessage(error, 'Could not load this project.'));
    }
  }
);

export const fetchProjectMembers = createAsyncThunk<ProjectMember[], string, { rejectValue: string }>(
  'projects/fetchMembers',
  async (projectId, { rejectWithValue }) => {
    try {
      const res = await axiosClient.get<ApiSuccessEnvelope<ProjectMember[]>>(`/projects/${projectId}/members`);
      return res.data.data;
    } catch (error) {
      return rejectWithValue(extractErrorMessage(error, 'Could not load project members.'));
    }
  }
);

export const createProject = createAsyncThunk<
  Project,
  { name: string; description?: string },
  { rejectValue: string }
>('projects/create', async (payload, { rejectWithValue }) => {
  try {
    const res = await axiosClient.post<ApiSuccessEnvelope<{ project: Project }>>('/projects', payload);
    return res.data.data.project;
  } catch (error) {
    return rejectWithValue(extractErrorMessage(error, 'Could not create the project.'));
  }
});

export const updateProject = createAsyncThunk<
  Project,
  { projectId: string; name?: string; description?: string; status?: Project['status'] },
  { rejectValue: string }
>('projects/update', async ({ projectId, ...payload }, { rejectWithValue }) => {
  try {
    const res = await axiosClient.patch<ApiSuccessEnvelope<{ project: Project }>>(
      `/projects/${projectId}`,
      payload
    );
    return res.data.data.project;
  } catch (error) {
    return rejectWithValue(extractErrorMessage(error, 'Could not update the project.'));
  }
});

export const archiveProject = createAsyncThunk<{ projectId: string }, string, { rejectValue: string }>(
  'projects/archive',
  async (projectId, { rejectWithValue }) => {
    try {
      await axiosClient.delete(`/projects/${projectId}`);
      return { projectId };
    } catch (error) {
      return rejectWithValue(extractErrorMessage(error, 'Could not archive the project.'));
    }
  }
);

export const transferProjectOwnership = createAsyncThunk<
  Project,
  { projectId: string; newOwnerId: string },
  { rejectValue: string }
>('projects/transferOwnership', async ({ projectId, newOwnerId }, { rejectWithValue }) => {
  try {
    const res = await axiosClient.post<ApiSuccessEnvelope<{ project: Project }>>(
      `/projects/${projectId}/transfer-ownership`,
      { newOwnerId }
    );
    return res.data.data.project;
  } catch (error) {
    return rejectWithValue(extractErrorMessage(error, 'Could not transfer project ownership.'));
  }
});

const projectsSlice = createSlice({
  name: 'projects',
  initialState,
  reducers: {
    clearCurrentProject(state) {
      state.current = null;
      state.currentStatus = 'idle';
      state.currentError = null;
      state.members = [];
    },
    clearCreateError(state) {
      state.createError = null;
      state.createStatus = 'idle';
    },
    clearUpdateError(state) {
      state.updateError = null;
      state.updateStatus = 'idle';
    },
    clearArchiveError(state) {
      state.archiveError = null;
      state.archiveStatus = 'idle';
    },
    clearTransferError(state) {
      state.transferError = null;
      state.transferStatus = 'idle';
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProjects.pending, (state) => {
        state.listStatus = 'loading';
        state.listError = null;
      })
      .addCase(fetchProjects.fulfilled, (state, action: PayloadAction<{ data: Project[]; meta: PaginationMeta }>) => {
        state.listStatus = 'succeeded';
        state.items = action.payload.data;
        state.meta = action.payload.meta;
      })
      .addCase(fetchProjects.rejected, (state, action) => {
        state.listStatus = 'failed';
        state.listError = action.payload ?? 'Could not load projects.';
      })

      .addCase(fetchProjectById.pending, (state) => {
        state.currentStatus = 'loading';
        state.currentError = null;
      })
      .addCase(fetchProjectById.fulfilled, (state, action: PayloadAction<Project>) => {
        state.currentStatus = 'succeeded';
        state.current = action.payload;
      })
      .addCase(fetchProjectById.rejected, (state, action) => {
        state.currentStatus = 'failed';
        state.currentError = action.payload ?? 'Could not load this project.';
      })

      .addCase(fetchProjectMembers.pending, (state) => {
        state.membersStatus = 'loading';
      })
      .addCase(fetchProjectMembers.fulfilled, (state, action: PayloadAction<ProjectMember[]>) => {
        state.membersStatus = 'succeeded';
        state.members = action.payload;
      })
      .addCase(fetchProjectMembers.rejected, (state) => {
        state.membersStatus = 'failed';
      })

      .addCase(createProject.pending, (state) => {
        state.createStatus = 'loading';
        state.createError = null;
      })
      .addCase(createProject.fulfilled, (state, action: PayloadAction<Project>) => {
        state.createStatus = 'succeeded';
        state.items = [action.payload, ...state.items];
      })
      .addCase(createProject.rejected, (state, action) => {
        state.createStatus = 'failed';
        state.createError = action.payload ?? 'Could not create the project.';
      })

      .addCase(updateProject.pending, (state) => {
        state.updateStatus = 'loading';
        state.updateError = null;
      })
      .addCase(updateProject.fulfilled, (state, action: PayloadAction<Project>) => {
        state.updateStatus = 'succeeded';
        state.items = state.items.map((p) => (p.id === action.payload.id ? action.payload : p));
        if (state.current?.id === action.payload.id) {
          state.current = action.payload;
        }
      })
      .addCase(updateProject.rejected, (state, action) => {
        state.updateStatus = 'failed';
        state.updateError = action.payload ?? 'Could not update the project.';
      })

      .addCase(archiveProject.pending, (state) => {
        state.archiveStatus = 'loading';
        state.archiveError = null;
      })
      .addCase(archiveProject.fulfilled, (state, action: PayloadAction<{ projectId: string }>) => {
        state.archiveStatus = 'succeeded';
        state.items = state.items.filter((p) => p.id !== action.payload.projectId);
        if (state.current && state.current.id === action.payload.projectId) {
          state.current.status = 'ARCHIVED';
        }
      })
      .addCase(archiveProject.rejected, (state, action) => {
        state.archiveStatus = 'failed';
        state.archiveError = action.payload ?? 'Could not archive the project.';
      })

      .addCase(transferProjectOwnership.pending, (state) => {
        state.transferStatus = 'loading';
        state.transferError = null;
      })
      .addCase(transferProjectOwnership.fulfilled, (state, action: PayloadAction<Project>) => {
        state.transferStatus = 'succeeded';
        state.items = state.items.map((p) => (p.id === action.payload.id ? action.payload : p));
        if (state.current?.id === action.payload.id) {
          state.current = action.payload;
        }
      })
      .addCase(transferProjectOwnership.rejected, (state, action) => {
        state.transferStatus = 'failed';
        state.transferError = action.payload ?? 'Could not transfer project ownership.';
      });
  },
});

export const { clearCurrentProject, clearCreateError, clearUpdateError, clearArchiveError, clearTransferError } =
  projectsSlice.actions;
export default projectsSlice.reducer;
