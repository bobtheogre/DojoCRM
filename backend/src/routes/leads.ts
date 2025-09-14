// src/routes/leads.ts
import { Request, Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth';
import { db } from '../db/connection';
import { leads, locations, users } from '../db/schema';
import { eq, and, desc, sql } from 'drizzle-orm';

// Get all leads for an organization
export async function getLeads(req: AuthenticatedRequest, res: Response) {
  try {
    const organizationId = req.params.organizationId || req.user?.organizationId;
    const { status, assignedTo } = req.query;

    if (!organizationId) {
      return res.status(400).json({ error: 'Organization ID is required' });
    }

    let query = db
      .select({
        id: leads.id,
        firstName: leads.firstName,
        lastName: leads.lastName,
        email: leads.email,
        phone: leads.phone,
        dateOfBirth: leads.dateOfBirth,
        guardianName: leads.guardianName,
        guardianEmail: leads.guardianEmail,
        guardianPhone: leads.guardianPhone,
        interestedProgram: leads.interestedProgram,
        source: leads.source,
        status: leads.status,
        notes: leads.notes,
        trialClassDate: leads.trialClassDate,
        followUpDate: leads.followUpDate,
        convertedAt: leads.convertedAt,
        location: {
          id: locations.id,
          name: locations.name,
        },
        assignedUser: {
          id: users.id,
          firstName: users.firstName,
          lastName: users.lastName,
          email: users.email,
        },
        createdAt: leads.createdAt,
        updatedAt: leads.updatedAt,
      })
      .from(leads)
      .leftJoin(locations, eq(leads.locationId, locations.id))
      .leftJoin(users, eq(leads.assignedTo, users.id))
      .where(eq(leads.organizationId, organizationId));

    // Add filters if provided
    let whereConditions = [eq(leads.organizationId, organizationId)];

    if (status) {
      whereConditions.push(eq(leads.status, status as any));
    }

    if (assignedTo) {
      whereConditions.push(eq(leads.assignedTo, assignedTo as string));
    }

    if (whereConditions.length > 1) {
      query = query.where(and(...whereConditions)) as any;
    }

    const leadsList = await query.orderBy(desc(leads.createdAt));

    res.json({ leads: leadsList });
  } catch (error) {
    console.error('Error fetching leads:', error);
    res.status(500).json({ error: 'Failed to fetch leads' });
  }
}

// Create a new lead
export async function createLead(req: AuthenticatedRequest, res: Response) {
  try {
    const organizationId = req.params.organizationId || req.user?.organizationId;
    const {
      locationId,
      firstName,
      lastName,
      email,
      phone,
      dateOfBirth,
      guardianName,
      guardianEmail,
      guardianPhone,
      interestedProgram,
      source,
      notes,
      assignedTo
    } = req.body;

    if (!organizationId || !firstName || !lastName) {
      return res.status(400).json({ 
        error: 'Organization ID, first name, and last name are required' 
      });
    }

    const newLead = await db.insert(leads).values({
      organizationId,
      locationId: locationId || null,
      firstName,
      lastName,
      email: email || null,
      phone: phone || null,
      dateOfBirth: dateOfBirth || null,
      guardianName: guardianName || null,
      guardianEmail: guardianEmail || null,
      guardianPhone: guardianPhone || null,
      interestedProgram: interestedProgram || null,
      source: source || null,
      notes: notes || null,
      assignedTo: assignedTo || null,
    }).returning();

    res.status(201).json({ lead: newLead[0] });
  } catch (error) {
    console.error('Error creating lead:', error);
    res.status(500).json({ error: 'Failed to create lead' });
  }
}

// Update a lead
export async function updateLead(req: AuthenticatedRequest, res: Response) {
  try {
    const organizationId = req.params.organizationId || req.user?.organizationId;
    const { leadId } = req.params;
    const updateData = req.body;

    if (!organizationId || !leadId) {
      return res.status(400).json({ 
        error: 'Organization ID and lead ID are required' 
      });
    }

    // If status is being updated to 'converted', set convertedAt timestamp
    if (updateData.status === 'converted' && !updateData.convertedAt) {
      updateData.convertedAt = new Date();
    }

    const updatedLead = await db
      .update(leads)
      .set({ ...updateData, updatedAt: new Date() })
      .where(
        and(
          eq(leads.id, leadId),
          eq(leads.organizationId, organizationId)
        )
      )
      .returning();

    if (updatedLead.length === 0) {
      return res.status(404).json({ error: 'Lead not found' });
    }

    res.json({ lead: updatedLead[0] });
  } catch (error) {
    console.error('Error updating lead:', error);
    res.status(500).json({ error: 'Failed to update lead' });
  }
}

// Delete a lead
export async function deleteLead(req: AuthenticatedRequest, res: Response) {
  try {
    const organizationId = req.params.organizationId || req.user?.organizationId;
    const { leadId } = req.params;

    if (!organizationId || !leadId) {
      return res.status(400).json({ 
        error: 'Organization ID and lead ID are required' 
      });
    }

    const deletedLead = await db
      .delete(leads)
      .where(
        and(
          eq(leads.id, leadId),
          eq(leads.organizationId, organizationId)
        )
      )
      .returning();

    if (deletedLead.length === 0) {
      return res.status(404).json({ error: 'Lead not found' });
    }

    res.json({ message: 'Lead deleted successfully' });
  } catch (error) {
    console.error('Error deleting lead:', error);
    res.status(500).json({ error: 'Failed to delete lead' });
  }
}

// Get lead statistics for dashboard
export async function getLeadStats(req: AuthenticatedRequest, res: Response) {
  try {
    const organizationId = req.params.organizationId || req.user?.organizationId;

    if (!organizationId) {
      return res.status(400).json({ error: 'Organization ID is required' });
    }

    const stats = await db
      .select({
        status: leads.status,
        count: sql<number>`count(*)::int`,
      })
      .from(leads)
      .where(eq(leads.organizationId, organizationId))
      .groupBy(leads.status);

    // Transform to a more usable format
    const leadStats = {
      total: 0,
      new: 0,
      contacted: 0,
      trial_scheduled: 0,
      trial_attended: 0,
      converted: 0,
      lost: 0,
    };

    stats.forEach(stat => {
      leadStats.total += stat.count;
      if (stat.status in leadStats) {
        leadStats[stat.status as keyof typeof leadStats] = stat.count;
      }
    });

    res.json({ stats: leadStats });
  } catch (error) {
    console.error('Error fetching lead stats:', error);
    res.status(500).json({ error: 'Failed to fetch lead statistics' });
  }
}
