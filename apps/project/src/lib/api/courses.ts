const API_BASE_URL = process.env.NEXT_PUBLIC_COURSE_API_URL || 'http://localhost:3002';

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

export interface CourseSearchParams {
  q?: string;
  category?: string;
  instructor?: string;
  page?: number;
  limit?: number;
}

export interface CourseSearchResponse {
  courses: Course[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  fromCache?: boolean;
  fallback?: boolean;
}

export interface CreateCourseRequest {
  title: string;
  description: string;
  category: string;
  instructor: string;
  duration: string;
}

class CourseAPI {
  private baseURL: string;

  constructor() {
    this.baseURL = `${API_BASE_URL}/api/courses`;
  }

  private getAuthHeaders(): HeadersInit {
    const token = localStorage.getItem('authToken');
    return {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    };
  }

  async getAllCourses(): Promise<{ courses: Course[]; fromCache?: boolean }> {
    const response = await fetch(`${this.baseURL}`, {
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to fetch courses');
    }

    return response.json();
  }

  async getCourseById(id: string): Promise<{ course: Course; fromCache?: boolean }> {
    const response = await fetch(`${this.baseURL}/${id}`, {
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to fetch course');
    }

    return response.json();
  }

  async searchCourses(params: CourseSearchParams): Promise<CourseSearchResponse> {
    const searchParams = new URLSearchParams();
    
    if (params.q) searchParams.append('q', params.q);
    if (params.category) searchParams.append('category', params.category);
    if (params.instructor) searchParams.append('instructor', params.instructor);
    if (params.page) searchParams.append('page', params.page.toString());
    if (params.limit) searchParams.append('limit', params.limit.toString());

    const response = await fetch(`${this.baseURL}/search?${searchParams}`, {
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Search failed');
    }

    return response.json();
  }

  async createCourse(courseData: CreateCourseRequest): Promise<{ message: string; course: Course }> {
    const response = await fetch(`${this.baseURL}`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(courseData),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to create course');
    }

    return response.json();
  }

  async uploadCoursesCSV(file: File): Promise<{ message: string; count: number }> {
    const formData = new FormData();
    formData.append('csv', file);

    const token = localStorage.getItem('authToken');
    const response = await fetch(`${this.baseURL}/upload`, {
      method: 'POST',
      headers: {
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to upload courses');
    }

    return response.json();
  }
}

export const courseAPI = new CourseAPI();
