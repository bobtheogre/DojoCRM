import { Router, Response } from 'express';
import { AuthenticatedRequest, authenticateStackAuth } from '../middleware/stackAuth';
import { db } from '../db/connection';
import { users, organizations } from '../db/schema';
import { eq } from 'drizzle-orm';

const router = Router();

// Get current authenticated user
router.get('/me', authenticateStackAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'User not found' });
      return;
    }

    // Get organization details
    const [organization] = await db
      .select({
        id: organizations.id,
        name: organizations.name,
        slug: organizations.slug,
      })
      .from(organizations)
      .where(eq(organizations.id, req.user.organizationId))
      .limit(1);

    res.json({
      id: req.user.id,
      email: req.user.email,
      firstName: req.user.firstName,
      lastName: req.user.lastName,
      role: req.user.role,
      organization: organization,
      stackAuthId: req.user.stackAuthId,
      profileImageUrl: req.stackAuthUser?.profileImageUrl,
      emailVerified: req.stackAuthUser?.primaryEmailVerified,
      oauthProviders: req.stackAuthUser?.oauthProviders,
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update user profile
router.put('/profile', authenticateStackAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'User not found' });
      return;
    }

    const { firstName, lastName, schoolName } = req.body;

    // Update user
    const [updatedUser] = await db
      .update(users)
      .set({
        firstName: firstName || req.user.firstName,
        lastName: lastName || req.user.lastName,
        schoolName: schoolName || undefined,
        updatedAt: new Date(),
      })
      .where(eq(users.id, req.user.id))
      .returning({
        id: users.id,
        email: users.email,
        firstName: users.firstName,
        lastName: users.lastName,
        role: users.role,
        organizationId: users.organizationId,
        stackAuthId: users.stackAuthId,
      });

    res.json({
      message: 'Profile updated successfully',
      user: updatedUser,
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Link existing account to Stack Auth (for migration)
router.post('/link-account', authenticateStackAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user || !req.stackAuthUser) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }

    // This endpoint allows users to link their existing DojoCRM account
    // to their Stack Auth account if they already had an account
    res.json({
      message: 'Account successfully linked to Stack Auth',
      user: req.user,
      stackAuthUser: {
        id: req.stackAuthUser.id,
        email: req.stackAuthUser.primaryEmail,
        verified: req.stackAuthUser.primaryEmailVerified,
        providers: req.stackAuthUser.oauthProviders,
      },
    });
  } catch (error) {
    console.error('Link account error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get authentication status and configuration
router.get('/config', (req, res: Response) => {
  res.json({
    projectId: process.env.STACK_AUTH_PROJECT_ID,
    authUrl: `https://api.stack-auth.com/api/v1/projects/${process.env.STACK_AUTH_PROJECT_ID}`,
    googleAuthEnabled: true,
    emailPasswordEnabled: true,
  });
});

export default router;
