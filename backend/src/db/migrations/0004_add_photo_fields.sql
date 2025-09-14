-- Add photo URLs to students table
ALTER TABLE students
ADD COLUMN IF NOT EXISTS photo_url TEXT,
ADD COLUMN IF NOT EXISTS photo_thumbnail_url TEXT;

-- Add photo URLs to guardians table
ALTER TABLE guardians
ADD COLUMN IF NOT EXISTS photo_url TEXT,
ADD COLUMN IF NOT EXISTS photo_thumbnail_url TEXT;

-- Add indexes for faster queries
CREATE INDEX IF NOT EXISTS idx_students_photo_url ON students(photo_url);
CREATE INDEX IF NOT EXISTS idx_guardians_photo_url ON guardians(photo_url);