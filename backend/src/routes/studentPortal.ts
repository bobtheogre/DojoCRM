import { Router, Request, Response } from 'express';
import { db } from '../db/connection';
import { authMiddleware, AuthenticatedRequest } from '../middleware/auth';
import { 
  students, 
  organizations,
  events,
  eventRegistrations,
  payments,
  classes,
  attendance,
  userProfiles,
  userRoles
} from '../db/schema';
import { eq, and, or, desc, asc, gte, lte, inArray, isNull, sql } from 'drizzle-orm';

const router = Router();

// Apply auth middleware to all routes
router.use(authMiddleware);

// Get school branding based on subdomain (placeholder for now)
router.get('/branding/:subdomain', async (req: Request, res: Response) => {
  try {
    const { subdomain } = req.params;
    
    // For now, return default branding - this will work after migration
    res.json({
      schoolName: 'Dojo Academy',
      logoUrl: null,
      primaryColor: '#3B82F6',
      secondaryColor: '#1E40AF',
      accentColor: '#F59E0B',
      bannerImageUrl: null,
      welcomeMessage: 'Welcome to our martial arts community!',
      contactEmail: 'info@dojoacademy.com',
      contactPhone: '(555) 123-4567',
      socialMedia: {
        facebook: null,
        instagram: null,
        twitter: null,
        youtube: null
      }
    });
  } catch (error) {
    console.error('Error fetching school branding:', error);
    res.status(500).json({ error: 'Failed to fetch school branding' });
  }
});

// Get dashboard data for student/parent
router.get('/dashboard', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Get student data
    const studentData = await db
      .select()
      .from(students)
      .where(eq(students.userId, userId))
      .limit(1);

    if (studentData.length === 0) {
      return res.status(404).json({ error: 'Student not found' });
    }

    const student = studentData[0];

    // Get next class
    const nextClassData = await db
      .select({
        name: classes.name,
        time: sql`CASE 
          WHEN ${classes.scheduledDate} IS NOT NULL THEN ${classes.scheduledDate}
          ELSE CURRENT_DATE + ${classes.startTime}
        END`,
        instructor: sql`'Instructor Name'`
      })
      .from(classes)
      .where(
        gte(sql`CASE 
          WHEN ${classes.scheduledDate} IS NOT NULL THEN ${classes.scheduledDate}
          ELSE CURRENT_DATE + ${classes.startTime}
        END`, new Date())
      )
      .orderBy(asc(sql`CASE 
        WHEN ${classes.scheduledDate} IS NOT NULL THEN ${classes.scheduledDate}
        ELSE CURRENT_DATE + ${classes.startTime}
      END`))
      .limit(1);

    // Get upcoming events
    const upcomingEvents = await db
      .select({
        id: events.id,
        name: events.name,
        date: events.startDate,
        type: events.eventType,
        registered: sql<boolean>`EXISTS (
          SELECT 1 FROM ${eventRegistrations} 
          WHERE event_id = ${events.id} 
          AND student_id = ${student.id}
        )`
      })
      .from(events)
      .where(gte(events.startDate, new Date()))
      .orderBy(asc(events.startDate))
      .limit(5);

    // Get attendance stats
    const currentMonth = new Date();
    currentMonth.setDate(1);
    const lastMonth = new Date(currentMonth);
    lastMonth.setMonth(lastMonth.getMonth() - 1);

    const attendanceStats = await db
      .select({
        thisMonth: sql<number>`COUNT(CASE WHEN ${attendance.attendanceDate} >= ${currentMonth} THEN 1 END)`,
        lastMonth: sql<number>`COUNT(CASE WHEN ${attendance.attendanceDate} >= ${lastMonth} AND ${attendance.attendanceDate} < ${currentMonth} THEN 1 END)`
      })
      .from(attendance)
      .where(eq(attendance.studentId, student.id));

    res.json({
      student: {
        name: `${student.firstName} ${student.lastName}`,
        beltRank: student.beltRank || 'White Belt',
        program: 'Karate Program',
        nextClass: nextClassData[0] || null
      },
      subscription: {
        status: 'active',
        plan: 'Monthly Membership',
        nextBillingDate: '2025-10-08'
      },
      upcomingEvents,
      recentMessages: [], // Will be populated after migration
      announcements: [], // Will be populated after migration
      attendance: {
        thisMonth: attendanceStats[0]?.thisMonth || 0,
        lastMonth: attendanceStats[0]?.lastMonth || 0,
        streak: 0
      },
      achievements: []
    });
  } catch (error) {
    console.error('Error fetching dashboard data:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard data' });
  }
});

// Placeholder routes for messaging (will work after migration)
router.get('/conversations', async (req: AuthenticatedRequest, res: Response) => {
  res.json([]);
});

router.get('/conversations/:conversationId/messages', async (req: AuthenticatedRequest, res: Response) => {
  res.json([]);
});

router.post('/conversations/:conversationId/messages', async (req: AuthenticatedRequest, res: Response) => {
  res.status(501).json({ error: 'Messaging feature requires database migration' });
});

router.post('/conversations/:conversationId/read', async (req: AuthenticatedRequest, res: Response) => {
  res.json({ success: true });
});

// Get events (using existing events table)
router.get('/events', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Get student's organization
    const studentData = await db
      .select({ organizationId: students.organizationId })
      .from(students)
      .where(eq(students.userId, userId))
      .limit(1);

    if (studentData.length === 0) {
      return res.status(404).json({ error: 'Student not found' });
    }

    const upcomingEvents = await db
      .select({
        id: events.id,
        name: events.name,
        description: events.description,
        type: events.eventType,
        startDate: events.startDate,
        endDate: events.endDate,
        location: events.location,
        maxParticipants: events.maxParticipants,
        currentParticipants: sql<number>`(
          SELECT COUNT(*) FROM ${eventRegistrations} 
          WHERE event_id = ${events.id}
        )`,
        memberPrice: events.registrationFee,
        nonMemberPrice: events.registrationFee,
        earlyBirdPrice: sql<number>`NULL`,
        earlyBirdDeadline: sql<string>`NULL`,
        minAge: sql<number>`NULL`,
        maxAge: sql<number>`NULL`,
        minBeltRank: sql<string>`NULL`,
        requiredEquipment: sql<string[]>`ARRAY[]::text[]`,
        imageUrl: sql<string>`NULL`,
        registrationCloses: events.startDate, // Use start date as registration deadline
        tags: sql<string[]>`ARRAY[]::text[]`,
        isRegistered: sql<boolean>`EXISTS (
          SELECT 1 FROM ${eventRegistrations} 
          WHERE event_id = ${events.id} 
          AND student_id IN (
            SELECT id FROM ${students} WHERE user_id = ${userId}
          )
        )`,
        registrationStatus: sql<string>`(
          SELECT status FROM ${eventRegistrations} 
          WHERE event_id = ${events.id} 
          AND student_id IN (
            SELECT id FROM ${students} WHERE user_id = ${userId}
          )
          LIMIT 1
        )`
      })
      .from(events)
      .where(
        and(
          gte(events.startDate, new Date()),
          eq(events.status, 'planned')
        )
      )
      .orderBy(asc(events.startDate));

    res.json(upcomingEvents);
  } catch (error) {
    console.error('Error fetching events:', error);
    res.status(500).json({ error: 'Failed to fetch events' });
  }
});

// Register for an event
router.post('/events/:eventId/register', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    const { eventId } = req.params;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Get student
    const studentData = await db
      .select({ id: students.id })
      .from(students)
      .where(eq(students.userId, userId))
      .limit(1);

    if (studentData.length === 0) {
      return res.status(404).json({ error: 'Student not found' });
    }

    // Check if already registered
    const existing = await db
      .select()
      .from(eventRegistrations)
      .where(
        and(
          eq(eventRegistrations.eventId, eventId),
          eq(eventRegistrations.studentId, studentData[0].id)
        )
      )
      .limit(1);

    if (existing.length > 0) {
      return res.status(400).json({ error: 'Already registered for this event' });
    }

    // Get event details
    const event = await db
      .select()
      .from(events)
      .where(eq(events.id, eventId))
      .limit(1);

    if (event.length === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }

    // Create registration
    const registration = await db
      .insert(eventRegistrations)
      .values({
        eventId,
        studentId: studentData[0].id,
        registrationDate: new Date(),
        status: 'registered',
        paymentStatus: 'pending'
      })
      .returning();

    res.json({
      ...registration[0],
      status: 'confirmed'
    });
  } catch (error) {
    console.error('Error registering for event:', error);
    res.status(500).json({ error: 'Failed to register for event' });
  }
});

// Get unread message count (placeholder)
router.get('/messages/unread-count', async (req: AuthenticatedRequest, res: Response) => {
  res.json({ count: 0 });
});

// Get unread announcement count (placeholder)
router.get('/announcements/unread-count', async (req: AuthenticatedRequest, res: Response) => {
  res.json({ count: 0 });
});

export default router;