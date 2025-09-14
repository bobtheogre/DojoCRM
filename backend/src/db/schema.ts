import { pgTable, uuid, varchar, text, boolean, timestamp, integer, jsonb, decimal, pgEnum } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// Enums
export const userRoleType = pgEnum('user_role_type', ['super_admin', 'admin', 'instructor', 'staff', 'student']);
export const leadStatusType = pgEnum('lead_status_type', ['new', 'contacted', 'trial_scheduled', 'trial_attended', 'converted', 'lost']);
export const paymentStatusType = pgEnum('payment_status_type', ['pending', 'completed', 'failed', 'refunded']);
export const classStatusType = pgEnum('class_status_type', ['scheduled', 'in_progress', 'completed', 'cancelled']);

// Organizations table
export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  password: varchar('password', { length: 255 }).notNull(),
  firstName: varchar('first_name', { length: 100 }),
  lastName: varchar('last_name', { length: 100 }),
  schoolName: varchar('school_name', { length: 255 }),
  organizationId: uuid('organization_id').notNull(),
  role: varchar('role', { length: 50 }).notNull().default('student'), // student, instructor, admin
  isActive: boolean('is_active').notNull().default(true),
  stackAuthId: varchar('stack_auth_id', { length: 255 }).unique(), // Stack Auth user ID
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

// Organizations table
export const organizations = pgTable('organizations', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: varchar('name', { length: 255 }).notNull(),
  slug: varchar('slug', { length: 255 }).notNull().unique(),
  description: text('description'),
  website: varchar('website', { length: 255 }),
  phone: varchar('phone', { length: 20 }),
  email: varchar('email', { length: 255 }),
  addressLine1: varchar('address_line1', { length: 255 }),
  addressLine2: varchar('address_line2', { length: 255 }),
  city: varchar('city', { length: 100 }),
  state: varchar('state', { length: 100 }),
  postalCode: varchar('postal_code', { length: 20 }),
  country: varchar('country', { length: 100 }).default('United States'),
  timezone: varchar('timezone', { length: 50 }).default('America/New_York'),
  logoUrl: text('logo_url'),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

// Locations table
export const locations = pgTable('locations', {
  id: uuid('id').primaryKey().defaultRandom(),
  organizationId: uuid('organization_id').notNull().references(() => organizations.id, { onDelete: 'cascade' }),
  name: varchar('name', { length: 200 }).notNull(),
  slug: varchar('slug', { length: 100 }).notNull(),
  description: text('description'),
  addressLine1: varchar('address_line1', { length: 255 }).notNull(),
  addressLine2: varchar('address_line2', { length: 255 }),
  city: varchar('city', { length: 100 }).notNull(),
  state: varchar('state', { length: 100 }).notNull(),
  postalCode: varchar('postal_code', { length: 20 }).notNull(),
  country: varchar('country', { length: 100 }).default('United States'),
  phone: varchar('phone', { length: 20 }),
  email: varchar('email', { length: 255 }),
  capacity: integer('capacity'),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

// Martial Arts Styles table
export const martialArtsStyles = pgTable('martial_arts_styles', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: varchar('name', { length: 100 }).notNull().unique(),
  description: text('description'),
  originCountry: varchar('origin_country', { length: 100 }),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

// Belt Ranks table
export const beltRanks = pgTable('belt_ranks', {
  id: uuid('id').primaryKey().defaultRandom(),
  martialArtsStyleId: uuid('martial_arts_style_id').notNull().references(() => martialArtsStyles.id, { onDelete: 'cascade' }),
  name: varchar('name', { length: 100 }).notNull(),
  color: varchar('color', { length: 50 }),
  orderIndex: integer('order_index').notNull(),
  description: text('description'),
  requirements: text('requirements'),
  minimumTimeMonths: integer('minimum_time_months'),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

// Programs table
export const programs = pgTable('programs', {
  id: uuid('id').primaryKey().defaultRandom(),
  organizationId: uuid('organization_id').notNull().references(() => organizations.id, { onDelete: 'cascade' }),
  locationId: uuid('location_id').references(() => locations.id, { onDelete: 'cascade' }),
  martialArtsStyleId: uuid('martial_arts_style_id').notNull().references(() => martialArtsStyles.id),
  name: varchar('name', { length: 200 }).notNull(),
  description: text('description'),
  ageGroupMin: integer('age_group_min'),
  ageGroupMax: integer('age_group_max'),
  skillLevel: varchar('skill_level', { length: 50 }),
  maxStudents: integer('max_students'),
  monthlyFee: decimal('monthly_fee', { precision: 10, scale: 2 }),
  registrationFee: decimal('registration_fee', { precision: 10, scale: 2 }),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

// Leads table
export const leads = pgTable('leads', {
  id: uuid('id').primaryKey().defaultRandom(),
  organizationId: uuid('organization_id').notNull().references(() => organizations.id, { onDelete: 'cascade' }),
  locationId: uuid('location_id').references(() => locations.id, { onDelete: 'set null' }),
  firstName: varchar('first_name', { length: 100 }).notNull(),
  lastName: varchar('last_name', { length: 100 }).notNull(),
  email: varchar('email', { length: 255 }),
  phone: varchar('phone', { length: 20 }),
  dateOfBirth: varchar('date_of_birth', { length: 10 }),
  guardianName: varchar('guardian_name', { length: 100 }),
  guardianEmail: varchar('guardian_email', { length: 255 }),
  guardianPhone: varchar('guardian_phone', { length: 20 }),
  interestedProgram: varchar('interested_program', { length: 200 }),
  source: varchar('source', { length: 100 }),
  sourceDetails: jsonb('source_details'),
  campaignId: varchar('campaign_id', { length: 255 }),
  utmSource: varchar('utm_source', { length: 255 }),
  utmMedium: varchar('utm_medium', { length: 255 }),
  utmCampaign: varchar('utm_campaign', { length: 255 }),
  utmTerm: varchar('utm_term', { length: 255 }),
  utmContent: varchar('utm_content', { length: 255 }),
  referrerUrl: text('referrer_url'),
  landingPage: text('landing_page'),
  ipAddress: varchar('ip_address', { length: 45 }),
  deviceType: varchar('device_type', { length: 50 }),
  browser: varchar('browser', { length: 100 }),
  status: leadStatusType('status').notNull().default('new'),
  notes: text('notes'),
  trialClassDate: timestamp('trial_class_date'),
  followUpDate: timestamp('follow_up_date'),
  assignedTo: uuid('assigned_to').references(() => users.id, { onDelete: 'set null' }),
  convertedAt: timestamp('converted_at'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

// Classes table
export const classes = pgTable('classes', {
  id: uuid('id').primaryKey().defaultRandom(),
  organizationId: uuid('organization_id').notNull().references(() => organizations.id, { onDelete: 'cascade' }),
  locationId: uuid('location_id').references(() => locations.id, { onDelete: 'cascade' }),
  programId: uuid('program_id').references(() => programs.id, { onDelete: 'cascade' }),
  instructorId: uuid('instructor_id').references(() => users.id, { onDelete: 'set null' }),
  name: varchar('name', { length: 200 }).notNull(),
  description: text('description'),
  scheduledDate: timestamp('scheduled_date').notNull(),
  duration: integer('duration').notNull(), // minutes
  maxStudents: integer('max_students'),
  status: classStatusType('status').notNull().default('scheduled'),
  notes: text('notes'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

// Class Attendance table
export const classAttendance = pgTable('class_attendance', {
  id: uuid('id').primaryKey().defaultRandom(),
  classId: uuid('class_id').notNull().references(() => classes.id, { onDelete: 'cascade' }),
  studentId: uuid('student_id').notNull().references(() => students.id, { onDelete: 'cascade' }),
  attended: boolean('attended').notNull().default(false),
  checkedInAt: timestamp('checked_in_at'),
  notes: text('notes'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

// Campaign type enum
export const campaignType = pgEnum('campaign_type', ['awareness', 'conversion', 'retargeting', 'seasonal', 'event']);
export const campaignStatus = pgEnum('campaign_status', ['active', 'paused', 'completed']);

// Campaigns table
export const campaigns = pgTable('campaigns', {
  id: uuid('id').primaryKey().defaultRandom(),
  organizationId: uuid('organization_id').notNull().references(() => organizations.id, { onDelete: 'cascade' }),
  name: varchar('name', { length: 255 }).notNull(),
  source: varchar('source', { length: 100 }).notNull(),
  type: campaignType('type').notNull(),
  status: campaignStatus('status').notNull().default('active'),
  budget: decimal('budget', { precision: 10, scale: 2 }),
  spent: decimal('spent', { precision: 10, scale: 2 }).default('0'),
  startDate: timestamp('start_date').notNull(),
  endDate: timestamp('end_date'),
  targetMetrics: jsonb('target_metrics'),
  actualMetrics: jsonb('actual_metrics'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
  createdBy: uuid('created_by').references(() => users.id),
  updatedBy: uuid('updated_by').references(() => users.id),
});

// Lead Source Metrics table
export const leadSourceMetrics = pgTable('lead_source_metrics', {
  id: uuid('id').primaryKey().defaultRandom(),
  organizationId: uuid('organization_id').notNull().references(() => organizations.id, { onDelete: 'cascade' }),
  source: varchar('source', { length: 100 }).notNull(),
  date: timestamp('date').notNull(),
  totalLeads: integer('total_leads').default(0),
  convertedLeads: integer('converted_leads').default(0),
  totalRevenue: decimal('total_revenue', { precision: 10, scale: 2 }).default('0'),
  costPerLead: decimal('cost_per_lead', { precision: 10, scale: 2 }),
  conversionRate: decimal('conversion_rate', { precision: 5, scale: 2 }),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

// Payments table
export const payments = pgTable('payments', {
  id: uuid('id').primaryKey().defaultRandom(),
  organizationId: uuid('organization_id').notNull().references(() => organizations.id, { onDelete: 'cascade' }),
  studentId: uuid('student_id').references(() => students.id, { onDelete: 'cascade' }),
  amount: decimal('amount', { precision: 10, scale: 2 }).notNull(),
  paymentDate: timestamp('payment_date').notNull().defaultNow(),
  paymentMethod: varchar('payment_method', { length: 50 }).notNull(), // cash, card, bank_transfer, etc.
  status: paymentStatusType('status').notNull().default('pending'),
  description: text('description'),
  stripePaymentIntentId: varchar('stripe_payment_intent_id', { length: 255 }),
  dueDate: timestamp('due_date'),
  paidAt: timestamp('paid_at'),
  createdBy: uuid('created_by').references(() => users.id, { onDelete: 'set null' }),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

// Knowledge Base Pages table
export const knowledgeBasePages = pgTable('knowledge_base_pages', {
  id: uuid('id').primaryKey().defaultRandom(),
  title: varchar('title', { length: 255 }).notNull(),
  slug: varchar('slug', { length: 255 }).notNull().unique(),
  content: jsonb('content').notNull().default({}),
  isPublished: boolean('is_published').notNull().default(false),
  createdBy: uuid('created_by').notNull().references(() => users.id, { onDelete: 'cascade' }),
  organizationId: uuid('organization_id').notNull().references(() => organizations.id, { onDelete: 'cascade' }),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
  tags: text('tags').array(),
  category: varchar('category', { length: 100 }),
  metaDescription: text('meta_description'),
  viewCount: integer('view_count').notNull().default(0),
});

// Knowledge Base Files table
export const knowledgeBaseFiles = pgTable('knowledge_base_files', {
  id: uuid('id').primaryKey().defaultRandom(),
  fileName: varchar('file_name', { length: 255 }).notNull(),
  fileUrl: text('file_url').notNull(),
  fileType: varchar('file_type', { length: 100 }).notNull(),
  fileSize: integer('file_size').notNull(),
  uploadedBy: uuid('uploaded_by').notNull().references(() => users.id, { onDelete: 'cascade' }),
  organizationId: uuid('organization_id').notNull().references(() => organizations.id, { onDelete: 'cascade' }),
  pageId: uuid('page_id').references(() => knowledgeBasePages.id, { onDelete: 'set null' }),
  storagePath: text('storage_path').notNull(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  altText: text('alt_text'),
  description: text('description'),
});

// Students table for managing dojo students
export const students = pgTable('students', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }),
  organizationId: uuid('organization_id').references(() => organizations.id, { onDelete: 'cascade' }),
  studentNumber: varchar('student_number', { length: 50 }).unique(),
  dateOfBirth: varchar('date_of_birth', { length: 10 }), // YYYY-MM-DD format
  emergencyContactName: varchar('emergency_contact_name', { length: 100 }),
  emergencyContactPhone: varchar('emergency_contact_phone', { length: 20 }),
  medicalConditions: text('medical_conditions'),
  beltRank: varchar('belt_rank', { length: 50 }).default('White Belt'),
  joinDate: varchar('join_date', { length: 10 }), // YYYY-MM-DD format
  status: varchar('status', { length: 20 }).default('active'), // active, inactive, suspended
  photoUrl: text('photo_url'),
  photoThumbnailUrl: text('photo_thumbnail_url'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

// Guardian relationship type enum
export const guardianRelationshipType = pgEnum('guardian_relationship_type', ['mother', 'father', 'guardian', 'grandparent', 'other']);

// Guardians table
export const guardians = pgTable('guardians', {
  id: uuid('id').primaryKey().defaultRandom(),
  studentId: uuid('student_id').notNull().references(() => students.id, { onDelete: 'cascade' }),
  organizationId: uuid('organization_id').notNull().references(() => organizations.id, { onDelete: 'cascade' }),
  firstName: varchar('first_name', { length: 100 }).notNull(),
  lastName: varchar('last_name', { length: 100 }).notNull(),
  relationship: guardianRelationshipType('relationship').notNull(),
  email: varchar('email', { length: 255 }).notNull(),
  phone: varchar('phone', { length: 20 }).notNull(),
  alternatePhone: varchar('alternate_phone', { length: 20 }),
  addressLine1: varchar('address_line1', { length: 255 }),
  addressLine2: varchar('address_line2', { length: 255 }),
  city: varchar('city', { length: 100 }),
  state: varchar('state', { length: 100 }),
  postalCode: varchar('postal_code', { length: 20 }),
  isPrimary: boolean('is_primary').notNull().default(false),
  canPickup: boolean('can_pickup').notNull().default(true),
  receiveNotifications: boolean('receive_notifications').notNull().default(true),
  notes: text('notes'),
  photoUrl: text('photo_url'),
  photoThumbnailUrl: text('photo_thumbnail_url'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ one, many }) => ({
  organization: one(organizations, {
    fields: [users.organizationId],
    references: [organizations.id],
  }),
  createdPages: many(knowledgeBasePages),
  uploadedFiles: many(knowledgeBaseFiles),
  student: one(students),
  assignedLeads: many(leads),
  instructorClasses: many(classes),
  createdPayments: many(payments),
  createdCampaigns: many(campaigns),
  updatedCampaigns: many(campaigns),
}));

export const organizationsRelations = relations(organizations, ({ many }) => ({
  users: many(users),
  knowledgeBasePages: many(knowledgeBasePages),
  knowledgeBaseFiles: many(knowledgeBaseFiles),
  students: many(students),
  locations: many(locations),
  programs: many(programs),
  leads: many(leads),
  classes: many(classes),
  payments: many(payments),
  campaigns: many(campaigns),
  leadSourceMetrics: many(leadSourceMetrics),
}));

export const locationsRelations = relations(locations, ({ one, many }) => ({
  organization: one(organizations, {
    fields: [locations.organizationId],
    references: [organizations.id],
  }),
  programs: many(programs),
  leads: many(leads),
  classes: many(classes),
}));

export const martialArtsStylesRelations = relations(martialArtsStyles, ({ many }) => ({
  beltRanks: many(beltRanks),
  programs: many(programs),
}));

export const beltRanksRelations = relations(beltRanks, ({ one }) => ({
  martialArtsStyle: one(martialArtsStyles, {
    fields: [beltRanks.martialArtsStyleId],
    references: [martialArtsStyles.id],
  }),
}));

export const programsRelations = relations(programs, ({ one, many }) => ({
  organization: one(organizations, {
    fields: [programs.organizationId],
    references: [organizations.id],
  }),
  location: one(locations, {
    fields: [programs.locationId],
    references: [locations.id],
  }),
  martialArtsStyle: one(martialArtsStyles, {
    fields: [programs.martialArtsStyleId],
    references: [martialArtsStyles.id],
  }),
  classes: many(classes),
}));

export const leadsRelations = relations(leads, ({ one }) => ({
  organization: one(organizations, {
    fields: [leads.organizationId],
    references: [organizations.id],
  }),
  location: one(locations, {
    fields: [leads.locationId],
    references: [locations.id],
  }),
  assignedUser: one(users, {
    fields: [leads.assignedTo],
    references: [users.id],
  }),
}));

export const classesRelations = relations(classes, ({ one, many }) => ({
  organization: one(organizations, {
    fields: [classes.organizationId],
    references: [organizations.id],
  }),
  location: one(locations, {
    fields: [classes.locationId],
    references: [locations.id],
  }),
  program: one(programs, {
    fields: [classes.programId],
    references: [programs.id],
  }),
  instructor: one(users, {
    fields: [classes.instructorId],
    references: [users.id],
  }),
  attendance: many(classAttendance),
}));

export const classAttendanceRelations = relations(classAttendance, ({ one }) => ({
  class: one(classes, {
    fields: [classAttendance.classId],
    references: [classes.id],
  }),
  student: one(students, {
    fields: [classAttendance.studentId],
    references: [students.id],
  }),
}));

export const paymentsRelations = relations(payments, ({ one }) => ({
  organization: one(organizations, {
    fields: [payments.organizationId],
    references: [organizations.id],
  }),
  student: one(students, {
    fields: [payments.studentId],
    references: [students.id],
  }),
  createdBy: one(users, {
    fields: [payments.createdBy],
    references: [users.id],
  }),
}));

export const studentsRelations = relations(students, ({ one, many }) => ({
  user: one(users, {
    fields: [students.userId],
    references: [users.id],
  }),
  organization: one(organizations, {
    fields: [students.organizationId],
    references: [organizations.id],
  }),
  attendance: many(classAttendance),
  payments: many(payments),
  guardians: many(guardians),
}));

export const guardiansRelations = relations(guardians, ({ one }) => ({
  student: one(students, {
    fields: [guardians.studentId],
    references: [students.id],
  }),
  organization: one(organizations, {
    fields: [guardians.organizationId],
    references: [organizations.id],
  }),
}));

export const knowledgeBasePagesRelations = relations(knowledgeBasePages, ({ one, many }) => ({
  author: one(users, {
    fields: [knowledgeBasePages.createdBy],
    references: [users.id],
  }),
  organization: one(organizations, {
    fields: [knowledgeBasePages.organizationId],
    references: [organizations.id],
  }),
  files: many(knowledgeBaseFiles),
}));

export const knowledgeBaseFilesRelations = relations(knowledgeBaseFiles, ({ one }) => ({
  uploader: one(users, {
    fields: [knowledgeBaseFiles.uploadedBy],
    references: [users.id],
  }),
  organization: one(organizations, {
    fields: [knowledgeBaseFiles.organizationId],
    references: [organizations.id],
  }),
  page: one(knowledgeBasePages, {
    fields: [knowledgeBaseFiles.pageId],
    references: [knowledgeBasePages.id],
  }),
}));

export const campaignsRelations = relations(campaigns, ({ one }) => ({
  organization: one(organizations, {
    fields: [campaigns.organizationId],
    references: [organizations.id],
  }),
  createdBy: one(users, {
    fields: [campaigns.createdBy],
    references: [users.id],
  }),
  updatedBy: one(users, {
    fields: [campaigns.updatedBy],
    references: [users.id],
  }),
}));

export const leadSourceMetricsRelations = relations(leadSourceMetrics, ({ one }) => ({
  organization: one(organizations, {
    fields: [leadSourceMetrics.organizationId],
    references: [organizations.id],
  }),
}));

// Export types
export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Organization = typeof organizations.$inferSelect;
export type NewOrganization = typeof organizations.$inferInsert;
export type Location = typeof locations.$inferSelect;
export type NewLocation = typeof locations.$inferInsert;
export type MartialArtsStyle = typeof martialArtsStyles.$inferSelect;
export type NewMartialArtsStyle = typeof martialArtsStyles.$inferInsert;
export type BeltRank = typeof beltRanks.$inferSelect;
export type NewBeltRank = typeof beltRanks.$inferInsert;
export type Program = typeof programs.$inferSelect;
export type NewProgram = typeof programs.$inferInsert;
export type Lead = typeof leads.$inferSelect;
export type NewLead = typeof leads.$inferInsert;
export type Class = typeof classes.$inferSelect;
export type NewClass = typeof classes.$inferInsert;
export type ClassAttendance = typeof classAttendance.$inferSelect;
export type NewClassAttendance = typeof classAttendance.$inferInsert;
export type Payment = typeof payments.$inferSelect;
export type NewPayment = typeof payments.$inferInsert;
export type KnowledgeBasePage = typeof knowledgeBasePages.$inferSelect;
export type NewKnowledgeBasePage = typeof knowledgeBasePages.$inferInsert;
export type KnowledgeBaseFile = typeof knowledgeBaseFiles.$inferSelect;
export type NewKnowledgeBaseFile = typeof knowledgeBaseFiles.$inferInsert;
export type Student = typeof students.$inferSelect;
export type NewStudent = typeof students.$inferInsert;
export type Campaign = typeof campaigns.$inferSelect;
export type NewCampaign = typeof campaigns.$inferInsert;
export type LeadSourceMetric = typeof leadSourceMetrics.$inferSelect;
export type NewLeadSourceMetric = typeof leadSourceMetrics.$inferInsert;
