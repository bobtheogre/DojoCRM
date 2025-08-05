# DojoCRM Database Schema Design

## Overview

This document outlines the complete database schema for DojoCRM, a martial arts student management system. The schema is designed for PostgreSQL (Supabase) with Row Level Security (RLS) policies.

## Core Entities

### 1. Users (auth.users - Supabase managed)
Supabase automatically manages the authentication table. We'll extend it with our profile table.

### 2. user_profiles
```sql
CREATE TABLE user_profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email VARCHAR(255) NOT NULL UNIQUE,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    phone_number VARCHAR(20),
    date_of_birth DATE,
    emergency_contact_name VARCHAR(100),
    emergency_contact_phone VARCHAR(20),
    profile_image_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### 3. organizations
```sql
CREATE TABLE organizations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(200) NOT NULL,
    slug VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    website_url TEXT,
    phone_number VARCHAR(20),
    email VARCHAR(255),
    address_line1 VARCHAR(255),
    address_line2 VARCHAR(255),
    city VARCHAR(100),
    state_province VARCHAR(100),
    postal_code VARCHAR(20),
    country VARCHAR(100) DEFAULT 'United States',
    timezone VARCHAR(50) DEFAULT 'America/New_York',
    logo_url TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### 4. locations
```sql
CREATE TABLE locations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    name VARCHAR(200) NOT NULL,
    slug VARCHAR(100) NOT NULL,
    description TEXT,
    address_line1 VARCHAR(255) NOT NULL,
    address_line2 VARCHAR(255),
    city VARCHAR(100) NOT NULL,
    state_province VARCHAR(100) NOT NULL,
    postal_code VARCHAR(20) NOT NULL,
    country VARCHAR(100) DEFAULT 'United States',
    phone_number VARCHAR(20),
    email VARCHAR(255),
    capacity INTEGER,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(organization_id, slug)
);
```

### 5. user_roles
```sql
CREATE TYPE user_role_type AS ENUM ('super_admin', 'admin', 'instructor', 'staff', 'student');

CREATE TABLE user_roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    location_id UUID REFERENCES locations(id) ON DELETE CASCADE,
    role user_role_type NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    granted_by UUID REFERENCES user_profiles(id),
    granted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### 6. martial_arts_styles
```sql
CREATE TABLE martial_arts_styles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    origin_country VARCHAR(100),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### 7. belt_ranks
```sql
CREATE TABLE belt_ranks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    martial_arts_style_id UUID NOT NULL REFERENCES martial_arts_styles(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    color VARCHAR(50),
    order_index INTEGER NOT NULL,
    description TEXT,
    requirements TEXT,
    minimum_time_months INTEGER,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(martial_arts_style_id, order_index)
);
```

### 8. programs
```sql
CREATE TABLE programs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    location_id UUID REFERENCES locations(id) ON DELETE CASCADE,
    martial_arts_style_id UUID NOT NULL REFERENCES martial_arts_styles(id),
    name VARCHAR(200) NOT NULL,
    description TEXT,
    age_group_min INTEGER,
    age_group_max INTEGER,
    skill_level VARCHAR(50),
    max_students INTEGER,
    monthly_fee DECIMAL(10,2),
    registration_fee DECIMAL(10,2),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### 9. students
```sql
CREATE TABLE students (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES user_profiles(id) ON DELETE SET NULL,
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    location_id UUID NOT NULL REFERENCES locations(id) ON DELETE CASCADE,
    student_number VARCHAR(50) UNIQUE,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    date_of_birth DATE NOT NULL,
    gender VARCHAR(20),
    email VARCHAR(255),
    phone_number VARCHAR(20),
    parent_guardian_name VARCHAR(200),
    parent_guardian_phone VARCHAR(20),
    parent_guardian_email VARCHAR(255),
    emergency_contact_name VARCHAR(100) NOT NULL,
    emergency_contact_phone VARCHAR(20) NOT NULL,
    emergency_contact_relationship VARCHAR(50),
    medical_conditions TEXT,
    allergies TEXT,
    medications TEXT,
    photo_url TEXT,
    enrollment_date DATE DEFAULT CURRENT_DATE,
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'suspended', 'graduated')),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### 10. student_programs
```sql
CREATE TABLE student_programs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    program_id UUID NOT NULL REFERENCES programs(id) ON DELETE CASCADE,
    enrollment_date DATE DEFAULT CURRENT_DATE,
    completion_date DATE,
    status VARCHAR(20) DEFAULT 'enrolled' CHECK (status IN ('enrolled', 'completed', 'dropped', 'suspended')),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(student_id, program_id)
);
```

### 11. student_belt_ranks
```sql
CREATE TABLE student_belt_ranks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    belt_rank_id UUID NOT NULL REFERENCES belt_ranks(id) ON DELETE CASCADE,
    awarded_date DATE NOT NULL,
    awarded_by UUID REFERENCES user_profiles(id),
    testing_notes TEXT,
    certificate_url TEXT,
    is_current BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### 12. classes
```sql
CREATE TABLE classes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    program_id UUID NOT NULL REFERENCES programs(id) ON DELETE CASCADE,
    instructor_id UUID NOT NULL REFERENCES user_profiles(id),
    location_id UUID NOT NULL REFERENCES locations(id) ON DELETE CASCADE,
    name VARCHAR(200) NOT NULL,
    description TEXT,
    day_of_week INTEGER NOT NULL CHECK (day_of_week BETWEEN 0 AND 6), -- 0 = Sunday
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    max_students INTEGER,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### 13. class_enrollments
```sql
CREATE TABLE class_enrollments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    class_id UUID NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
    student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    enrollment_date DATE DEFAULT CURRENT_DATE,
    status VARCHAR(20) DEFAULT 'enrolled' CHECK (status IN ('enrolled', 'dropped', 'suspended')),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(class_id, student_id)
);
```

### 14. attendance
```sql
CREATE TABLE attendance (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    class_id UUID NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
    student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    attendance_date DATE NOT NULL,
    status VARCHAR(20) NOT NULL CHECK (status IN ('present', 'absent', 'excused', 'late')),
    check_in_time TIMESTAMP WITH TIME ZONE,
    notes TEXT,
    recorded_by UUID REFERENCES user_profiles(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(class_id, student_id, attendance_date)
);
```

### 15. payments
```sql
CREATE TABLE payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    amount DECIMAL(10,2) NOT NULL,
    payment_type VARCHAR(50) NOT NULL CHECK (payment_type IN ('tuition', 'registration', 'testing', 'equipment', 'other')),
    payment_method VARCHAR(50) CHECK (payment_method IN ('cash', 'check', 'credit_card', 'debit_card', 'bank_transfer', 'other')),
    payment_date DATE NOT NULL,
    due_date DATE,
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'overdue', 'cancelled', 'refunded')),
    reference_number VARCHAR(100),
    notes TEXT,
    processed_by UUID REFERENCES user_profiles(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

## Indexes

```sql
-- Performance indexes
CREATE INDEX idx_user_roles_user_id ON user_roles(user_id);
CREATE INDEX idx_user_roles_organization_id ON user_roles(organization_id);
CREATE INDEX idx_user_roles_location_id ON user_roles(location_id);
CREATE INDEX idx_students_organization_id ON students(organization_id);
CREATE INDEX idx_students_location_id ON students(location_id);
CREATE INDEX idx_students_status ON students(status);
CREATE INDEX idx_classes_program_id ON classes(program_id);
CREATE INDEX idx_classes_instructor_id ON classes(instructor_id);
CREATE INDEX idx_classes_day_time ON classes(day_of_week, start_time);
CREATE INDEX idx_attendance_class_date ON attendance(class_id, attendance_date);
CREATE INDEX idx_attendance_student_date ON attendance(student_id, attendance_date);
CREATE INDEX idx_payments_student_id ON payments(student_id);
CREATE INDEX idx_payments_status_date ON payments(status, payment_date);
```

## Row Level Security (RLS) Policies

### Organization Access Control
Users can only access data from organizations where they have a role.

```sql
-- Enable RLS on all tables
ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE programs ENABLE ROW LEVEL SECURITY;
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;

-- Organization policies
CREATE POLICY "Users can view organizations they belong to" ON organizations
    FOR SELECT USING (
        id IN (
            SELECT organization_id FROM user_roles 
            WHERE user_id = auth.uid() AND is_active = true
        )
    );

-- Location policies
CREATE POLICY "Users can view locations in their organizations" ON locations
    FOR SELECT USING (
        organization_id IN (
            SELECT organization_id FROM user_roles 
            WHERE user_id = auth.uid() AND is_active = true
        )
    );

-- Student policies
CREATE POLICY "Users can view students in their locations" ON students
    FOR SELECT USING (
        location_id IN (
            SELECT location_id FROM user_roles 
            WHERE user_id = auth.uid() AND is_active = true AND location_id IS NOT NULL
        ) OR organization_id IN (
            SELECT organization_id FROM user_roles 
            WHERE user_id = auth.uid() AND is_active = true AND role IN ('super_admin', 'admin')
        )
    );
```

## Sample Data

### Martial Arts Styles
```sql
INSERT INTO martial_arts_styles (name, description, origin_country) VALUES
('Karate', 'Traditional Japanese martial art focusing on striking techniques', 'Japan'),
('Taekwondo', 'Korean martial art emphasizing high kicks and fast hand techniques', 'South Korea'),
('Brazilian Jiu-Jitsu', 'Ground fighting and grappling martial art', 'Brazil'),
('Muay Thai', 'Thai boxing art known as "The Art of Eight Limbs"', 'Thailand'),
('Mixed Martial Arts (MMA)', 'Combat sport combining techniques from various martial arts', 'Multiple');
```

### Belt Ranks (Karate Example)
```sql
INSERT INTO belt_ranks (martial_arts_style_id, name, color, order_index, minimum_time_months) 
SELECT id, 'White Belt', 'White', 1, 0 FROM martial_arts_styles WHERE name = 'Karate'
UNION ALL
SELECT id, 'Yellow Belt', 'Yellow', 2, 3 FROM martial_arts_styles WHERE name = 'Karate'
UNION ALL
SELECT id, 'Orange Belt', 'Orange', 3, 6 FROM martial_arts_styles WHERE name = 'Karate'
UNION ALL
SELECT id, 'Green Belt', 'Green', 4, 9 FROM martial_arts_styles WHERE name = 'Karate'
UNION ALL
SELECT id, 'Blue Belt', 'Blue', 5, 12 FROM martial_arts_styles WHERE name = 'Karate'
UNION ALL
SELECT id, 'Brown Belt', 'Brown', 6, 18 FROM martial_arts_styles WHERE name = 'Karate'
UNION ALL
SELECT id, 'Black Belt (1st Dan)', 'Black', 7, 24 FROM martial_arts_styles WHERE name = 'Karate';
```

## Entity Relationship Diagram

```mermaid
erDiagram
    user_profiles ||--o{ user_roles : has
    organizations ||--o{ locations : contains
    organizations ||--o{ user_roles : grants
    organizations ||--o{ programs : offers
    organizations ||--o{ students : enrolls
    locations ||--o{ user_roles : "assigned to"
    locations ||--o{ programs : "hosts"
    locations ||--o{ students : "trains at"
    locations ||--o{ classes : "held at"
    martial_arts_styles ||--o{ belt_ranks : defines
    martial_arts_styles ||--o{ programs : teaches
    programs ||--o{ student_programs : enrollment
    programs ||--o{ classes : offers
    students ||--o{ student_programs : enrolled
    students ||--o{ student_belt_ranks : earned
    students ||--o{ class_enrollments : attends
    students ||--o{ attendance : records
    students ||--o{ payments : makes
    belt_ranks ||--o{ student_belt_ranks : awarded
    classes ||--o{ class_enrollments : has
    classes ||--o{ attendance : tracks
    user_profiles ||--o{ classes : instructs
```

## Notes

1. **UUID Primary Keys**: All tables use UUID primary keys for better distribution and security
2. **Soft Deletes**: Most entities use status fields rather than hard deletes
3. **Audit Fields**: All tables include created_at and updated_at timestamps
4. **Multi-tenancy**: Organization-based multi-tenancy with location-level granularity
5. **Flexible Roles**: Role system supports organization and location-specific permissions
6. **Student Management**: Comprehensive student profiles with medical and emergency information
7. **Payment Tracking**: Full payment history with multiple payment types and methods
8. **Attendance System**: Detailed attendance tracking with multiple status options
