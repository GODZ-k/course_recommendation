export interface RecommendationRequest {
  description: string;
}

export interface RecommendedCourse {
  _id: string;
  title: string;
  description: string;
  category: string;
  instructor: string;
  duration: string;
  matchScore: number;
  rationale: string;
}

export interface RecommendationResponse {
  searchTerms: {
    keywords: string[];
    categories: string[];
    skillLevel: string;
  };
  recommendations: RecommendedCourse[];
  totalFound: number;
}

class RecommendationAPI {
  async getRecommendations(request: RecommendationRequest): Promise<RecommendationResponse> {
    // Import the AI flow dynamically to avoid server-side import issues
    const { courseMatch } = await import('@/ai/flows/course-match');
    
    try {
      const result = await courseMatch({ description: request.description });
      
      return {
        searchTerms: result.searchTerms,
        recommendations: result.suggestions.map(course => ({
          ...course,
          createdAt: course.createdAt || new Date().toISOString(),
          updatedAt: course.updatedAt || new Date().toISOString(),
        })),
        totalFound: result.totalFound
      };
    } catch (error) {
      console.error('AI recommendation error:', error);
      throw new Error('Failed to get AI recommendations');
    }
  }
}

export const recommendationAPI = new RecommendationAPI();
