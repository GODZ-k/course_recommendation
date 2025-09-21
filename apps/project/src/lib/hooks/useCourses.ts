import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { courseAPI, type Course, type CreateCourseRequest } from '@/lib/api/courses';
import { useAppDispatch } from '@/lib/store/hooks';
import { fetchCoursesSuccess, addCourse, updateCourse, deleteCourse } from '@/lib/store/slice/courseSlice';

export const useCourses = () => {
  const dispatch = useAppDispatch();
  
  return useQuery({
    queryKey: ['courses'],
    queryFn: async () => {
      const response = await courseAPI.getAllCourses();
      dispatch(fetchCoursesSuccess(response.courses));
      return response.courses;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

export const useCourseSearch = (params: { q?: string; category?: string; instructor?: string }) => {
  return useQuery({
    queryKey: ['courses', 'search', params],
    queryFn: () => courseAPI.searchCourses(params),
    enabled: !!(params.q || params.category || params.instructor),
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
};

export const useCreateCourse = () => {
  const queryClient = useQueryClient();
  const dispatch = useAppDispatch();
  
  return useMutation({
    mutationFn: (courseData: CreateCourseRequest) => courseAPI.createCourse(courseData),
    onSuccess: (data) => {
      dispatch(addCourse(data.course));
      queryClient.invalidateQueries({ queryKey: ['courses'] });
    },
  });
};

export const useUploadCoursesCSV = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (file: File) => courseAPI.uploadCoursesCSV(file),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['courses'] });
    },
  });
};