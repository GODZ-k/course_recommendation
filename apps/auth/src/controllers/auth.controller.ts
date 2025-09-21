import User from '@repo/db/models/auth.model';
import jwt from 'jsonwebtoken';
import { Request, Response, NextFunction } from 'express';

// Register User
export const registerUser = async (req: Request, res: Response) => {
  try {
    const { fullName, email, password } = req.body;
    const user = new User({ fullName, email, password, role: 'USER' });
    await user.save();
    res.status(201).json({ message: 'User registered successfully' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Register Admin
export const registerAdmin = async (req: Request, res: Response) => {
  try {
    const { fullName, email, password } = req.body;
    const admin = new User({ fullName, email, password, role: 'ADMIN' });
    await admin.save();
    res.status(201).json({ message: 'Admin registered successfully' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Login (User/Admin)
export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ error: 'User not found' });
    const isMatch = await user.isPasswordCorrect(password);
    if (!isMatch) return res.status(401).json({ error: 'Invalid credentials' });
    const token = user.generateAccessToken();
    res.json({ token, role: user.role });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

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

// Admin middleware
export const isAdmin = (req: Request, res: Response, next: NextFunction) => {
  if (req.user?.role !== 'ADMIN') {
    return res.status(403).json({ error: 'Admin access required' });
  }
  next();
};
