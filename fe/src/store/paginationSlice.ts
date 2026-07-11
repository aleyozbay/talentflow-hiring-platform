import { createSlice, PayloadAction } from '@reduxjs/toolkit'

type PaginationState = Record<string, number>; // örnek: { evaluationPage: 2, candidatesPage: 1 }

const initialState: PaginationState = {};

const paginationSlice = createSlice({
  name: 'pagination',
  initialState,
  reducers: {
    setPage: (state, action: PayloadAction<{ key: string; page: number }>) => {
      state[action.payload.key] = action.payload.page;
      if (typeof window !== 'undefined') {
        localStorage.setItem(`paginationPage_${action.payload.key}`, String(action.payload.page));
      }
    },
    resetPage: (state, action: PayloadAction<{ key: string }>) => {
      state[action.payload.key] = 1;
      if (typeof window !== 'undefined') {
        localStorage.removeItem(`paginationPage_${action.payload.key}`);
      }
    },
  },
});

export const { setPage, resetPage } = paginationSlice.actions;
export default paginationSlice.reducer;
