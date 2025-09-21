import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface Course {
  _id: string;
  title: string;
  description: string;
  category: string;
  instructor: string;
  duration: string;
  createdAt: string;
  updatedAt: string;
}

export interface RecommendedCourse extends Course {
  matchScore: number;
  rationale: string;
}

interface CoursesState {
  courses: Course[];
  recommendedCourses: RecommendedCourse[];
  isLoading: boolean;
  error: string | null;
  lastFetched: number | null;
}

const initialState: CoursesState = {
  courses: [],
  recommendedCourses: [],
  isLoading: false,
  error: null,
  lastFetched: null,
};

const coursesSlice = createSlice({
  name: 'courses',
  initialState,
  reducers: {
    fetchCoursesStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    fetchCoursesSuccess: (state, action: PayloadAction<Course[]>) => {
      state.isLoading = false;
      state.courses = action.payload;
      state.lastFetched = Date.now();
      state.error = null;
    },
    fetchCoursesFailure: (state, action: PayloadAction<string>) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    setRecommendedCourses: (state, action: PayloadAction<RecommendedCourse[]>) => {
      state.recommendedCourses = action.payload;
    },
    addCourse: (state, action: PayloadAction<Course>) => {
      state.courses.push(action.payload);
    },
    updateCourse: (state, action: PayloadAction<Course>) => {
      const index = state.courses.findIndex(course => course._id === action.payload._id);
      if (index !== -1) {
        state.courses[index] = action.payload;
      }
    },
    deleteCourse: (state, action: PayloadAction<string>) => {
      state.courses = state.courses.filter(course => course._id !== action.payload);
    },
    clearError: (state) => {
      state.error = null;
    },
  },
});

export const {
  fetchCoursesStart,
  fetchCoursesSuccess,
  fetchCoursesFailure,
  setRecommendedCourses,
  addCourse,
  updateCourse,
  deleteCourse,
  clearError,
} = coursesSlice.actions;
export default coursesSlice.reducer;