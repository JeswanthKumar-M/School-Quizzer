import { RequestHandler } from "express";
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { LoginRequest, AuthResponse } from "@shared/types";
import { mockDb } from "../data/mockData";

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-this-in-production';

export const loginHandler: RequestHandler = async (req, res) => {
  try {
    const { username, password, role }: LoginRequest = req.body;
    console.log(`Login attempt: username=${username}, role=${role}`);

    // Find user by credentials
    const userWithPassword = mockDb.findUserByCredentials(username, role);

    if (!userWithPassword) {
      console.log(`User not found: username=${username}, role=${role}`);
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    console.log(`User found: ${userWithPassword.user.name}`);

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, userWithPassword.hashedPassword);

    if (!isPasswordValid) {
      console.log(`Password verification failed for user: ${username}`);
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    console.log(`Login successful for user: ${username}`);

    // Generate JWT token
    const token = jwt.sign(
      { 
        userId: userWithPassword.user.id, 
        role: userWithPassword.user.role 
      },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    const response: AuthResponse = {
      user: userWithPassword.user,
      token
    };

    res.json(response);
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Middleware to verify JWT token
export const authenticateToken: RequestHandler = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    
    (req as any).user = decoded;
    next();
  });
};

// Middleware to check if user has required role
export const requireRole = (role: 'student' | 'teacher'): RequestHandler => {
  return (req, res, next) => {
    const user = (req as any).user;
    
    if (!user || user.role !== role) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }
    
    next();
  };
};
