import Recommendation from '@repo/db/models/recommedation.model';
import Course from '@repo/db/models/course.model';
import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { GoogleGenerativeAI } from '@google/generative-ai';

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');
const model = genAI.getGenerativeModel({ model: 'gemini-pro' });

// JWT Middleware
export const authenticateJWT = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ error: 'No token provided' });
  const token = authHeader.split(' ')[1];
  jwt.verify(token, process.env.AUTH_TOKEN_SECRET_KEY, (err, user) => {
    if (err) return res.status(403).json({ error: 'Invalid token' });
    req.user = user;
    next();
  });
};

// Gemini AI recommendation function
const getGeminiRecommendations = async (topics: string[], skillLevel: string, availableCourses: any[]) => {
  try {
    const prompt = `
    Based on the user's interests in: ${topics.join(', ')} and skill level: ${skillLevel},
    recommend the most suitable courses from the following list. 
    Consider the course title, description, category, and instructor.
    Return your recommendations in JSON format with course IDs and brief explanations.
    
    Available courses:
    ${availableCourses.map(course => 
      `ID: ${course._id}, Title: ${course.title}, Description: ${course.description}, Category: ${course.category}, Instructor: ${course.instructor}`
    ).join('\n')}
    
    Return format:
    {
      "recommendations": [
        {
          "courseId": "course_id",
          "reason": "explanation for recommendation"
        }
      ]
    }
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    // Parse JSON response
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    
    // Fallback if JSON parsing fails
    return { recommendations: [] };
  } catch (error) {
    console.error('Gemini AI error:', error);
    return { recommendations: [] };
  }
};

// Mock recommendation function (fallback)
const mockRecommendation = async (topics: string[], skillLevel: string) => {
  const query: any = {};
  
  if (topics && topics.length > 0) {
    query.category = { $in: topics };
  }
  
  // Add skill level logic if needed
  if (skillLevel === 'beginner') {
    query.duration = { $regex: /short|basic|intro/i };
  } else if (skillLevel === 'advanced') {
    query.duration = { $regex: /advanced|expert|professional/i };
  }
  
  return await Course.find(query).limit(5);
};

// Get recommendations endpoint
export const getRecommendations = async (req: Request, res: Response) => {
  try {
    const userId = req.user?._id;
    const { topics, skillLevel, useAI = true } = req.body;
    
    if (!topics || !Array.isArray(topics) || topics.length === 0) {
      return res.status(400).json({ error: 'Topics array is required' });
    }

    // Get available courses
    const availableCourses = await Course.find({});
    
    if (availableCourses.length === 0) {
      return res.status(404).json({ error: 'No courses available for recommendations' });
    }

    let recommendedCourses;
    let source = 'Mock';

    if (useAI && process.env.GEMINI_API_KEY) {
      // Use Gemini AI
      const aiResponse = await getGeminiRecommendations(topics, skillLevel, availableCourses);
      
      if (aiResponse.recommendations && aiResponse.recommendations.length > 0) {
        // Get full course details for recommended IDs
        const courseIds = aiResponse.recommendations.map((rec: any) => rec.courseId);
        recommendedCourses = await Course.find({ _id: { $in: courseIds } });
        
        // Add AI reasoning to courses
        recommendedCourses = recommendedCourses.map(course => {
          const aiRec = aiResponse.recommendations.find((rec: any) => rec.courseId === course._id.toString());
          return {
            ...course.toObject(),
            aiReason: aiRec?.reason || 'Recommended by AI'
          };
        });
        
        source = 'GeminiAI';
      } else {
        // Fallback to mock if AI fails
        recommendedCourses = await mockRecommendation(topics, skillLevel);
      }
    } else {
      // Use mock recommendations
      recommendedCourses = await mockRecommendation(topics, skillLevel);
    }

    // Save recommendation to database
    const recommendation = new Recommendation({
      user: userId,
      preferences: { topics, skillLevel },
      recommendations: recommendedCourses,
      source: source,
    });
    await recommendation.save();

    res.json({ 
      recommendations: recommendedCourses,
      source: source,
      preferences: { topics, skillLevel }
    });
  } catch (err) {
    console.error('Recommendation error:', err);
    res.status(500).json({ error: err.message });
  }
};

// Get recommendation history
export const getRecommendationHistory = async (req: Request, res: Response) => {
  try {
    const userId = req.user?._id;
    const { page = 1, limit = 10 } = req.query;
    
    const recommendations = await Recommendation.find({ user: userId })
      .sort({ createdAt: -1 })
      .limit(Number(limit) * 1)
      .skip((Number(page) - 1) * Number(limit))
      .populate('recommendations');
    
    const total = await Recommendation.countDocuments({ user: userId });
    
    res.json({
      recommendations,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        totalPages: Math.ceil(total / Number(limit))
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
