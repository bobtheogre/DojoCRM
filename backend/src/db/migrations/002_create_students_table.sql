CREATE TABLE IF NOT EXISTS "students" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "user_id" uuid REFERENCES "users"("id") ON DELETE CASCADE,
  "organization_id" uuid REFERENCES "organizations"("id") ON DELETE CASCADE,
  "student_number" varchar(50) UNIQUE,
  "date_of_birth" varchar(10),
  "emergency_contact_name" varchar(100),
  "emergency_contact_phone" varchar(20),
  "medical_conditions" text,
  "belt_rank" varchar(50) DEFAULT 'White Belt',
  "join_date" varchar(10),
  "status" varchar(20) DEFAULT 'active',
  "created_at" timestamp DEFAULT NOW() NOT NULL,
  "updated_at" timestamp DEFAULT NOW() NOT NULL
);
