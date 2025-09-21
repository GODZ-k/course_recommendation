import express from 'express';
import bodyParser from 'body-parser';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import cors from 'cors';
import multer from 'multer';
import {
  createCourse,
  uploadCoursesCSV,
  searchCourses,
  getAllCourses,
  getCourseById,
  authenticateJWT,
  isAdmin
} from './controllers/course.controller.js';

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(bodyParser.json());

// Configure multer for file uploads
const storage = multer.memoryStorage();
const upload = multer({ storage });

// MongoDB connection
mongoose.connect(process.env.MONGODB_URI!, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
} as any)
  .then(() => console.log('MongoDB connected'))
  .catch((err) => console.error('MongoDB connection error:', err));

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'OK', service: 'course-service' });
});

// Public routes
app.get('/api/courses', getAllCourses);
app.get('/api/courses/search', searchCourses);
app.get('/api/courses/:id', getCourseById);

// Protected admin routes
app.post('/api/courses', authenticateJWT, isAdmin, createCourse);
app.post('/api/courses/upload', authenticateJWT, isAdmin, upload.single('csv'), uploadCoursesCSV);

const PORT = process.env.PORT || 3002;
app.listen(PORT, () => {
  console.log(`Course server running on port ${PORT}`);
});
