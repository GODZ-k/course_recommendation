import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface SearchState {
  query: string;
  category: string;
  instructor: string;
  results: any[];
  isLoading: boolean;
  error: string | null;
  lastSearch: number | null;
}

const initialState: SearchState = {
  query: '',
  category: 'all',
  instructor: '',
  results: [],
  isLoading: false,
  error: null,
  lastSearch: null,
};

const searchSlice = createSlice({
  name: 'search',
  initialState,
  reducers: {
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.query = action.payload;
    },
    setSearchCategory: (state, action: PayloadAction<string>) => {
      state.category = action.payload;
    },
    setSearchInstructor: (state, action: PayloadAction<string>) => {
      state.instructor = action.payload;
    },
    searchStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    searchSuccess: (state, action: PayloadAction<any[]>) => {
      state.isLoading = false;
      state.results = action.payload;
      state.lastSearch = Date.now();
      state.error = null;
    },
    searchFailure: (state, action: PayloadAction<string>) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    clearSearch: (state) => {
      state.query = '';
      state.category = 'all';
      state.instructor = '';
      state.results = [];
      state.error = null;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
});

export const {
  setSearchQuery,
  setSearchCategory,
  setSearchInstructor,
  searchStart,
  searchSuccess,
  searchFailure,
  clearSearch,
  clearError,
} = searchSlice.actions;
export default searchSlice.reducer;