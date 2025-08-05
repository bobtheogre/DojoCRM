import { pgTable, uuid, varchar, text, boolean, timestamp, integer, date, time, decimal, json } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// Users table for authentication and basic user info
export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  firstName: varchar('first_name', { length: 100 }).notNull(),
  lastName: varchar('last_name', { length: 100 }).notNull(),
  phone: varchar('phone', { length: 20 }),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

// Dojos table for managing martial arts schools
export const dojos = pgTable('dojos', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: varchar('name', { length: 255 }).notNull(),
  description: text('description'),
  addressLine1: varchar('address_line1', { length: 255 }).notNull(),
  addressLine2: varchar('address_line2', { length: 255 }),
  city: varchar('city', { length: 100 }).notNull(),
  stateProvince: varchar('state_province', { length: 100 }).notNull(),
  postalCode: varchar('postal_code', { length: 20 }).notNull(),
  country: varchar('country', { length: 100 }).notNull().default('United States'),
  phone: varchar('phone', { length: 20 }),
  email: varchar('email', { length: 255 }),
  websiteUrl: varchar('website_url', { length: 500 }),
  ownerId: uuid('owner_id').references(() => users.id),
  headInstructorId: uuid('head_instructor_id').references(() => users.id),
  establishedDate: date('established_date'),
  martialArtsStyle: varchar('martial_arts_style', { length: 100 }),
  maxStudents: integer('max_students').default(200),
  monthlyFeeDefault: decimal('monthly_fee_default', { precision: 10, scale: 2 }),
  isActive: boolean('is_active').default(true),
  businessHours: json('business_hours'),
  amenities: text('amenities').array(),
  socialMedia: json('social_media'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

// Students table for managing dojo students
export const students = pgTable('students', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }),
  dojoId: uuid('dojo_id').references(() => dojos.id),
  studentNumber: varchar('student_number', { length: 50 }).unique(),
  dateOfBirth: date('date_of_birth'),
  emergencyContactName: varchar('emergency_contact_name', { length: 100 }),
  emergencyContactPhone: varchar('emergency_contact_phone', { length: 20 }),
  medicalConditions: text('medical_conditions'),
  beltRank: varchar('belt_rank', { length: 50 }).default('White Belt'),
  joinDate: date('join_date').defaultNow(),
  status: varchar('status', { length: 20 }).default('active'), // active, inactive, suspended
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

// Leads table for potential students
export const leads = pgTable('leads', {
  id: uuid('id').primaryKey().defaultRandom(),
  dojoId: uuid('dojo_id').references(() => dojos.id),
  firstName: varchar('first_name', { length: 100 }).notNull(),
  lastName: varchar('last_name', { length: 100 }).notNull(),
  email: varchar('email', { length: 255 }),
  phone: varchar('phone', { length: 20 }),
  age: integer('age'),
  source: varchar('source', { length: 100 }), // how they heard about us
  status: varchar('status', { length: 20 }).default('new'), // new, contacted, trial_scheduled, trial_completed, enrolled, lost
  notes: text('notes'),
  assignedTo: uuid('assigned_to').references(() => users.id),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

// Classes table for martial arts classes
export const classes = pgTable('classes', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: varchar('name', { length: 100 }).notNull(),
  description: text('description'),
  dojoId: uuid('dojo_id').references(() => dojos.id),
  instructorId: uuid('instructor_id').references(() => users.id),
  maxCapacity: integer('max_capacity').default(20),
  durationMinutes: integer('duration_minutes').default(60),
  dayOfWeek: varchar('day_of_week', { length: 10 }).notNull(), // Monday, Tuesday, etc.
  startTime: time('start_time').notNull(),
  endTime: time('end_time').notNull(),
  isActive: boolean('is_active').default(true),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

// Class enrollments table (many-to-many between students and classes)
export const classEnrollments = pgTable('class_enrollments', {
  id: uuid('id').primaryKey().defaultRandom(),
  studentId: uuid('student_id').references(() => students.id, { onDelete: 'cascade' }),
  classId: uuid('class_id').references(() => classes.id, { onDelete: 'cascade' }),
  enrollmentDate: date('enrollment_date').defaultNow(),
  status: varchar('status', { length: 20 }).default('active'), // active, dropped, on_hold
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

// Class attendance tracking
export const classAttendance = pgTable('class_attendance', {
  id: uuid('id').primaryKey().defaultRandom(),
  studentId: uuid('student_id').references(() => students.id, { onDelete: 'cascade' }),
  classId: uuid('class_id').references(() => classes.id, { onDelete: 'cascade' }),
  attendanceDate: date('attendance_date').notNull(),
  status: varchar('status', { length: 20 }).default('present'), // present, absent, excused
  notes: text('notes'),
  checkedInAt: timestamp('checked_in_at'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

// Staff table for dojo employees and instructors
export const staff = pgTable('staff', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }),
  dojoId: uuid('dojo_id').references(() => dojos.id),
  employeeNumber: varchar('employee_number', { length: 50 }).unique(),
  role: varchar('role', { length: 50 }).notNull(), // instructor, assistant_instructor, admin, receptionist, manager
  department: varchar('department', { length: 50 }), // instruction, administration, maintenance
  hireDateActual: date('hire_date_actual'),
  terminationDate: date('termination_date'),
  hourlyRate: decimal('hourly_rate', { precision: 10, scale: 2 }),
  monthlysalary: decimal('monthly_salary', { precision: 10, scale: 2 }),
  certifications: json('certifications'), // martial arts certifications, CPR, etc.
  permissions: json('permissions'), // system permissions
  isActive: boolean('is_active').default(true),
  emergencyContactName: varchar('emergency_contact_name', { length: 100 }),
  emergencyContactPhone: varchar('emergency_contact_phone', { length: 20 }),
  bankAccountInfo: text('bank_account_info'), // encrypted
  taxId: varchar('tax_id', { length: 50 }), // encrypted
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

// Membership plans for different types of memberships
export const membershipPlans = pgTable('membership_plans', {
  id: uuid('id').primaryKey().defaultRandom(),
  dojoId: uuid('dojo_id').references(() => dojos.id),
  name: varchar('name', { length: 100 }).notNull(),
  description: text('description'),
  monthlyPrice: decimal('monthly_price', { precision: 10, scale: 2 }).notNull(),
  setupFee: decimal('setup_fee', { precision: 10, scale: 2 }).default('0'),
  contractLengthMonths: integer('contract_length_months').default(1), // 1 = month-to-month
  classesPerWeek: integer('classes_per_week'), // null = unlimited
  includedServices: json('included_services'), // personal training, gear, etc.
  restrictions: json('restrictions'), // age, belt level, etc.
  isActive: boolean('is_active').default(true),
  popularPlan: boolean('popular_plan').default(false),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

// Student memberships linking students to their plans
export const studentMemberships = pgTable('student_memberships', {
  id: uuid('id').primaryKey().defaultRandom(),
  studentId: uuid('student_id').references(() => students.id, { onDelete: 'cascade' }),
  membershipPlanId: uuid('membership_plan_id').references(() => membershipPlans.id),
  startDate: date('start_date').notNull(),
  endDate: date('end_date'), // null for ongoing
  status: varchar('status', { length: 20 }).default('active'), // active, suspended, cancelled, expired
  autoRenew: boolean('auto_renew').default(true),
  customMonthlyPrice: decimal('custom_monthly_price', { precision: 10, scale: 2 }), // override plan price
  notes: text('notes'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

// Billing and payments
export const invoices = pgTable('invoices', {
  id: uuid('id').primaryKey().defaultRandom(),
  invoiceNumber: varchar('invoice_number', { length: 50 }).unique().notNull(),
  studentId: uuid('student_id').references(() => students.id),
  dojoId: uuid('dojo_id').references(() => dojos.id),
  membershipId: uuid('membership_id').references(() => studentMemberships.id),
  invoiceDate: date('invoice_date').notNull(),
  dueDate: date('due_date').notNull(),
  subtotal: decimal('subtotal', { precision: 10, scale: 2 }).notNull(),
  taxAmount: decimal('tax_amount', { precision: 10, scale: 2 }).default('0'),
  totalAmount: decimal('total_amount', { precision: 10, scale: 2 }).notNull(),
  status: varchar('status', { length: 20 }).default('pending'), // pending, paid, overdue, cancelled
  paymentMethod: varchar('payment_method', { length: 50 }), // credit_card, bank_transfer, cash, check
  paidDate: date('paid_date'),
  paidAmount: decimal('paid_amount', { precision: 10, scale: 2 }).default('0'),
  notes: text('notes'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

// Invoice line items for detailed billing
export const invoiceLineItems = pgTable('invoice_line_items', {
  id: uuid('id').primaryKey().defaultRandom(),
  invoiceId: uuid('invoice_id').references(() => invoices.id, { onDelete: 'cascade' }),
  description: varchar('description', { length: 255 }).notNull(),
  quantity: integer('quantity').default(1),
  unitPrice: decimal('unit_price', { precision: 10, scale: 2 }).notNull(),
  totalPrice: decimal('total_price', { precision: 10, scale: 2 }).notNull(),
  itemType: varchar('item_type', { length: 50 }), // membership, gear, private_lesson, testing_fee
  itemReferenceId: uuid('item_reference_id'), // reference to specific item
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

// Payments received
export const payments = pgTable('payments', {
  id: uuid('id').primaryKey().defaultRandom(),
  paymentNumber: varchar('payment_number', { length: 50 }).unique().notNull(),
  invoiceId: uuid('invoice_id').references(() => invoices.id),
  studentId: uuid('student_id').references(() => students.id),
  dojoId: uuid('dojo_id').references(() => dojos.id),
  amount: decimal('amount', { precision: 10, scale: 2 }).notNull(),
  paymentDate: date('payment_date').notNull(),
  paymentMethod: varchar('payment_method', { length: 50 }).notNull(),
  transactionId: varchar('transaction_id', { length: 100 }), // from payment processor
  status: varchar('status', { length: 20 }).default('completed'), // completed, pending, failed, refunded
  processedBy: uuid('processed_by').references(() => users.id),
  notes: text('notes'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

// Inventory management for gear and equipment
export const inventory = pgTable('inventory', {
  id: uuid('id').primaryKey().defaultRandom(),
  dojoId: uuid('dojo_id').references(() => dojos.id),
  name: varchar('name', { length: 255 }).notNull(),
  description: text('description'),
  category: varchar('category', { length: 100 }), // uniforms, belts, protective_gear, training_equipment, retail
  sku: varchar('sku', { length: 50 }).unique(),
  barcode: varchar('barcode', { length: 50 }),
  brand: varchar('brand', { length: 100 }),
  size: varchar('size', { length: 50 }),
  color: varchar('color', { length: 50 }),
  purchasePrice: decimal('purchase_price', { precision: 10, scale: 2 }),
  retailPrice: decimal('retail_price', { precision: 10, scale: 2 }),
  currentStock: integer('current_stock').default(0),
  minimumStock: integer('minimum_stock').default(0),
  maximumStock: integer('maximum_stock'),
  location: varchar('location', { length: 100 }), // storage location in dojo
  supplier: varchar('supplier', { length: 100 }),
  lastRestocked: date('last_restocked'),
  isActive: boolean('is_active').default(true),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

// Inventory transactions for stock movements
export const inventoryTransactions = pgTable('inventory_transactions', {
  id: uuid('id').primaryKey().defaultRandom(),
  inventoryId: uuid('inventory_id').references(() => inventory.id),
  transactionType: varchar('transaction_type', { length: 50 }).notNull(), // purchase, sale, adjustment, loss, return
  quantity: integer('quantity').notNull(), // positive for incoming, negative for outgoing
  unitPrice: decimal('unit_price', { precision: 10, scale: 2 }),
  totalValue: decimal('total_value', { precision: 10, scale: 2 }),
  relatedStudentId: uuid('related_student_id').references(() => students.id), // if sold to student
  relatedInvoiceId: uuid('related_invoice_id').references(() => invoices.id), // if part of invoice
  notes: text('notes'),
  processedBy: uuid('processed_by').references(() => users.id),
  transactionDate: date('transaction_date').notNull(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

// Events and tournaments
export const events = pgTable('events', {
  id: uuid('id').primaryKey().defaultRandom(),
  dojoId: uuid('dojo_id').references(() => dojos.id),
  name: varchar('name', { length: 255 }).notNull(),
  description: text('description'),
  eventType: varchar('event_type', { length: 50 }), // tournament, seminar, belt_test, demonstration, social
  startDate: date('start_date').notNull(),
  endDate: date('end_date'),
  startTime: time('start_time'),
  endTime: time('end_time'),
  location: text('location'), // can be different from dojo
  maxParticipants: integer('max_participants'),
  registrationFee: decimal('registration_fee', { precision: 10, scale: 2 }).default('0'),
  registrationDeadline: date('registration_deadline'),
  requiresApproval: boolean('requires_approval').default(false),
  isPublic: boolean('is_public').default(true), // visible to students/public
  status: varchar('status', { length: 20 }).default('planned'), // planned, active, completed, cancelled
  organizer: uuid('organizer').references(() => users.id),
  instructions: text('instructions'),
  requirements: json('requirements'), // belt level, age, etc.
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

// Event registrations
export const eventRegistrations = pgTable('event_registrations', {
  id: uuid('id').primaryKey().defaultRandom(),
  eventId: uuid('event_id').references(() => events.id, { onDelete: 'cascade' }),
  studentId: uuid('student_id').references(() => students.id, { onDelete: 'cascade' }),
  registrationDate: timestamp('registration_date').notNull().defaultNow(),
  status: varchar('status', { length: 20 }).default('registered'), // registered, approved, waitlisted, cancelled
  paymentStatus: varchar('payment_status', { length: 20 }).default('pending'), // pending, paid, refunded
  notes: text('notes'),
  checkedIn: boolean('checked_in').default(false),
  checkedInAt: timestamp('checked_in_at'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

// Belt testing and promotions
export const beltTests = pgTable('belt_tests', {
  id: uuid('id').primaryKey().defaultRandom(),
  dojoId: uuid('dojo_id').references(() => dojos.id),
  testName: varchar('test_name', { length: 255 }).notNull(),
  testDate: date('test_date').notNull(),
  testingFee: decimal('testing_fee', { precision: 10, scale: 2 }).default('0'),
  examiner: uuid('examiner').references(() => users.id), // testing instructor
  martialArtStyle: varchar('martial_art_style', { length: 100 }),
  notes: text('notes'),
  status: varchar('status', { length: 20 }).default('scheduled'), // scheduled, in_progress, completed, cancelled
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

// Belt test participants and results
export const beltTestResults = pgTable('belt_test_results', {
  id: uuid('id').primaryKey().defaultRandom(),
  beltTestId: uuid('belt_test_id').references(() => beltTests.id, { onDelete: 'cascade' }),
  studentId: uuid('student_id').references(() => students.id, { onDelete: 'cascade' }),
  currentBelt: varchar('current_belt', { length: 50 }).notNull(),
  testingForBelt: varchar('testing_for_belt', { length: 50 }).notNull(),
  result: varchar('result', { length: 20 }), // passed, failed, partial_pass
  score: integer('score'), // percentage or points
  feedback: text('feedback'),
  promotionDate: date('promotion_date'), // when belt was actually awarded
  certificateIssued: boolean('certificate_issued').default(false),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

// Communications and announcements
export const announcements = pgTable('announcements', {
  id: uuid('id').primaryKey().defaultRandom(),
  dojoId: uuid('dojo_id').references(() => dojos.id),
  title: varchar('title', { length: 255 }).notNull(),
  content: text('content').notNull(),
  announcementType: varchar('announcement_type', { length: 50 }), // general, urgent, class_update, event, payment
  targetAudience: varchar('target_audience', { length: 50 }).default('all_students'), // all_students, specific_class, instructors, parents
  isUrgent: boolean('is_urgent').default(false),
  publishDate: timestamp('publish_date').notNull().defaultNow(),
  expiryDate: timestamp('expiry_date'),
  isActive: boolean('is_active').default(true),
  authorId: uuid('author_id').references(() => users.id),
  sentViaEmail: boolean('sent_via_email').default(false),
  sentViaSms: boolean('sent_via_sms').default(false),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

// Equipment and facility management
export const equipment = pgTable('equipment', {
  id: uuid('id').primaryKey().defaultRandom(),
  dojoId: uuid('dojo_id').references(() => dojos.id),
  name: varchar('name', { length: 255 }).notNull(),
  description: text('description'),
  category: varchar('category', { length: 100 }), // training_equipment, safety_equipment, maintenance, cleaning, office
  brand: varchar('brand', { length: 100 }),
  model: varchar('model', { length: 100 }),
  serialNumber: varchar('serial_number', { length: 100 }),
  purchaseDate: date('purchase_date'),
  purchasePrice: decimal('purchase_price', { precision: 10, scale: 2 }),
  vendor: varchar('vendor', { length: 100 }),
  warrantyExpiry: date('warranty_expiry'),
  condition: varchar('condition', { length: 50 }).default('good'), // excellent, good, fair, poor, broken
  location: varchar('location', { length: 100 }), // where it's stored/used
  maintenanceSchedule: varchar('maintenance_schedule', { length: 100 }), // daily, weekly, monthly, yearly
  lastMaintenance: date('last_maintenance'),
  nextMaintenance: date('next_maintenance'),
  isActive: boolean('is_active').default(true),
  notes: text('notes'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

// Equipment maintenance logs
export const equipmentMaintenance = pgTable('equipment_maintenance', {
  id: uuid('id').primaryKey().defaultRandom(),
  equipmentId: uuid('equipment_id').references(() => equipment.id, { onDelete: 'cascade' }),
  maintenanceDate: date('maintenance_date').notNull(),
  maintenanceType: varchar('maintenance_type', { length: 50 }), // routine, repair, cleaning, inspection
  description: text('description').notNull(),
  performedBy: uuid('performed_by').references(() => users.id),
  cost: decimal('cost', { precision: 10, scale: 2 }),
  vendor: varchar('vendor', { length: 100 }),
  nextMaintenanceDate: date('next_maintenance_date'),
  notes: text('notes'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

// Contracts and waivers
export const contracts = pgTable('contracts', {
  id: uuid('id').primaryKey().defaultRandom(),
  dojoId: uuid('dojo_id').references(() => dojos.id),
  studentId: uuid('student_id').references(() => students.id, { onDelete: 'cascade' }),
  contractType: varchar('contract_type', { length: 50 }).notNull(), // membership, waiver, photo_release, medical
  title: varchar('title', { length: 255 }).notNull(),
  content: text('content').notNull(), // actual contract text
  version: varchar('version', { length: 20 }).default('1.0'),
  signedDate: timestamp('signed_date'),
  expiryDate: date('expiry_date'),
  isSigned: boolean('is_signed').default(false),
  signedBy: uuid('signed_by').references(() => users.id), // who signed (student or guardian)
  witnessedBy: uuid('witnessed_by').references(() => users.id), // staff witness
  digitalSignature: text('digital_signature'), // encrypted signature data
  ipAddress: varchar('ip_address', { length: 45 }), // when signed online
  status: varchar('status', { length: 20 }).default('pending'), // pending, signed, expired, cancelled
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  students: many(students),
  assignedLeads: many(leads),
  instructedClasses: many(classes),
  ownedDojos: many(dojos, { relationName: 'dojoOwner' }),
  headInstructorDojos: many(dojos, { relationName: 'dojoHeadInstructor' }),
  staffRecord: many(staff),
  organizedEvents: many(events),
  examinedTests: many(beltTests),
  authoredAnnouncements: many(announcements),
  processedPayments: many(payments),
  performedMaintenance: many(equipmentMaintenance),
  signedContracts: many(contracts, { relationName: 'contractSigner' }),
  witnessedContracts: many(contracts, { relationName: 'contractWitness' }),
}));

export const dojosRelations = relations(dojos, ({ one, many }) => ({
  owner: one(users, {
    fields: [dojos.ownerId],
    references: [users.id],
    relationName: 'dojoOwner',
  }),
  headInstructor: one(users, {
    fields: [dojos.headInstructorId],
    references: [users.id],
    relationName: 'dojoHeadInstructor',
  }),
  students: many(students),
  leads: many(leads),
  classes: many(classes),
  staff: many(staff),
  membershipPlans: many(membershipPlans),
  invoices: many(invoices),
  payments: many(payments),
  inventory: many(inventory),
  events: many(events),
  beltTests: many(beltTests),
  announcements: many(announcements),
  equipment: many(equipment),
  contracts: many(contracts),
}));

export const studentsRelations = relations(students, ({ one, many }) => ({
  user: one(users, {
    fields: [students.userId],
    references: [users.id],
  }),
  dojo: one(dojos, {
    fields: [students.dojoId],
    references: [dojos.id],
  }),
  enrollments: many(classEnrollments),
  attendance: many(classAttendance),
  memberships: many(studentMemberships),
  invoices: many(invoices),
  payments: many(payments),
  inventoryTransactions: many(inventoryTransactions),
  eventRegistrations: many(eventRegistrations),
  beltTestResults: many(beltTestResults),
  contracts: many(contracts),
}));

export const leadsRelations = relations(leads, ({ one }) => ({
  assignedUser: one(users, {
    fields: [leads.assignedTo],
    references: [users.id],
  }),
  dojo: one(dojos, {
    fields: [leads.dojoId],
    references: [dojos.id],
  }),
}));

export const classesRelations = relations(classes, ({ one, many }) => ({
  instructor: one(users, {
    fields: [classes.instructorId],
    references: [users.id],
  }),
  dojo: one(dojos, {
    fields: [classes.dojoId],
    references: [dojos.id],
  }),
  enrollments: many(classEnrollments),
  attendance: many(classAttendance),
}));

export const classEnrollmentsRelations = relations(classEnrollments, ({ one }) => ({
  student: one(students, {
    fields: [classEnrollments.studentId],
    references: [students.id],
  }),
  class: one(classes, {
    fields: [classEnrollments.classId],
    references: [classes.id],
  }),
}));

export const classAttendanceRelations = relations(classAttendance, ({ one }) => ({
  student: one(students, {
    fields: [classAttendance.studentId],
    references: [students.id],
  }),
  class: one(classes, {
    fields: [classAttendance.classId],
    references: [classes.id],
  }),
}));

export const staffRelations = relations(staff, ({ one }) => ({
  user: one(users, {
    fields: [staff.userId],
    references: [users.id],
  }),
  dojo: one(dojos, {
    fields: [staff.dojoId],
    references: [dojos.id],
  }),
}));

export const membershipPlansRelations = relations(membershipPlans, ({ one, many }) => ({
  dojo: one(dojos, {
    fields: [membershipPlans.dojoId],
    references: [dojos.id],
  }),
  memberships: many(studentMemberships),
}));

export const studentMembershipsRelations = relations(studentMemberships, ({ one, many }) => ({
  student: one(students, {
    fields: [studentMemberships.studentId],
    references: [students.id],
  }),
  membershipPlan: one(membershipPlans, {
    fields: [studentMemberships.membershipPlanId],
    references: [membershipPlans.id],
  }),
  invoices: many(invoices),
}));

export const invoicesRelations = relations(invoices, ({ one, many }) => ({
  student: one(students, {
    fields: [invoices.studentId],
    references: [students.id],
  }),
  dojo: one(dojos, {
    fields: [invoices.dojoId],
    references: [dojos.id],
  }),
  membership: one(studentMemberships, {
    fields: [invoices.membershipId],
    references: [studentMemberships.id],
  }),
  lineItems: many(invoiceLineItems),
  payments: many(payments),
}));

export const invoiceLineItemsRelations = relations(invoiceLineItems, ({ one }) => ({
  invoice: one(invoices, {
    fields: [invoiceLineItems.invoiceId],
    references: [invoices.id],
  }),
}));

export const paymentsRelations = relations(payments, ({ one }) => ({
  invoice: one(invoices, {
    fields: [payments.invoiceId],
    references: [invoices.id],
  }),
  student: one(students, {
    fields: [payments.studentId],
    references: [students.id],
  }),
  dojo: one(dojos, {
    fields: [payments.dojoId],
    references: [dojos.id],
  }),
  processedByUser: one(users, {
    fields: [payments.processedBy],
    references: [users.id],
  }),
}));

export const inventoryRelations = relations(inventory, ({ one, many }) => ({
  dojo: one(dojos, {
    fields: [inventory.dojoId],
    references: [dojos.id],
  }),
  transactions: many(inventoryTransactions),
}));

export const inventoryTransactionsRelations = relations(inventoryTransactions, ({ one }) => ({
  inventory: one(inventory, {
    fields: [inventoryTransactions.inventoryId],
    references: [inventory.id],
  }),
  relatedStudent: one(students, {
    fields: [inventoryTransactions.relatedStudentId],
    references: [students.id],
  }),
  relatedInvoice: one(invoices, {
    fields: [inventoryTransactions.relatedInvoiceId],
    references: [invoices.id],
  }),
  processedByUser: one(users, {
    fields: [inventoryTransactions.processedBy],
    references: [users.id],
  }),
}));

export const eventsRelations = relations(events, ({ one, many }) => ({
  dojo: one(dojos, {
    fields: [events.dojoId],
    references: [dojos.id],
  }),
  organizer: one(users, {
    fields: [events.organizer],
    references: [users.id],
  }),
  registrations: many(eventRegistrations),
}));

export const eventRegistrationsRelations = relations(eventRegistrations, ({ one }) => ({
  event: one(events, {
    fields: [eventRegistrations.eventId],
    references: [events.id],
  }),
  student: one(students, {
    fields: [eventRegistrations.studentId],
    references: [students.id],
  }),
}));

export const beltTestsRelations = relations(beltTests, ({ one, many }) => ({
  dojo: one(dojos, {
    fields: [beltTests.dojoId],
    references: [dojos.id],
  }),
  examiner: one(users, {
    fields: [beltTests.examiner],
    references: [users.id],
  }),
  results: many(beltTestResults),
}));

export const beltTestResultsRelations = relations(beltTestResults, ({ one }) => ({
  beltTest: one(beltTests, {
    fields: [beltTestResults.beltTestId],
    references: [beltTests.id],
  }),
  student: one(students, {
    fields: [beltTestResults.studentId],
    references: [students.id],
  }),
}));

export const announcementsRelations = relations(announcements, ({ one }) => ({
  dojo: one(dojos, {
    fields: [announcements.dojoId],
    references: [dojos.id],
  }),
  author: one(users, {
    fields: [announcements.authorId],
    references: [users.id],
  }),
}));

export const equipmentRelations = relations(equipment, ({ one, many }) => ({
  dojo: one(dojos, {
    fields: [equipment.dojoId],
    references: [dojos.id],
  }),
  maintenanceRecords: many(equipmentMaintenance),
}));

export const equipmentMaintenanceRelations = relations(equipmentMaintenance, ({ one }) => ({
  equipment: one(equipment, {
    fields: [equipmentMaintenance.equipmentId],
    references: [equipment.id],
  }),
  performedByUser: one(users, {
    fields: [equipmentMaintenance.performedBy],
    references: [users.id],
  }),
}));

export const contractsRelations = relations(contracts, ({ one }) => ({
  dojo: one(dojos, {
    fields: [contracts.dojoId],
    references: [dojos.id],
  }),
  student: one(students, {
    fields: [contracts.studentId],
    references: [students.id],
  }),
  signedByUser: one(users, {
    fields: [contracts.signedBy],
    references: [users.id],
    relationName: 'contractSigner',
  }),
  witnessedByUser: one(users, {
    fields: [contracts.witnessedBy],
    references: [users.id],
    relationName: 'contractWitness',
  }),
}));
// Type exports for TypeScript
export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;

export type Dojo = typeof dojos.$inferSelect;
export type NewDojo = typeof dojos.$inferInsert;

export type Student = typeof students.$inferSelect;
export type NewStudent = typeof students.$inferInsert;

export type Lead = typeof leads.$inferSelect;
export type NewLead = typeof leads.$inferInsert;

export type Class = typeof classes.$inferSelect;
export type NewClass = typeof classes.$inferInsert;

export type ClassEnrollment = typeof classEnrollments.$inferSelect;
export type NewClassEnrollment = typeof classEnrollments.$inferInsert;

export type ClassAttendance = typeof classAttendance.$inferSelect;
export type NewClassAttendance = typeof classAttendance.$inferInsert;

export type Staff = typeof staff.$inferSelect;
export type NewStaff = typeof staff.$inferInsert;

export type MembershipPlan = typeof membershipPlans.$inferSelect;
export type NewMembershipPlan = typeof membershipPlans.$inferInsert;

export type StudentMembership = typeof studentMemberships.$inferSelect;
export type NewStudentMembership = typeof studentMemberships.$inferInsert;

export type Invoice = typeof invoices.$inferSelect;
export type NewInvoice = typeof invoices.$inferInsert;

export type InvoiceLineItem = typeof invoiceLineItems.$inferSelect;
export type NewInvoiceLineItem = typeof invoiceLineItems.$inferInsert;

export type Payment = typeof payments.$inferSelect;
export type NewPayment = typeof payments.$inferInsert;

export type Inventory = typeof inventory.$inferSelect;
export type NewInventory = typeof inventory.$inferInsert;

export type InventoryTransaction = typeof inventoryTransactions.$inferSelect;
export type NewInventoryTransaction = typeof inventoryTransactions.$inferInsert;

export type Event = typeof events.$inferSelect;
export type NewEvent = typeof events.$inferInsert;

export type EventRegistration = typeof eventRegistrations.$inferSelect;
export type NewEventRegistration = typeof eventRegistrations.$inferInsert;

export type BeltTest = typeof beltTests.$inferSelect;
export type NewBeltTest = typeof beltTests.$inferInsert;

export type BeltTestResult = typeof beltTestResults.$inferSelect;
export type NewBeltTestResult = typeof beltTestResults.$inferInsert;

export type Announcement = typeof announcements.$inferSelect;
export type NewAnnouncement = typeof announcements.$inferInsert;

export type Equipment = typeof equipment.$inferSelect;
export type NewEquipment = typeof equipment.$inferInsert;

export type EquipmentMaintenance = typeof equipmentMaintenance.$inferSelect;
export type NewEquipmentMaintenance = typeof equipmentMaintenance.$inferInsert;

export type Contract = typeof contracts.$inferSelect;
export type NewContract = typeof contracts.$inferInsert;
