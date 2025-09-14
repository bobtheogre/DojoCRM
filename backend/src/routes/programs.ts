// src/routes/programs.ts
import { Request, Response } from 'express';
import { db } from '../db/connection';
import { programs, locations, martialArtsStyles, organizations } from '../db/schema';
import { eq, and } from 'drizzle-orm';

// Get all programs for an organization
export async function getPrograms(req: Request, res: Response) {
  try {
    const { organizationId } = req.params;

    if (!organizationId) {
      return res.status(400).json({ error: 'Organization ID is required' });
    }

    const programsList = await db
      .select({
        id: programs.id,
        name: programs.name,
        description: programs.description,
        ageGroupMin: programs.ageGroupMin,
        ageGroupMax: programs.ageGroupMax,
        skillLevel: programs.skillLevel,
        maxStudents: programs.maxStudents,
        monthlyFee: programs.monthlyFee,
        registrationFee: programs.registrationFee,
        isActive: programs.isActive,
        location: {
          id: locations.id,
          name: locations.name,
        },
        martialArtsStyle: {
          id: martialArtsStyles.id,
          name: martialArtsStyles.name,
        },
        createdAt: programs.createdAt,
        updatedAt: programs.updatedAt,
      })
      .from(programs)
      .leftJoin(locations, eq(programs.locationId, locations.id))
      .leftJoin(martialArtsStyles, eq(programs.martialArtsStyleId, martialArtsStyles.id))
      .where(eq(programs.organizationId, organizationId))
      .orderBy(programs.name);

    res.json({ programs: programsList });
  } catch (error) {
    console.error('Error fetching programs:', error);
    res.status(500).json({ error: 'Failed to fetch programs' });
  }
}

// Create a new program
export async function createProgram(req: Request, res: Response) {
  try {
    const { organizationId } = req.params;
    const {
      locationId,
      martialArtsStyleId,
      name,
      description,
      ageGroupMin,
      ageGroupMax,
      skillLevel,
      maxStudents,
      monthlyFee,
      registrationFee
    } = req.body;

    if (!organizationId || !martialArtsStyleId || !name) {
      return res.status(400).json({ 
        error: 'Organization ID, martial arts style ID, and name are required' 
      });
    }

    const newProgram = await db.insert(programs).values({
      organizationId,
      locationId: locationId || null,
      martialArtsStyleId,
      name,
      description: description || null,
      ageGroupMin: ageGroupMin || null,
      ageGroupMax: ageGroupMax || null,
      skillLevel: skillLevel || null,
      maxStudents: maxStudents || null,
      monthlyFee: monthlyFee || null,
      registrationFee: registrationFee || null,
    }).returning();

    res.status(201).json({ program: newProgram[0] });
  } catch (error) {
    console.error('Error creating program:', error);
    res.status(500).json({ error: 'Failed to create program' });
  }
}

// Update a program
export async function updateProgram(req: Request, res: Response) {
  try {
    const { organizationId, programId } = req.params;
    const updateData = req.body;

    if (!organizationId || !programId) {
      return res.status(400).json({ 
        error: 'Organization ID and program ID are required' 
      });
    }

    const updatedProgram = await db
      .update(programs)
      .set({ ...updateData, updatedAt: new Date() })
      .where(
        and(
          eq(programs.id, programId),
          eq(programs.organizationId, organizationId)
        )
      )
      .returning();

    if (updatedProgram.length === 0) {
      return res.status(404).json({ error: 'Program not found' });
    }

    res.json({ program: updatedProgram[0] });
  } catch (error) {
    console.error('Error updating program:', error);
    res.status(500).json({ error: 'Failed to update program' });
  }
}

// Delete a program
export async function deleteProgram(req: Request, res: Response) {
  try {
    const { organizationId, programId } = req.params;

    if (!organizationId || !programId) {
      return res.status(400).json({ 
        error: 'Organization ID and program ID are required' 
      });
    }

    const deletedProgram = await db
      .delete(programs)
      .where(
        and(
          eq(programs.id, programId),
          eq(programs.organizationId, organizationId)
        )
      )
      .returning();

    if (deletedProgram.length === 0) {
      return res.status(404).json({ error: 'Program not found' });
    }

    res.json({ message: 'Program deleted successfully' });
  } catch (error) {
    console.error('Error deleting program:', error);
    res.status(500).json({ error: 'Failed to delete program' });
  }
}
