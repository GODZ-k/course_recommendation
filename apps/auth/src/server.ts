import express from 'express';
import bodyParser from 'body-parser';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import cors from 'cors';
import {
  registerUser,
  registerAdmin,
  login,
  authenticateJWT,
  isAdmin
} from './controllers/auth.controller.js';

dotenv.config({
  path:"./.env"
});

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
// app.use(bodyParser.json());

// MongoDB connection
mongoose.connect(process.env.MONGODB_URI!, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
} as any)
  .then(() => console.log('MongoDB connected'))
  .catch((err) => {
    console.error('MongoDB connection error:', err)
    process.exit(1);
  })

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'OK', service: 'auth-service' });
});

// Public routes
app.post("/api/auth/register", registerUser);
app.post("/api/auth/register-admin", registerAdmin);
app.post("/api/auth/login", login);

// Protected routes
app.get('/api/auth/protected', authenticateJWT, (req, res) => {
  res.json({ message: 'This is a protected route', user: req.user });
});

// Admin-only routes
app.get('/api/auth/admin-only', authenticateJWT, isAdmin, (req, res) => {
  res.json({ message: 'This is an admin-only route', user: req.user });
});

// Get current user profile
app.get('/api/auth/profile', authenticateJWT, (req, res) => {
  res.json({ user: req.user });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Auth server running on port ${PORT}`);
});
