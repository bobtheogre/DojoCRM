// src/routes/guardians.ts
import { Request, Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth';
import { db } from '../db/connection';
import { guardians, students, users } from '../db/schema';
import { eq, and } from 'drizzle-orm';

// Get all guardians for a student
export async function getStudentGuardians(req: AuthenticatedRequest, res: Response) {
  try {
    const { studentId } = req.params;
    const organizationId = req.user?.organizationId;

    if (!studentId || !organizationId) {
      return res.status(400).json({ error: 'Student ID and organization ID are required' });
    }

    // Verify student belongs to organization
    const student = await db
      .select()
      .from(students)
      .where(and(
        eq(students.id, studentId),
        eq(students.organizationId, organizationId)
      ))
      .limit(1);

    if (student.length === 0) {
      return res.status(404).json({ error: 'Student not found' });
    }

    // Get guardians
    const guardianList = await db
      .select()
      .from(guardians)
      .where(eq(guardians.studentId, studentId))
      .orderBy(guardians.isPrimary, guardians.createdAt);

    res.json({ guardians: guardianList });
  } catch (error) {
    console.error('Error fetching guardians:', error);
    res.status(500).json({ error: 'Failed to fetch guardians' });
  }
}

// Create a new guardian
export async function createGuardian(req: AuthenticatedRequest, res: Response) {
  try {
    const { studentId } = req.params;
    const organizationId = req.user?.organizationId;
    const guardianData = req.body;

    if (!studentId || !organizationId) {
      return res.status(400).json({ error: 'Student ID and organization ID are required' });
    }

    // Verify student belongs to organization
    const student = await db
      .select()
      .from(students)
      .where(and(
        eq(students.id, studentId),
        eq(students.organizationId, organizationId)
      ))
      .limit(1);

    if (student.length === 0) {
      return res.status(404).json({ error: 'Student not found' });
    }

    // If this guardian is primary, unset other primaries
    if (guardianData.isPrimary) {
      await db
        .update(guardians)
        .set({ isPrimary: false })
        .where(eq(guardians.studentId, studentId));
    }

    // Create guardian
    const newGuardian = await db
      .insert(guardians)
      .values({
        ...guardianData,
        studentId,
        organizationId,
      })
      .returning();

    res.status(201).json({ guardian: newGuardian[0] });
  } catch (error) {
    console.error('Error creating guardian:', error);
    res.status(500).json({ error: 'Failed to create guardian' });
  }
}

// Update a guardian
export async function updateGuardian(req: AuthenticatedRequest, res: Response) {
  try {
    const { studentId, guardianId } = req.params;
    const organizationId = req.user?.organizationId;
    const updateData = req.body;

    if (!studentId || !guardianId || !organizationId) {
      return res.status(400).json({ 
        error: 'Student ID, guardian ID, and organization ID are required' 
      });
    }

    // If updating to primary, unset other primaries
    if (updateData.isPrimary) {
      await db
        .update(guardians)
        .set({ isPrimary: false })
        .where(and(
          eq(guardians.studentId, studentId),
          eq(guardians.organizationId, organizationId)
        ));
    }

    const updatedGuardian = await db
      .update(guardians)
      .set({ ...updateData, updatedAt: new Date() })
      .where(and(
        eq(guardians.id, guardianId),
        eq(guardians.studentId, studentId),
        eq(guardians.organizationId, organizationId)
      ))
      .returning();

    if (updatedGuardian.length === 0) {
      return res.status(404).json({ error: 'Guardian not found' });
    }

    res.json({ guardian: updatedGuardian[0] });
  } catch (error) {
    console.error('Error updating guardian:', error);
    res.status(500).json({ error: 'Failed to update guardian' });
  }
}

// Delete a guardian
export async function deleteGuardian(req: AuthenticatedRequest, res: Response) {
  try {
    const { studentId, guardianId } = req.params;
    const organizationId = req.user?.organizationId;

    if (!studentId || !guardianId || !organizationId) {
      return res.status(400).json({ 
        error: 'Student ID, guardian ID, and organization ID are required' 
      });
    }

    const deletedGuardian = await db
      .delete(guardians)
      .where(and(
        eq(guardians.id, guardianId),
        eq(guardians.studentId, studentId),
        eq(guardians.organizationId, organizationId)
      ))
      .returning();

    if (deletedGuardian.length === 0) {
      return res.status(404).json({ error: 'Guardian not found' });
    }

    res.json({ message: 'Guardian deleted successfully' });
  } catch (error) {
    console.error('Error deleting guardian:', error);
    res.status(500).json({ error: 'Failed to delete guardian' });
  }
}

// Bulk create guardians (useful when creating a student with guardians)
export async function bulkCreateGuardians(req: AuthenticatedRequest, res: Response) {
  try {
    const { studentId } = req.params;
    const organizationId = req.user?.organizationId;
    const { guardians: guardiansList } = req.body;

    if (!studentId || !organizationId || !guardiansList || !Array.isArray(guardiansList)) {
      return res.status(400).json({ 
        error: 'Student ID, organization ID, and guardians array are required' 
      });
    }

    // Verify student belongs to organization
    const student = await db
      .select()
      .from(students)
      .where(and(
        eq(students.id, studentId),
        eq(students.organizationId, organizationId)
      ))
      .limit(1);

    if (student.length === 0) {
      return res.status(404).json({ error: 'Student not found' });
    }

    // Ensure only one primary guardian
    let hasPrimary = false;
    const processedGuardians = guardiansList.map(g => {
      if (g.isPrimary) {
        if (hasPrimary) {
          g.isPrimary = false;
        } else {
          hasPrimary = true;
        }
      }
      return {
        ...g,
        studentId,
        organizationId,
      };
    });

    // Create all guardians
    const newGuardians = await db
      .insert(guardians)
      .values(processedGuardians)
      .returning();

    res.status(201).json({ guardians: newGuardians });
  } catch (error) {
    console.error('Error bulk creating guardians:', error);
    res.status(500).json({ error: 'Failed to create guardians' });
  }
}