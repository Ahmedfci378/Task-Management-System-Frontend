import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { axiosClient, extractErrorMessage } from '../../api/axiosClient';
import { ApiSuccessEnvelope, Task, TaskFilters, TaskPriority, TaskStatus } from '../../types';

interface TasksState {
  items: Task[];
  listStatus: 'idle' | 'loading' | 'succeeded' | 'failed';
  listError: string | null;

  filters: TaskFilters;

  mutationStatus: 'idle' | 'loading' | 'succeeded' | 'failed';
  mutationError: string | null;

  conflictTaskId: string | null; // set when a 409 optimistic-concurrency conflict occurs

  myTasks: Task[];
  myTasksStatus: 'idle' | 'loading' | 'succeeded' | 'failed';
  myTasksError: string | null;

  current: Task | null;
  currentStatus: 'idle' | 'loading' | 'succeeded' | 'failed';
  currentError: string | null;

  reorderStatus: 'idle' | 'loading' | 'succeeded' | 'failed';
  reorderError: string | null;
}

const initialState: TasksState = {
  items: [],
  listStatus: 'idle',
  listError: null,
  filters: { status: '', priority: '', assigneeId: '', search: '' },
  mutationStatus: 'idle',
  mutationError: null,
  conflictTaskId: null,

  myTasks: [],
  myTasksStatus: 'idle',
  myTasksError: null,

  current: null,
  currentStatus: 'idle',
  currentError: null,

  reorderStatus: 'idle',
  reorderError: null,
};

export const fetchTasks = createAsyncThunk<
  Task[],
  { projectId: string; filters?: TaskFilters },
  { rejectValue: string }
>('tasks/fetchAll', async ({ projectId, filters }, { rejectWithValue }) => {
  try {
    const res = await axiosClient.get<ApiSuccessEnvelope<Task[]>>(`/projects/${projectId}/tasks`, {
      params: {
        status: filters?.status || undefined,
        priority: filters?.priority || undefined,
        assigneeId: filters?.assigneeId || undefined,
        search: filters?.search || undefined,
        limit: 100,
        sort: 'position',
      },
    });
    return res.data.data;
  } catch (error) {
    return rejectWithValue(extractErrorMessage(error, 'Could not load tasks.'));
  }
});

export const createTask = createAsyncThunk<
  Task,
  {
    projectId: string;
    title: string;
    description?: string;
    priority?: TaskPriority;
    assigneeId?: string;
    dueDate?: string;
  },
  { rejectValue: string }
>('tasks/create', async ({ projectId, ...payload }, { rejectWithValue }) => {
  try {
    const res = await axiosClient.post<ApiSuccessEnvelope<{ task: Task }>>(
      `/projects/${projectId}/tasks`,
      payload
    );
    return res.data.data.task;
  } catch (error) {
    return rejectWithValue(extractErrorMessage(error, 'Could not create the task.'));
  }
});

export const updateTask = createAsyncThunk<
  Task,
  {
    taskId: string;
    version: number;
    title?: string;
    description?: string;
    status?: TaskStatus;
    priority?: TaskPriority;
    assigneeId?: string | null;
    dueDate?: string | null;
  },
  { rejectValue: { message: string; conflict: boolean; taskId: string } }
>('tasks/update', async ({ taskId, ...payload }, { rejectWithValue }) => {
  try {
    const res = await axiosClient.patch<ApiSuccessEnvelope<{ task: Task }>>(`/tasks/${taskId}`, payload);
    return res.data.data.task;
  } catch (error) {
    const isConflict = (error as { response?: { status?: number } })?.response?.status === 409;
    return rejectWithValue({
      message: extractErrorMessage(
        error,
        isConflict
          ? 'This task changed since you loaded it. Reload to see the latest version.'
          : 'Could not update the task.'
      ),
      conflict: isConflict,
      taskId,
    });
  }
});

export const deleteTask = createAsyncThunk<string, string, { rejectValue: string }>(
  'tasks/delete',
  async (taskId, { rejectWithValue }) => {
    try {
      await axiosClient.delete(`/tasks/${taskId}`);
      return taskId;
    } catch (error) {
      return rejectWithValue(extractErrorMessage(error, 'Could not delete the task.'));
    }
  }
);

export const fetchMyTasks = createAsyncThunk<
  Task[],
  { status?: TaskStatus } | undefined,
  { rejectValue: string }
>('tasks/fetchMine', async (params, { rejectWithValue }) => {
  try {
    const res = await axiosClient.get<ApiSuccessEnvelope<Task[]>>('/tasks/my', {
      params: { status: params?.status || undefined, limit: 100 },
    });
    return res.data.data;
  } catch (error) {
    return rejectWithValue(extractErrorMessage(error, 'Could not load your tasks.'));
  }
});

export const fetchTaskById = createAsyncThunk<Task, string, { rejectValue: string }>(
  'tasks/fetchById',
  async (taskId, { rejectWithValue }) => {
    try {
      const res = await axiosClient.get<ApiSuccessEnvelope<{ task: Task }>>(`/tasks/${taskId}`);
      return res.data.data.task;
    } catch (error) {
      return rejectWithValue(extractErrorMessage(error, 'Could not load this task.'));
    }
  }
);

export const reorderTask = createAsyncThunk<
  Task,
  { taskId: string; newStatus?: TaskStatus; beforeTaskId?: string; afterTaskId?: string },
  { rejectValue: string }
>('tasks/reorder', async ({ taskId, ...payload }, { rejectWithValue }) => {
  try {
    const res = await axiosClient.patch<ApiSuccessEnvelope<{ task: Task }>>(
      `/tasks/${taskId}/reorder`,
      payload
    );
    return res.data.data.task;
  } catch (error) {
    return rejectWithValue(extractErrorMessage(error, 'Could not reorder the task.'));
  }
});

const tasksSlice = createSlice({
  name: 'tasks',
  initialState,
  reducers: {
    setFilters(state, action: PayloadAction<Partial<TaskFilters>>) {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearFilters(state) {
      state.filters = { status: '', priority: '', assigneeId: '', search: '' };
    },
    clearMutationError(state) {
      state.mutationError = null;
      state.mutationStatus = 'idle';
    },
    clearConflict(state) {
      state.conflictTaskId = null;
    },
    clearCurrentTask(state) {
      state.current = null;
      state.currentStatus = 'idle';
      state.currentError = null;
    },
    clearReorderError(state) {
      state.reorderError = null;
      state.reorderStatus = 'idle';
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTasks.pending, (state) => {
        state.listStatus = 'loading';
        state.listError = null;
      })
      .addCase(fetchTasks.fulfilled, (state, action: PayloadAction<Task[]>) => {
        state.listStatus = 'succeeded';
        state.items = action.payload;
      })
      .addCase(fetchTasks.rejected, (state, action) => {
        state.listStatus = 'failed';
        state.listError = action.payload ?? 'Could not load tasks.';
      })

      .addCase(createTask.pending, (state) => {
        state.mutationStatus = 'loading';
        state.mutationError = null;
      })
      .addCase(createTask.fulfilled, (state, action: PayloadAction<Task>) => {
        state.mutationStatus = 'succeeded';
        state.items = [...state.items, action.payload];
      })
      .addCase(createTask.rejected, (state, action) => {
        state.mutationStatus = 'failed';
        state.mutationError = action.payload ?? 'Could not create the task.';
      })

      .addCase(updateTask.pending, (state) => {
        state.mutationStatus = 'loading';
        state.mutationError = null;
      })
      .addCase(updateTask.fulfilled, (state, action: PayloadAction<Task>) => {
        state.mutationStatus = 'succeeded';
        state.items = state.items.map((t) => (t.id === action.payload.id ? action.payload : t));
      })
      .addCase(updateTask.rejected, (state, action) => {
        state.mutationStatus = 'failed';
        state.mutationError = action.payload?.message ?? 'Could not update the task.';
        if (action.payload?.conflict) {
          state.conflictTaskId = action.payload.taskId;
        }
      })

      .addCase(deleteTask.pending, (state) => {
        state.mutationStatus = 'loading';
        state.mutationError = null;
      })
      .addCase(deleteTask.fulfilled, (state, action: PayloadAction<string>) => {
        state.mutationStatus = 'succeeded';
        state.items = state.items.filter((t) => t.id !== action.payload);
      })
      .addCase(deleteTask.rejected, (state, action) => {
        state.mutationStatus = 'failed';
        state.mutationError = action.payload ?? 'Could not delete the task.';
      })

      .addCase(fetchMyTasks.pending, (state) => {
        state.myTasksStatus = 'loading';
        state.myTasksError = null;
      })
      .addCase(fetchMyTasks.fulfilled, (state, action: PayloadAction<Task[]>) => {
        state.myTasksStatus = 'succeeded';
        state.myTasks = action.payload;
      })
      .addCase(fetchMyTasks.rejected, (state, action) => {
        state.myTasksStatus = 'failed';
        state.myTasksError = action.payload ?? 'Could not load your tasks.';
      })

      .addCase(fetchTaskById.pending, (state) => {
        state.currentStatus = 'loading';
        state.currentError = null;
      })
      .addCase(fetchTaskById.fulfilled, (state, action: PayloadAction<Task>) => {
        state.currentStatus = 'succeeded';
        state.current = action.payload;
      })
      .addCase(fetchTaskById.rejected, (state, action) => {
        state.currentStatus = 'failed';
        state.currentError = action.payload ?? 'Could not load this task.';
      })

      .addCase(reorderTask.pending, (state) => {
        state.reorderStatus = 'loading';
        state.reorderError = null;
      })
      .addCase(reorderTask.fulfilled, (state, action: PayloadAction<Task>) => {
        state.reorderStatus = 'succeeded';
        state.items = state.items.map((t) => (t.id === action.payload.id ? action.payload : t));
      })
      .addCase(reorderTask.rejected, (state, action) => {
        state.reorderStatus = 'failed';
        state.reorderError = action.payload ?? 'Could not reorder the task.';
      });
  },
});

export const { setFilters, clearFilters, clearMutationError, clearConflict, clearCurrentTask, clearReorderError } =
  tasksSlice.actions;
export default tasksSlice.reducer;
