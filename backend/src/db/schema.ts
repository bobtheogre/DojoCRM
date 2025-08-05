import { pgTable, uuid, varchar, text, boolean, timestamp, integer, jsonb } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// Users table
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
}));

export const organizationsRelations = relations(organizations, ({ many }) => ({
  users: many(users),
  knowledgeBasePages: many(knowledgeBasePages),
  knowledgeBaseFiles: many(knowledgeBaseFiles),
  students: many(students),
}));

export const studentsRelations = relations(students, ({ one }) => ({
  user: one(users, {
    fields: [students.userId],
    references: [users.id],
  }),
  organization: one(organizations, {
    fields: [students.organizationId],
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

// Export types
export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Organization = typeof organizations.$inferSelect;
export type NewOrganization = typeof organizations.$inferInsert;
export type KnowledgeBasePage = typeof knowledgeBasePages.$inferSelect;
export type NewKnowledgeBasePage = typeof knowledgeBasePages.$inferInsert;
export type KnowledgeBaseFile = typeof knowledgeBaseFiles.$inferSelect;
export type NewKnowledgeBaseFile = typeof knowledgeBaseFiles.$inferInsert;
export type Student = typeof students.$inferSelect;
export type NewStudent = typeof students.$inferInsert;
