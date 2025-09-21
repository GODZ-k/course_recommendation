import express from 'express';
import bodyParser from 'body-parser';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import cors from 'cors';
import {
  getRecommendations,
  getRecommendationHistory,
  authenticateJWT
} from './controllers/recommendation.controller.js';

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(bodyParser.json());

// MongoDB connection
mongoose.connect(process.env.MONGODB_URI!, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
} as any)
  .then(() => console.log('MongoDB connected'))
  .catch((err) => console.error('MongoDB connection error:', err));

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'OK', service: 'recommendation-service' });
});

// Public routes
app.post('/api/recommendations', authenticateJWT, getRecommendations);

// Protected routes
app.get('/api/recommendations/history', authenticateJWT, getRecommendationHistory);

const PORT = process.env.PORT || 3003;
app.listen(PORT, () => {
  console.log(`Recommendation server running on port ${PORT}`);
});
