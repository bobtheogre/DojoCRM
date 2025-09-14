import { Request, Response, NextFunction } from 'express';
import { supabase, db } from '../db/connection';
import { users } from '../db/schema';
import { eq } from 'drizzle-orm';

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email: string;
    role?: string;
    organizationId?: string;
  };
}

export const authenticateToken = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      res.status(401).json({ error: 'Access token required' });
      return;
    }

    // Verify the JWT token with Supabase
    const { data: { user }, error } = await supabase.auth.getUser(token);

    if (error || !user) {
      res.status(401).json({ error: 'Invalid or expired token' });
      return;
    }

    // Get user's organization information from the database
    let organizationId = user.user_metadata?.organization_id;
    let role = user.user_metadata?.role || 'user';

    // If organization info is not in metadata, fetch from database
    if (!organizationId) {
      try {
        const dbUser = await db
          .select({
            organizationId: users.organizationId,
            role: users.role,
          })
          .from(users)
          .where(eq(users.email, user.email || ''))
          .limit(1);

        if (dbUser.length > 0) {
          organizationId = dbUser[0].organizationId;
          role = dbUser[0].role;
        }
      } catch (dbError) {
        console.error('Error fetching user organization:', dbError);
        // Continue with basic auth - some endpoints may not need organizationId
      }
    }

    req.user = {
      id: user.id,
      email: user.email || '',
      role,
      organizationId,
    };

    next();
  } catch (error) {
    res.status(403).json({ error: 'Invalid token' });
  }
};

export const requireRole = (roles: string[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }

    if (!roles.includes(req.user.role || 'user')) {
      res.status(403).json({ error: 'Insufficient permissions' });
      return;
    }

    next();
  };
};

// Alias for backwards compatibility and cleaner imports
export const authMiddleware = authenticateToken;
