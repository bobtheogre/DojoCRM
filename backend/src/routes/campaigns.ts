import express from 'express';
import { eq, and, gte, lte, sql } from 'drizzle-orm';
import { db } from '../db/connection';
import { campaigns, leads, leadSourceMetrics } from '../db/schema';
import { authMiddleware, AuthenticatedRequest } from '../middleware/auth';

const router = express.Router();

// Apply auth middleware to all routes
router.use(authMiddleware);

// Get all campaigns for organization
router.get('/', async (req: AuthenticatedRequest, res) => {
  try {
    const organizationId = req.user?.organizationId;
    if (!organizationId) {
      return res.status(400).json({ error: 'Organization ID not found' });
    }

    const allCampaigns = await db
      .select()
      .from(campaigns)
      .where(eq(campaigns.organizationId, organizationId))
      .orderBy(campaigns.createdAt);

    res.json(allCampaigns);
  } catch (error) {
    console.error('Error fetching campaigns:', error);
    res.status(500).json({ error: 'Failed to fetch campaigns' });
  }
});

// Get campaign by ID
router.get('/:id', async (req: AuthenticatedRequest, res) => {
  try {
    const organizationId = req.user?.organizationId;
    const campaignId = req.params.id;

    const campaign = await db
      .select()
      .from(campaigns)
      .where(
        and(
          eq(campaigns.id, campaignId),
          eq(campaigns.organizationId, organizationId)
        )
      )
      .limit(1);

    if (!campaign.length) {
      return res.status(404).json({ error: 'Campaign not found' });
    }

    res.json(campaign[0]);
  } catch (error) {
    console.error('Error fetching campaign:', error);
    res.status(500).json({ error: 'Failed to fetch campaign' });
  }
});

// Create new campaign
router.post('/', async (req: AuthenticatedRequest, res) => {
  try {
    const organizationId = req.user?.organizationId;
    const userId = req.user?.id;

    const newCampaign = await db
      .insert(campaigns)
      .values({
        ...req.body,
        organizationId,
        createdBy: userId,
        updatedBy: userId,
      })
      .returning();

    res.status(201).json(newCampaign[0]);
  } catch (error) {
    console.error('Error creating campaign:', error);
    res.status(500).json({ error: 'Failed to create campaign' });
  }
});

// Update campaign
router.put('/:id', async (req: AuthenticatedRequest, res) => {
  try {
    const organizationId = req.user?.organizationId;
    const userId = req.user?.id;
    const campaignId = req.params.id;

    const updatedCampaign = await db
      .update(campaigns)
      .set({
        ...req.body,
        updatedBy: userId,
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(campaigns.id, campaignId),
          eq(campaigns.organizationId, organizationId)
        )
      )
      .returning();

    if (!updatedCampaign.length) {
      return res.status(404).json({ error: 'Campaign not found' });
    }

    res.json(updatedCampaign[0]);
  } catch (error) {
    console.error('Error updating campaign:', error);
    res.status(500).json({ error: 'Failed to update campaign' });
  }
});

// Delete campaign
router.delete('/:id', async (req: AuthenticatedRequest, res) => {
  try {
    const organizationId = req.user?.organizationId;
    const campaignId = req.params.id;

    const deleted = await db
      .delete(campaigns)
      .where(
        and(
          eq(campaigns.id, campaignId),
          eq(campaigns.organizationId, organizationId)
        )
      )
      .returning();

    if (!deleted.length) {
      return res.status(404).json({ error: 'Campaign not found' });
    }

    res.json({ message: 'Campaign deleted successfully' });
  } catch (error) {
    console.error('Error deleting campaign:', error);
    res.status(500).json({ error: 'Failed to delete campaign' });
  }
});

// Get campaign metrics
router.get('/:id/metrics', async (req: AuthenticatedRequest, res) => {
  try {
    const organizationId = req.user?.organizationId;
    const campaignId = req.params.id;

    // Get campaign
    const campaign = await db
      .select()
      .from(campaigns)
      .where(
        and(
          eq(campaigns.id, campaignId),
          eq(campaigns.organizationId, organizationId)
        )
      )
      .limit(1);

    if (!campaign.length) {
      return res.status(404).json({ error: 'Campaign not found' });
    }

    // Get leads associated with this campaign
    const campaignLeads = await db
      .select({
        total: sql<number>`count(*)`,
        converted: sql<number>`count(*) filter (where status = 'converted')`,
      })
      .from(leads)
      .where(
        and(
          eq(leads.organizationId, organizationId),
          eq(leads.campaignId, campaignId)
        )
      );

    const metrics = {
      campaign: campaign[0],
      leads: {
        total: campaignLeads[0]?.total || 0,
        converted: campaignLeads[0]?.converted || 0,
        conversionRate: campaignLeads[0]?.total > 0 
          ? (campaignLeads[0]?.converted / campaignLeads[0]?.total) * 100 
          : 0,
      },
      costPerLead: campaign[0].spent && campaignLeads[0]?.total > 0
        ? Number(campaign[0].spent) / campaignLeads[0].total
        : 0,
      roi: campaign[0].spent && campaignLeads[0]?.converted > 0
        ? ((campaignLeads[0].converted * 1500) - Number(campaign[0].spent)) / Number(campaign[0].spent) * 100
        : 0,
    };

    res.json(metrics);
  } catch (error) {
    console.error('Error fetching campaign metrics:', error);
    res.status(500).json({ error: 'Failed to fetch campaign metrics' });
  }
});

// Get lead source metrics
router.get('/metrics/sources', async (req: AuthenticatedRequest, res) => {
  try {
    const organizationId = req.user?.organizationId;
    const { startDate, endDate } = req.query;

    let whereConditions = [eq(leadSourceMetrics.organizationId, organizationId)];

    if (startDate) {
      whereConditions.push(gte(leadSourceMetrics.date, new Date(startDate as string)));
    }

    if (endDate) {
      whereConditions.push(lte(leadSourceMetrics.date, new Date(endDate as string)));
    }

    const query = db
      .select()
      .from(leadSourceMetrics)
      .where(and(...whereConditions));

    const metrics = await query;
    res.json(metrics);
  } catch (error) {
    console.error('Error fetching source metrics:', error);
    res.status(500).json({ error: 'Failed to fetch source metrics' });
  }
});

export default router;