// src/routes/classes.ts
import { Request, Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth';
import { db } from '../db/connection';
import { classes, locations, programs, users, classAttendance, students } from '../db/schema';
import { eq, and, desc, gte, lte, between } from 'drizzle-orm';

// Get all classes for an organization
export async function getClasses(req: AuthenticatedRequest, res: Response) {
  try {
    const organizationId = req.params.organizationId || req.user?.organizationId;
    const { startDate, endDate, instructorId, locationId, status } = req.query;

    if (!organizationId) {
      return res.status(400).json({ error: 'Organization ID is required' });
    }

    let query = db
      .select({
        id: classes.id,
        name: classes.name,
        description: classes.description,
        scheduledDate: classes.scheduledDate,
        duration: classes.duration,
        maxStudents: classes.maxStudents,
        status: classes.status,
        notes: classes.notes,
        location: {
          id: locations.id,
          name: locations.name,
        },
        program: {
          id: programs.id,
          name: programs.name,
        },
        instructor: {
          id: users.id,
          firstName: users.firstName,
          lastName: users.lastName,
          email: users.email,
        },
        createdAt: classes.createdAt,
        updatedAt: classes.updatedAt,
      })
      .from(classes)
      .leftJoin(locations, eq(classes.locationId, locations.id))
      .leftJoin(programs, eq(classes.programId, programs.id))
      .leftJoin(users, eq(classes.instructorId, users.id))
      .where(eq(classes.organizationId, organizationId));

    // Add filters if provided
    let whereConditions = [eq(classes.organizationId, organizationId)];

    if (startDate && endDate) {
      whereConditions.push(between(classes.scheduledDate, new Date(startDate as string), new Date(endDate as string)));
    } else if (startDate) {
      whereConditions.push(gte(classes.scheduledDate, new Date(startDate as string)));
    } else if (endDate) {
      whereConditions.push(lte(classes.scheduledDate, new Date(endDate as string)));
    }

    if (instructorId) {
      whereConditions.push(eq(classes.instructorId, instructorId as string));
    }

    if (locationId) {
      whereConditions.push(eq(classes.locationId, locationId as string));
    }

    if (status) {
      whereConditions.push(eq(classes.status, status as any));
    }

    if (whereConditions.length > 1) {
      query = query.where(and(...whereConditions)) as any;
    }

    const classesList = await query.orderBy(classes.scheduledDate);

    res.json({ classes: classesList });
  } catch (error) {
    console.error('Error fetching classes:', error);
    res.status(500).json({ error: 'Failed to fetch classes' });
  }
}

// Create a new class
export async function createClass(req: AuthenticatedRequest, res: Response) {
  try {
    const organizationId = req.params.organizationId || req.user?.organizationId;
    const {
      locationId,
      programId,
      instructorId,
      name,
      description,
      scheduledDate,
      duration,
      maxStudents,
      notes
    } = req.body;

    if (!organizationId || !name || !scheduledDate || !duration) {
      return res.status(400).json({ 
        error: 'Organization ID, name, scheduled date, and duration are required' 
      });
    }

    const newClass = await db.insert(classes).values({
      organizationId,
      locationId: locationId || null,
      programId: programId || null,
      instructorId: instructorId || null,
      name,
      description: description || null,
      scheduledDate: new Date(scheduledDate),
      duration,
      maxStudents: maxStudents || null,
      notes: notes || null,
    }).returning();

    res.status(201).json({ class: newClass[0] });
  } catch (error) {
    console.error('Error creating class:', error);
    res.status(500).json({ error: 'Failed to create class' });
  }
}

// Update a class
export async function updateClass(req: AuthenticatedRequest, res: Response) {
  try {
    const organizationId = req.params.organizationId || req.user?.organizationId;
    const { classId } = req.params;
    const updateData = req.body;

    if (!organizationId || !classId) {
      return res.status(400).json({ 
        error: 'Organization ID and class ID are required' 
      });
    }

    // Convert scheduledDate to Date object if provided
    if (updateData.scheduledDate) {
      updateData.scheduledDate = new Date(updateData.scheduledDate);
    }

    const updatedClass = await db
      .update(classes)
      .set({ ...updateData, updatedAt: new Date() })
      .where(
        and(
          eq(classes.id, classId),
          eq(classes.organizationId, organizationId)
        )
      )
      .returning();

    if (updatedClass.length === 0) {
      return res.status(404).json({ error: 'Class not found' });
    }

    res.json({ class: updatedClass[0] });
  } catch (error) {
    console.error('Error updating class:', error);
    res.status(500).json({ error: 'Failed to update class' });
  }
}

// Delete a class
export async function deleteClass(req: AuthenticatedRequest, res: Response) {
  try {
    const organizationId = req.params.organizationId || req.user?.organizationId;
    const { classId } = req.params;

    if (!organizationId || !classId) {
      return res.status(400).json({ 
        error: 'Organization ID and class ID are required' 
      });
    }

    const deletedClass = await db
      .delete(classes)
      .where(
        and(
          eq(classes.id, classId),
          eq(classes.organizationId, organizationId)
        )
      )
      .returning();

    if (deletedClass.length === 0) {
      return res.status(404).json({ error: 'Class not found' });
    }

    res.json({ message: 'Class deleted successfully' });
  } catch (error) {
    console.error('Error deleting class:', error);
    res.status(500).json({ error: 'Failed to delete class' });
  }
}

// Get class attendance
export async function getClassAttendance(req: AuthenticatedRequest, res: Response) {
  try {
    const organizationId = req.params.organizationId || req.user?.organizationId;
    const { classId } = req.params;

    if (!organizationId || !classId) {
      return res.status(400).json({ 
        error: 'Organization ID and class ID are required' 
      });
    }

    const attendance = await db
      .select({
        id: classAttendance.id,
        attended: classAttendance.attended,
        checkedInAt: classAttendance.checkedInAt,
        notes: classAttendance.notes,
        student: {
          id: students.id,
          userId: students.userId,
          studentNumber: students.studentNumber,
        },
        studentUser: {
          firstName: users.firstName,
          lastName: users.lastName,
          email: users.email,
        },
        createdAt: classAttendance.createdAt,
      })
      .from(classAttendance)
      .leftJoin(students, eq(classAttendance.studentId, students.id))
      .leftJoin(users, eq(students.userId, users.id))
      .where(eq(classAttendance.classId, classId));

    res.json({ attendance });
  } catch (error) {
    console.error('Error fetching class attendance:', error);
    res.status(500).json({ error: 'Failed to fetch class attendance' });
  }
}

// Record or update attendance
export async function recordAttendance(req: AuthenticatedRequest, res: Response) {
  try {
    const organizationId = req.params.organizationId || req.user?.organizationId;
    const { classId } = req.params;
    const { studentId, attended, notes } = req.body;

    if (!organizationId || !classId || !studentId) {
      return res.status(400).json({ 
        error: 'Organization ID, class ID, and student ID are required' 
      });
    }

    // Check if attendance record already exists
    const existingAttendance = await db
      .select()
      .from(classAttendance)
      .where(
        and(
          eq(classAttendance.classId, classId),
          eq(classAttendance.studentId, studentId)
        )
      )
      .limit(1);

    if (existingAttendance.length > 0) {
      // Update existing record
      const updatedAttendance = await db
        .update(classAttendance)
        .set({
          attended: attended || false,
          checkedInAt: attended ? new Date() : null,
          notes: notes || null,
        })
        .where(eq(classAttendance.id, existingAttendance[0].id))
        .returning();

      res.json({ attendance: updatedAttendance[0] });
    } else {
      // Create new record
      const newAttendance = await db
        .insert(classAttendance)
        .values({
          classId,
          studentId,
          attended: attended || false,
          checkedInAt: attended ? new Date() : null,
          notes: notes || null,
        })
        .returning();

      res.status(201).json({ attendance: newAttendance[0] });
    }
  } catch (error) {
    console.error('Error recording attendance:', error);
    res.status(500).json({ error: 'Failed to record attendance' });
  }
}
