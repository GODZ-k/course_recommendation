import { useMutation } from '@tanstack/react-query';
import { recommendationAPI, type RecommendationRequest } from '@/lib/api/recommendations';
import { useAppDispatch } from '@/lib/store/hooks';
import { setRecommendedCourses } from '@/lib/store/slice/courseSlice';

export const useRecommendations = () => {
  const dispatch = useAppDispatch();
  
  return useMutation({
    mutationFn: (request: RecommendationRequest) => recommendationAPI.getRecommendations(request),
    onSuccess: (data) => {
      dispatch(setRecommendedCourses(data.recommendations));
    },
  });
};