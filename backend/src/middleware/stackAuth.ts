import { Request, Response, NextFunction } from 'express';
import jwksClient from 'jwks-rsa';
import jwt from 'jsonwebtoken';
import axios from 'axios';
import { db } from '../db/connection';
import { users, organizations } from '../db/schema';
import { eq } from 'drizzle-orm';

interface StackAuthUser {
  id: string;
  email: string;
  displayName?: string;
  profileImageUrl?: string;
  primaryEmail: string;
  primaryEmailVerified: boolean;
  oauthProviders: Array<{
    id: string;
    email: string;
    accountId: string;
  }>;
}

interface StackAuthTokenPayload {
  sub: string; // User ID
  email: string;
  email_verified: boolean;
  iss: string;
  aud: string;
  exp: number;
  iat: number;
  project_id: string;
}

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email: string;
    firstName?: string;
    lastName?: string;
    role: string;
    organizationId: string;
    stackAuthId: string;
  };
  stackAuthUser?: StackAuthUser;
}

// JWKS client for verifying Stack Auth tokens
const client = jwksClient({
  jwksUri: process.env.STACK_AUTH_JWKS_URL!,
  requestHeaders: {}, // Optional
  timeout: 30000, // Defaults to 30s
});

function getKey(header: any, callback: any) {
  client.getSigningKey(header.kid, (err, key) => {
    if (err) {
      return callback(err);
    }
    const signingKey = key!.getPublicKey();
    callback(null, signingKey);
  });
}

export async function authenticateStackAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({ error: 'No token provided' });
      return;
    }

    const token = authHeader.substring(7);

    // Verify the JWT token using JWKS
    const decoded = await new Promise<StackAuthTokenPayload>((resolve, reject) => {
      jwt.verify(token, getKey, {
        audience: process.env.STACK_AUTH_PROJECT_ID,
        issuer: `https://api.stack-auth.com/api/v1/projects/${process.env.STACK_AUTH_PROJECT_ID}`,
        algorithms: ['RS256']
      }, (err, decoded) => {
        if (err) {
          reject(err);
        } else {
          resolve(decoded as StackAuthTokenPayload);
        }
      });
    });

    // Get detailed user info from Stack Auth API
    const stackAuthUser = await getStackAuthUser(token);
    req.stackAuthUser = stackAuthUser;

    // Find or create user in our database
    let user = await findOrCreateUser(stackAuthUser, decoded);
    req.user = user;

    next();
  } catch (error) {
    console.error('Stack Auth verification failed:', error);
    res.status(401).json({ error: 'Invalid token' });
  }
}

async function getStackAuthUser(token: string): Promise<StackAuthUser> {
  try {
    const response = await axios.get(`${process.env.STACK_AUTH_API_URL}/current-user`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'x-stack-project-id': process.env.STACK_AUTH_PROJECT_ID,
      }
    });
    
    return response.data;
  } catch (error) {
    console.error('Failed to fetch Stack Auth user:', error);
    throw new Error('Failed to fetch user from Stack Auth');
  }
}

async function findOrCreateUser(stackAuthUser: StackAuthUser, tokenPayload: StackAuthTokenPayload) {
  // First, try to find user by Stack Auth ID
  let [existingUser] = await db
    .select()
    .from(users)
    .where(eq(users.stackAuthId, stackAuthUser.id))
    .limit(1);

  if (existingUser) {
    // Update user info if needed
    const [updatedUser] = await db
      .update(users)
      .set({
        email: stackAuthUser.primaryEmail,
        updatedAt: new Date(),
      })
      .where(eq(users.id, existingUser.id))
      .returning({
        id: users.id,
        email: users.email,
        firstName: users.firstName,
        lastName: users.lastName,
        role: users.role,
        organizationId: users.organizationId,
        stackAuthId: users.stackAuthId,
      });
    
    return updatedUser;
  }

  // If not found by Stack Auth ID, try by email
  [existingUser] = await db
    .select()
    .from(users)
    .where(eq(users.email, stackAuthUser.primaryEmail))
    .limit(1);

  if (existingUser) {
    // Link existing user to Stack Auth
    const [updatedUser] = await db
      .update(users)
      .set({
        stackAuthId: stackAuthUser.id,
        updatedAt: new Date(),
      })
      .where(eq(users.id, existingUser.id))
      .returning({
        id: users.id,
        email: users.email,
        firstName: users.firstName,
        lastName: users.lastName,
        role: users.role,
        organizationId: users.organizationId,
        stackAuthId: users.stackAuthId,
      });
    
    return updatedUser;
  }

  // Create new user
  const displayName = stackAuthUser.displayName || stackAuthUser.primaryEmail.split('@')[0];
  const nameParts = displayName.split(' ');
  const firstName = nameParts[0] || 'User';
  const lastName = nameParts.slice(1).join(' ') || '';

  // Check if user signed up with Google OAuth
  const isGoogleAuth = stackAuthUser.oauthProviders?.some(provider => 
    provider.id.includes('google')
  );

  // Create personal organization for the user
  const orgSlug = `user-${stackAuthUser.id}-${Date.now()}`;
  const [newOrg] = await db
    .insert(organizations)
    .values({
      name: `${firstName}'s Organization`,
      slug: orgSlug,
      description: isGoogleAuth ? 'Created via Google Sign-In' : 'Personal organization',
    })
    .returning({ id: organizations.id });

  // Create the user
  const [newUser] = await db
    .insert(users)
    .values({
      email: stackAuthUser.primaryEmail,
      password: 'stack-auth', // Placeholder since we use Stack Auth
      firstName,
      lastName,
      organizationId: newOrg.id,
      role: 'student',
      stackAuthId: stackAuthUser.id,
      isActive: stackAuthUser.primaryEmailVerified,
    })
    .returning({
      id: users.id,
      email: users.email,
      firstName: users.firstName,
      lastName: users.lastName,
      role: users.role,
      organizationId: users.organizationId,
      stackAuthId: users.stackAuthId,
    });

  return newUser;
}

// Optional: Middleware for protecting routes (same interface as before)
export const authenticateToken = authenticateStackAuth;
