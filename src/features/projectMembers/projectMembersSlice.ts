import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { axiosClient, extractErrorMessage } from '../../api/axiosClient';
import { ApiSuccessEnvelope, ProjectMember, ProjectRole } from '../../types';

interface ProjectMembersState {
  addStatus: 'idle' | 'loading' | 'succeeded' | 'failed';
  addError: string | null;

  updateRoleStatus: 'idle' | 'loading' | 'succeeded' | 'failed';
  updateRoleError: string | null;

  removeStatus: 'idle' | 'loading' | 'succeeded' | 'failed';
  removeError: string | null;
}

const initialState: ProjectMembersState = {
  addStatus: 'idle',
  addError: null,

  updateRoleStatus: 'idle',
  updateRoleError: null,

  removeStatus: 'idle',
  removeError: null,
};

export const addProjectMember = createAsyncThunk<
  ProjectMember,
  { projectId: string; email: string; role: Exclude<ProjectRole, 'OWNER'> },
  { rejectValue: string }
>('projectMembers/add', async ({ projectId, email, role }, { rejectWithValue }) => {
  try {
    const res = await axiosClient.post<ApiSuccessEnvelope<{ member: ProjectMember }>>(
      `/projects/${projectId}/members`,
      { email, role }
    );
    return res.data.data.member;
  } catch (error) {
    return rejectWithValue(extractErrorMessage(error, 'Could not add this member.'));
  }
});

export const updateProjectMemberRole = createAsyncThunk<
  ProjectMember,
  { projectId: string; memberId: string; role: Exclude<ProjectRole, 'OWNER'> },
  { rejectValue: string }
>('projectMembers/updateRole', async ({ projectId, memberId, role }, { rejectWithValue }) => {
  try {
    const res = await axiosClient.patch<ApiSuccessEnvelope<{ member: ProjectMember }>>(
      `/projects/${projectId}/members/${memberId}`,
      { role }
    );
    return res.data.data.member;
  } catch (error) {
    return rejectWithValue(extractErrorMessage(error, "Could not update this member's role."));
  }
});

export const removeProjectMember = createAsyncThunk<
  { memberId: string },
  { projectId: string; memberId: string },
  { rejectValue: string }
>('projectMembers/remove', async ({ projectId, memberId }, { rejectWithValue }) => {
  try {
    await axiosClient.delete(`/projects/${projectId}/members/${memberId}`);
    return { memberId };
  } catch (error) {
    return rejectWithValue(extractErrorMessage(error, 'Could not remove this member.'));
  }
});

const projectMembersSlice = createSlice({
  name: 'projectMembers',
  initialState,
  reducers: {
    clearAddError(state) {
      state.addError = null;
      state.addStatus = 'idle';
    },
    clearUpdateRoleError(state) {
      state.updateRoleError = null;
      state.updateRoleStatus = 'idle';
    },
    clearRemoveError(state) {
      state.removeError = null;
      state.removeStatus = 'idle';
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(addProjectMember.pending, (state) => {
        state.addStatus = 'loading';
        state.addError = null;
      })
      .addCase(addProjectMember.fulfilled, (state) => {
        state.addStatus = 'succeeded';
      })
      .addCase(addProjectMember.rejected, (state, action) => {
        state.addStatus = 'failed';
        state.addError = action.payload ?? 'Could not add this member.';
      })

      .addCase(updateProjectMemberRole.pending, (state) => {
        state.updateRoleStatus = 'loading';
        state.updateRoleError = null;
      })
      .addCase(updateProjectMemberRole.fulfilled, (state) => {
        state.updateRoleStatus = 'succeeded';
      })
      .addCase(updateProjectMemberRole.rejected, (state, action) => {
        state.updateRoleStatus = 'failed';
        state.updateRoleError = action.payload ?? "Could not update this member's role.";
      })

      .addCase(removeProjectMember.pending, (state) => {
        state.removeStatus = 'loading';
        state.removeError = null;
      })
      .addCase(removeProjectMember.fulfilled, (state) => {
        state.removeStatus = 'succeeded';
      })
      .addCase(removeProjectMember.rejected, (state, action) => {
        state.removeStatus = 'failed';
        state.removeError = action.payload ?? 'Could not remove this member.';
      });
  },
});

export const { clearAddError, clearUpdateRoleError, clearRemoveError } = projectMembersSlice.actions;
export default projectMembersSlice.reducer;
