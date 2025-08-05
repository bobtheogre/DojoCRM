// User authentication endpoint
// Handles user registration, login, and basic session management

import { VercelRequest, VercelResponse } from '@vercel/node';
import { neon } from '@neondatabase/serverless';
import { nanoid } from 'nanoid';
import * as crypto from 'crypto';

// Database connection
const sql = neon(process.env.DATABASE_URL!);

interface CreateUserRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  organizationId?: string;
}

interface LoginRequest {
  email: string;
  password: string;
}

function setCorsHeaders(res: VercelResponse) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
}

function hashPassword(password: string): string {
  return crypto.createHash('sha256').update(password + process.env.PASSWORD_SALT).digest('hex');
}

function generateSessionToken(): string {
  return nanoid(32);
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    setCorsHeaders(res);
    res.status(200).end();
    return;
  }

  try {
    if (req.method === 'POST') {
      const { action } = req.query;
      
      if (action === 'register') {
        const { email, password, firstName, lastName, organizationId }: CreateUserRequest = req.body;

        if (!email || !password || !firstName || !lastName) {
          setCorsHeaders(res);
          return res.status(400).json({ error: 'Missing required fields' });
        }

        // Check if user already exists
        const [existingUser] = await sql`
          SELECT id FROM users WHERE email = ${email}
        `;

        if (existingUser) {
          setCorsHeaders(res);
          return res.status(409).json({ error: 'User already exists' });
        }

        // Create user
        const userId = nanoid();
        const hashedPassword = hashPassword(password);
        const now = new Date().toISOString();

        await sql`
          INSERT INTO users (
            id, email, password_hash, first_name, last_name, 
            organization_id, created_at, updated_at
          ) VALUES (
            ${userId}, ${email}, ${hashedPassword}, ${firstName}, ${lastName},
            ${organizationId || null}, ${now}, ${now}
          )
        `;

        // Generate session token
        const sessionToken = generateSessionToken();
        const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(); // 7 days

        await sql`
          INSERT INTO user_sessions (
            id, user_id, token, expires_at, created_at
          ) VALUES (
            ${nanoid()}, ${userId}, ${sessionToken}, ${expiresAt}, ${now}
          )
        `;

        // Return user data without password
        const [user] = await sql`
          SELECT id, email, first_name, last_name, organization_id, created_at 
          FROM users WHERE id = ${userId}
        `;

        setCorsHeaders(res);
        res.status(201).json({
          user,
          sessionToken
        });

      } else if (action === 'login') {
        const { email, password }: LoginRequest = req.body;

        if (!email || !password) {
          setCorsHeaders(res);
          return res.status(400).json({ error: 'Email and password are required' });
        }

        // Find user
        const [user] = await sql`
          SELECT id, email, password_hash, first_name, last_name, organization_id, created_at
          FROM users WHERE email = ${email}
        `;

        if (!user) {
          setCorsHeaders(res);
          return res.status(401).json({ error: 'Invalid credentials' });
        }

        // Verify password
        const hashedPassword = hashPassword(password);
        if (user.password_hash !== hashedPassword) {
          setCorsHeaders(res);
          return res.status(401).json({ error: 'Invalid credentials' });
        }

        // Generate new session token
        const sessionToken = generateSessionToken();
        const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
        const now = new Date().toISOString();

        await sql`
          INSERT INTO user_sessions (
            id, user_id, token, expires_at, created_at
          ) VALUES (
            ${nanoid()}, ${user.id}, ${sessionToken}, ${expiresAt}, ${now}
          )
        `;

        // Return user data without password
        const { password_hash, ...userWithoutPassword } = user;

        setCorsHeaders(res);
        res.status(200).json({
          user: userWithoutPassword,
          sessionToken
        });

      } else if (action === 'logout') {
        const authHeader = req.headers.authorization;
        if (!authHeader) {
          setCorsHeaders(res);
          return res.status(401).json({ error: 'No authorization header' });
        }

        const token = authHeader.replace('Bearer ', '');

        // Delete session
        await sql`
          DELETE FROM user_sessions WHERE token = ${token}
        `;

        setCorsHeaders(res);
        res.status(200).json({
          message: 'Logged out successfully'
        });

      } else {
        setCorsHeaders(res);
        res.status(400).json({ error: 'Invalid action' });
      }

    } else if (req.method === 'GET') {
      // Get current user
      const authHeader = req.headers.authorization;
      if (!authHeader) {
        setCorsHeaders(res);
        return res.status(401).json({ error: 'No authorization header' });
      }

      const token = authHeader.replace('Bearer ', '');

      // Verify session
      const [session] = await sql`
        SELECT user_id, expires_at FROM user_sessions 
        WHERE token = ${token} AND expires_at > NOW()
      `;

      if (!session) {
        setCorsHeaders(res);
        return res.status(401).json({ error: 'Invalid or expired session' });
      }

      // Get user data
      const [user] = await sql`
        SELECT id, email, first_name, last_name, organization_id, created_at
        FROM users WHERE id = ${session.user_id}
      `;

      if (!user) {
        setCorsHeaders(res);
        return res.status(401).json({ error: 'User not found' });
      }

      setCorsHeaders(res);
      res.status(200).json({
        user
      });

    } else {
      setCorsHeaders(res);
      res.status(405).json({ error: 'Method not allowed' });
    }

  } catch (error) {
    console.error('Auth endpoint error:', error);
    setCorsHeaders(res);
    res.status(500).json({ 
      error: 'Internal server error' 
    });
  }
}
