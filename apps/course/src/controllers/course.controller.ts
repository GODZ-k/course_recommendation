import Course from '@repo/db/models/course.model';
import { Request, Response, NextFunction } from 'express';
import csv from 'csv-parser';
import jwt from 'jsonwebtoken';
import Redis from 'ioredis';
import { Client } from '@elastic/elasticsearch';
import { Readable } from 'stream';

// Initialize Redis client
const redis = new Redis({
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379'),
  retryDelayOnFailover: 100,
  maxRetriesPerRequest: 3,
});

// Initialize Elasticsearch client
const esClient = new Client({
  node: process.env.ELASTICSEARCH_URL || 'http://localhost:9200',
});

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

// Middleware to check admin role
export const isAdmin = (req: Request, res: Response, next: NextFunction) => {
  if (req.user?.role !== 'ADMIN') {
    return res.status(403).json({ error: 'Admin access required' });
  }
  next();
};

// Get all courses with caching
export const getAllCourses = async (req: Request, res: Response) => {
  try {
    const cacheKey = 'all_courses';
    
    // Check Redis cache first
    const cachedCourses = await redis.get(cacheKey);
    if (cachedCourses) {
      return res.json({ courses: JSON.parse(cachedCourses), fromCache: true });
    }

    // Fetch from MongoDB
    const courses = await Course.find({});
    
    // Cache for 1 hour
    await redis.setex(cacheKey, 3600, JSON.stringify(courses));
    
    res.json({ courses, fromCache: false });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get course by ID with caching
export const getCourseById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const cacheKey = `course_${id}`;
    
    // Check Redis cache first
    const cachedCourse = await redis.get(cacheKey);
    if (cachedCourse) {
      return res.json({ course: JSON.parse(cachedCourse), fromCache: true });
    }

    // Fetch from MongoDB
    const course = await Course.findById(id);
    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }
    
    // Cache for 1 hour
    await redis.setex(cacheKey, 3600, JSON.stringify(course));
    
    res.json({ course, fromCache: false });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Search courses using Elasticsearch
export const searchCourses = async (req: Request, res: Response) => {
  try {
    const { q, category, instructor, page = 1, limit = 10 } = req.query;
    const cacheKey = `search_${JSON.stringify({ q, category, instructor, page, limit })}`;
    
    // Check Redis cache first
    const cachedResults = await redis.get(cacheKey);
    if (cachedResults) {
      return res.json({ ...JSON.parse(cachedResults), fromCache: true });
    }

    // Build Elasticsearch query
    const query: any = {
      bool: {
        must: []
      }
    };

    if (q) {
      query.bool.must.push({
        multi_match: {
          query: q as string,
          fields: ['title^2', 'description', 'category', 'instructor'],
          fuzziness: 'AUTO'
        }
      });
    }

    if (category) {
      query.bool.must.push({
        term: { category: category }
      });
    }

    if (instructor) {
      query.bool.must.push({
        term: { instructor: instructor }
      });
    }

    // Search in Elasticsearch
    const searchResponse = await esClient.search({
      index: 'courses',
      body: {
        query,
        from: (Number(page) - 1) * Number(limit),
        size: Number(limit),
        sort: [{ _score: { order: 'desc' } }]
      }
    });

    const courses = searchResponse.body.hits.hits.map((hit: any) => ({
      ...hit._source,
      _id: hit._id,
      _score: hit._score
    }));

    const total = searchResponse.body.hits.total.value;
    const totalPages = Math.ceil(total / Number(limit));

    const result = {
      courses,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        totalPages
      }
    };

    // Cache for 30 minutes
    await redis.setex(cacheKey, 1800, JSON.stringify(result));
    
    res.json({ ...result, fromCache: false });
  } catch (err) {
    // Fallback to MongoDB search if Elasticsearch fails
    try {
      const { q, category, instructor } = req.query;
      let query: any = {};

      if (q) {
        query.$or = [
          { title: { $regex: q, $options: 'i' } },
          { description: { $regex: q, $options: 'i' } },
          { category: { $regex: q, $options: 'i' } },
          { instructor: { $regex: q, $options: 'i' } }
        ];
      }

      if (category) {
        query.category = category;
      }

      if (instructor) {
        query.instructor = instructor;
      }

      const courses = await Course.find(query);
      res.json({ courses, fromCache: false, fallback: true });
    } catch (fallbackErr) {
      res.status(500).json({ error: fallbackErr.message });
    }
  }
};

// Create a course (admin only)
export const createCourse = async (req: Request, res: Response) => {
  try {
    const { title, description, category, instructor, duration } = req.body;
    const course = new Course({ title, description, category, instructor, duration });
    await course.save();

    // Index in Elasticsearch
    try {
      await esClient.index({
        index: 'courses',
        id: course._id.toString(),
        body: {
          title,
          description,
          category,
          instructor,
          duration
        }
      });
    } catch (esErr) {
      console.error('Elasticsearch indexing error:', esErr);
    }

    // Clear cache
    await redis.del('all_courses');

    res.status(201).json({ message: 'Course created successfully', course });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Upload CSV and save courses (admin only)
export const uploadCoursesCSV = async (req: Request, res: Response) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
  
  try {
    const results: any[] = [];
    const stream = Readable.from(req.file.buffer);
    
    stream
      .pipe(csv())
      .on('data', (data) => {
        // Clean and validate data
        const courseData = {
          title: data.title?.trim(),
          description: data.description?.trim(),
          category: data.category?.trim(),
          instructor: data.instructor?.trim(),
          duration: data.duration?.trim()
        };
        
        // Only add if required fields are present
        if (courseData.title && courseData.description) {
          results.push(courseData);
        }
      })
      .on('end', async () => {
        try {
          // Insert courses in batches
          const batchSize = 100;
          for (let i = 0; i < results.length; i += batchSize) {
            const batch = results.slice(i, i + batchSize);
            const insertedCourses = await Course.insertMany(batch);
            
            // Index in Elasticsearch
            try {
              const bulkBody = insertedCourses.flatMap(course => [
                { index: { _index: 'courses', _id: course._id.toString() } },
                {
                  title: course.title,
                  description: course.description,
                  category: course.category,
                  instructor: course.instructor,
                  duration: course.duration
                }
              ]);
              
              await esClient.bulk({ body: bulkBody });
            } catch (esErr) {
              console.error('Elasticsearch bulk indexing error:', esErr);
            }
          }

          // Clear cache
          await redis.del('all_courses');

          res.status(201).json({ 
            message: 'Courses uploaded successfully', 
            count: results.length 
          });
        } catch (err) {
          res.status(400).json({ error: err.message });
        }
      })
      .on('error', (err) => {
        res.status(400).json({ error: 'CSV parsing error: ' + err.message });
      });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
