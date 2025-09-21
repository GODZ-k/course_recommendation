'use client';

import { useState, useMemo, useEffect } from 'react';
import { useAppSelector, useAppDispatch } from '@/lib/store/hooks';
import { useCourses, useCourseSearch } from '@/lib/hooks/useCourses';
import { useRecommendations } from '@/lib/hooks/useRecommendations';
import { setSearchQuery, setSearchCategory, setSearchInstructor, clearSearch } from '@/lib/store/slice/searchSlice';
import { universities } from '@/lib/data/universities';
import CourseCard from '@/components/course-card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Compass, Search, SlidersHorizontal, Sparkles, Loader2 } from 'lucide-react';

export default function Home() {
  const dispatch = useAppDispatch();
  const { courses, recommendedCourses, isLoading: coursesLoading } = useAppSelector((state) => state.courses);
  const { query, category, instructor, results: searchResults, isLoading: searchLoading } = useAppSelector((state) => state.search);
  
  const [tuitionRange, setTuitionRange] = useState([0, 50000]);
  const [courseLevel, setCourseLevel] = useState('all');
  const [showRecommendations, setShowRecommendations] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('');
  const [showAiPrompt, setShowAiPrompt] = useState(false);

  // Fetch courses on component mount
  const { data: allCourses, isLoading: fetchingCourses } = useCourses();
  
  // Search courses when search parameters change
  const { data: searchData, isLoading: searching } = useCourseSearch({
    q: query,
    category: category,
    instructor: instructor,
  });

  // Recommendations mutation
  const getRecommendations = useRecommendations();

  const courseLevels = useMemo(() => {
    const levels = new Set(courses.map(course => course.category));
    return ['all', ...Array.from(levels)];
  }, [courses]);

  // Use search results if available, otherwise use all courses
  const displayCourses = useMemo(() => {
    if (query || (category && category !== 'all') || instructor) {
      return searchData?.courses || [];
    }
    return courses;
  }, [query, category, instructor, searchData, courses]);

  const filteredCourses = useMemo(() => {
    return displayCourses.filter((course) => {
      return (
        (courseLevel === 'all' || course.category === courseLevel) &&
        (tuitionRange[0] <= 1000 && tuitionRange[1] >= 1000) // Mock tuition filter
      );
    });
  }, [displayCourses, courseLevel, tuitionRange]);

  const handleSearch = (searchQuery: string) => {
    dispatch(setSearchQuery(searchQuery));
  };

  const handleCategoryChange = (newCategory: string) => {
    dispatch(setSearchCategory(newCategory));
  };

  const handleInstructorChange = (newInstructor: string) => {
    dispatch(setSearchInstructor(newInstructor));
  };

  const handleGetRecommendations = () => {
    if (!aiPrompt.trim()) {
      setShowAiPrompt(true);
      return;
    }
    
    getRecommendations.mutate({ description: aiPrompt });
    setShowRecommendations(true);
    setShowAiPrompt(false);
  };

  const handleClearSearch = () => {
    dispatch(clearSearch());
    setShowRecommendations(false);
    setAiPrompt('');
    setShowAiPrompt(false);
  };

  const isLoading = coursesLoading || searchLoading || fetchingCourses || searching;

  return (
    <div className="bg-background text-foreground">
      <section className="text-center py-20 px-4 bg-card border-b">
        <h1 className="font-headline text-5xl md:text-6xl font-extrabold tracking-tight text-primary">
          Find Your Perfect Course
        </h1>
        <p className="mt-4 text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
          Navigate the world of education with Course Compass. Search thousands of courses from top universities to find the one that's right for you.
        </p>
        <div className="mt-8 flex justify-center gap-4">
          <Button asChild size="lg">
            <Link href="#search">
              <Compass className="mr-2" /> Start Exploring
            </Link>
          </Button>
          <Button 
            onClick={handleGetRecommendations}
            disabled={getRecommendations.isPending}
            size="lg" 
            variant="secondary"
          >
            {getRecommendations.isPending ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="mr-2" />
            )}
            AI Course Match
          </Button>
        </div>
        
        {/* AI Prompt Input */}
        {showAiPrompt && (
          <div className="mt-8 max-w-2xl mx-auto">
            <div className="bg-card p-6 rounded-lg shadow-sm border">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-yellow-500" />
                Tell us about your interests
              </h3>
              <p className="text-muted-foreground mb-4">
                Describe what you're interested in learning, your background, or career goals. 
                Our AI will find the perfect courses for you from our database.
              </p>
              <div className="space-y-4">
                <textarea
                  value={aiPrompt}
                  onChange={(e) => setAiPrompt(e.target.value)}
                  placeholder="e.g., I'm interested in learning web development and have some experience with HTML and CSS. I want to become a full-stack developer..."
                  className="w-full p-3 border rounded-md resize-none h-24"
                />
                <div className="flex gap-2 justify-end">
                  <Button 
                    variant="outline" 
                    onClick={() => setShowAiPrompt(false)}
                  >
                    Cancel
                  </Button>
                  <Button 
                    onClick={handleGetRecommendations}
                    disabled={!aiPrompt.trim() || getRecommendations.isPending}
                  >
                    {getRecommendations.isPending ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <Sparkles className="mr-2 h-4 w-4" />
                    )}
                    Get Recommendations
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </section>

      <section id="search" className="container mx-auto py-12 px-4">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <aside className="lg:col-span-1">
            <div className="p-6 rounded-lg bg-card shadow-sm sticky top-24">
              <h3 className="font-headline text-2xl font-semibold mb-6 flex items-center gap-2 text-primary">
                <SlidersHorizontal />
                Filters
              </h3>
              <div className="space-y-6">
                <div>
                  <label htmlFor="search-term" className="text-sm font-medium">Search by Keyword</label>
                  <div className="relative mt-2">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input
                      id="search-term"
                      type="text"
                      placeholder="e.g. Computer Science"
                      value={query}
                      onChange={(e) => handleSearch(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="category" className="text-sm font-medium">Category</label>
                  <Select value={category} onValueChange={handleCategoryChange}>
                    <SelectTrigger id="category" className="w-full mt-2">
                      <SelectValue placeholder="Select Category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Categories</SelectItem>
                      {courseLevels.map((level) => (
                        <SelectItem key={level} value={level} className="capitalize">
                          {level}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label htmlFor="instructor" className="text-sm font-medium">Instructor</label>
                  <Input
                    id="instructor"
                    type="text"
                    placeholder="e.g. Dr. John Smith"
                    value={instructor}
                    onChange={(e) => handleInstructorChange(e.target.value)}
                    className="mt-2"
                  />
                </div>

                {(query || category || instructor || showRecommendations) && (
                  <Button onClick={handleClearSearch} variant="outline" className="w-full">
                    Clear Filters
                  </Button>
                )}
              </div>
            </div>
          </aside>

          <main className="lg:col-span-3">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-headline text-3xl font-bold text-primary">
                {isLoading ? (
                  <div className="flex items-center gap-2">
                    <Loader2 className="h-6 w-6 animate-spin" />
                    Loading...
                  </div>
                ) : (
                  `${filteredCourses.length} Courses Found`
                )}
              </h2>
              
              {showRecommendations && recommendedCourses.length > 0 && (
                <div className="text-sm text-muted-foreground">
                  AI Recommendations: {recommendedCourses.length} courses
                </div>
              )}
            </div>

            {/* Show AI Recommendations if available */}
            {showRecommendations && recommendedCourses.length > 0 && (
              <div className="mb-8">
                <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-yellow-500" />
                  AI Recommended Courses
                </h3>
                <div className="mb-4 p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border border-yellow-200 dark:border-yellow-800">
                  <p className="text-sm text-yellow-800 dark:text-yellow-200">
                    <strong>Your prompt:</strong> "{aiPrompt}"
                  </p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 mb-6">
                  {recommendedCourses.map((course) => (
                    <div key={course._id} className="relative">
                      <CourseCard course={course} isRecommended />
                      {course.matchScore && (
                        <div className="absolute top-2 right-2 bg-yellow-500 text-white text-xs px-2 py-1 rounded-full font-semibold">
                          {course.matchScore}% match
                        </div>
                      )}
                      {course.rationale && (
                        <div className="mt-2 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                          <p className="text-sm text-blue-800 dark:text-blue-200">
                            <strong>Why this course:</strong> {course.rationale}
                          </p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
                <hr className="my-6" />
              </div>
            )}

            {/* Regular Course List */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredCourses.map((course) => (
                <CourseCard key={course._id} course={course} />
              ))}
            </div>
            
            {!isLoading && filteredCourses.length === 0 && (
              <div className="flex flex-col items-center justify-center text-center bg-card rounded-lg p-12 h-full">
                <Search className="h-16 w-16 text-muted-foreground/50 mb-4" />
                <h3 className="text-xl font-semibold text-primary">No Courses Found</h3>
                <p className="text-muted-foreground mt-2">Try adjusting your filters to find what you're looking for.</p>
              </div>
            )}
          </main>
        </div>
      </section>
    </div>
  );
}