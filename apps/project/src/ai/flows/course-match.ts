// src/ai/flows/course-match.ts
'use server';
/**
 * @fileOverview A course recommendation AI agent that searches the local course database.
 *
 * - courseMatch - A function that handles the course recommendation process.
 * - CourseMatchInput - The input type for the courseMatch function.
 * - CourseMatchOutput - The return type for the courseMatch function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { CourseMatchInputSchema } from '@/ai/schemas';
import { courseAPI } from '@/lib/api/courses';

export type CourseMatchInput = z.infer<typeof CourseMatchInputSchema>;

const CourseMatchOutputSchema = z.object({
  searchTerms: z.object({
    keywords: z.array(z.string()).describe('Key terms extracted from the user description for searching courses'),
    categories: z.array(z.string()).describe('Potential course categories that match the user interests'),
    skillLevel: z.string().describe('Estimated skill level: beginner, intermediate, or advanced')
  }).describe('Extracted search parameters from user description'),
  suggestions: z.array(
    z.object({
      _id: z.string().describe('The unique ID of the course'),
      title: z.string().describe('The name of the suggested course'),
      description: z.string().describe('Course description'),
      category: z.string().describe('Course category'),
      instructor: z.string().describe('Course instructor'),
      duration: z.string().describe('Course duration'),
      matchScore: z.number().describe('A score indicating how well the course matches the student interests and background'),
      rationale: z.string().describe('Explanation of why the course is a good match')
    })
  ).describe('A list of suggested courses from the database'),
  totalFound: z.number().describe('Total number of courses found in the database')
});
export type CourseMatchOutput = z.infer<typeof CourseMatchOutputSchema>;

export async function courseMatch(input: CourseMatchInput): Promise<CourseMatchOutput> {
  return courseMatchFlow(input);
}

const searchTermsPrompt = ai.definePrompt({
  name: 'extractSearchTermsPrompt',
  input: {schema: CourseMatchInputSchema},
  output: {schema: z.object({
    searchTerms: z.object({
      keywords: z.array(z.string()).describe('Key terms extracted from the user description for searching courses'),
      categories: z.array(z.string()).describe('Potential course categories that match the user interests'),
      skillLevel: z.string().describe('Estimated skill level: beginner, intermediate, or advanced')
    })
  })},
  prompt: `You are an expert at analyzing student descriptions and extracting relevant search terms for course recommendations.

Analyze the student's description and extract:
1. Keywords: Important terms that could be used to search for courses (e.g., "programming", "data science", "machine learning")
2. Categories: Potential course categories that match their interests (e.g., "Computer Science", "Mathematics", "Business")
3. Skill Level: Estimate their skill level as "beginner", "intermediate", or "advanced"

Student Description: {{{description}}}

Return the extracted search terms in a structured format.`,
});

const courseMatchFlow = ai.defineFlow(
  {
    name: 'courseMatchFlow',
    inputSchema: CourseMatchInputSchema,
    outputSchema: CourseMatchOutputSchema,
  },
  async input => {
    // First, extract search terms from the user description
    const {output: searchTermsResult} = await searchTermsPrompt(input);
    const searchTerms = searchTermsResult!.searchTerms;
    
    // Search for courses using the extracted terms
    const searchPromises = [];
    
    // Search by keywords
    for (const keyword of searchTerms.keywords) {
      searchPromises.push(
        courseAPI.searchCourses({ q: keyword, limit: 10 })
      );
    }
    
    // Search by categories
    for (const category of searchTerms.categories) {
      searchPromises.push(
        courseAPI.searchCourses({ category: category, limit: 10 })
      );
    }
    
    // Execute all searches
    const searchResults = await Promise.all(searchPromises);
    
    // Combine and deduplicate results
    const allCourses = new Map();
    let totalFound = 0;
    
    searchResults.forEach(result => {
      totalFound += result.pagination.total;
      result.courses.forEach(course => {
        if (!allCourses.has(course._id)) {
          allCourses.set(course._id, course);
        }
      });
    });
    
    // Convert to array and add AI-generated match scores and rationale
    const suggestions = Array.from(allCourses.values()).map(course => {
      // Simple scoring based on keyword matches in title and description
      let matchScore = 50; // Base score
      
      const titleLower = course.title.toLowerCase();
      const descLower = course.description.toLowerCase();
      
      searchTerms.keywords.forEach(keyword => {
        if (titleLower.includes(keyword.toLowerCase())) matchScore += 20;
        if (descLower.includes(keyword.toLowerCase())) matchScore += 10;
      });
      
      searchTerms.categories.forEach(category => {
        if (course.category.toLowerCase().includes(category.toLowerCase())) matchScore += 15;
      });
      
      // Cap the score at 100
      matchScore = Math.min(matchScore, 100);
      
      // Generate rationale
      const rationale = `This course matches your interests in ${searchTerms.keywords.join(', ')}. ` +
        `It's a ${course.category} course taught by ${course.instructor} with a duration of ${course.duration}.`;
      
      return {
        ...course,
        matchScore,
        rationale,
        createdAt: course.createdAt || new Date().toISOString(),
        updatedAt: course.updatedAt || new Date().toISOString(),
      };
    });
    
    // Sort by match score (highest first)
    suggestions.sort((a, b) => b.matchScore - a.matchScore);
    
    return {
      searchTerms,
      suggestions: suggestions.slice(0, 10), // Return top 10 matches
      totalFound
    };
  }
);
