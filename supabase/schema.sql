-- ========================================
-- 🎄 SECRET SANTA - Database Schema
-- Run this in your Supabase SQL Editor
-- ========================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ========================================
-- PARTICIPANTS TABLE
-- Stores all Secret Santa participants
-- ========================================
CREATE TABLE IF NOT EXISTS participants (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  wishes JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Add constraint to ensure exactly 3 wishes
ALTER TABLE participants 
ADD CONSTRAINT wishes_count_check 
CHECK (jsonb_array_length(wishes) = 3);

-- Index for email lookups (duplicate checks)
CREATE INDEX IF NOT EXISTS idx_participants_email ON participants(email);

-- ========================================
-- ASSIGNMENTS TABLE
-- Stores giver → receiver mappings
-- ========================================
CREATE TABLE IF NOT EXISTS assignments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  giver_id UUID NOT NULL REFERENCES participants(id) ON DELETE CASCADE,
  receiver_id UUID NOT NULL REFERENCES participants(id) ON DELETE CASCADE,
  assigned_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- Each giver can only be assigned once
  CONSTRAINT unique_giver UNIQUE (giver_id),
  -- Each receiver can only receive from one person
  CONSTRAINT unique_receiver UNIQUE (receiver_id),
  -- Cannot be assigned to yourself
  CONSTRAINT no_self_assignment CHECK (giver_id != receiver_id)
);

-- Indexes for assignment lookups
CREATE INDEX IF NOT EXISTS idx_assignments_giver ON assignments(giver_id);
CREATE INDEX IF NOT EXISTS idx_assignments_receiver ON assignments(receiver_id);

-- ========================================
-- CONFIG TABLE
-- Single row controlling system state
-- ========================================
CREATE TABLE IF NOT EXISTS config (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1), -- Ensures only one row
  submission_deadline TIMESTAMPTZ NOT NULL,
  is_locked BOOLEAN DEFAULT FALSE,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Insert default config row (adjust deadline as needed)
INSERT INTO config (submission_deadline, is_locked)
VALUES ('2025-12-20T23:59:59Z', FALSE)
ON CONFLICT (id) DO NOTHING;

-- ========================================
-- ROW LEVEL SECURITY (RLS)
-- Protect data at the database level
-- ========================================

-- Enable RLS on all tables
ALTER TABLE participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE config ENABLE ROW LEVEL SECURITY;

-- Policies for participants
-- Allow service role full access
CREATE POLICY "Service role full access to participants" ON participants
  FOR ALL
  USING (auth.role() = 'service_role');

-- Policies for assignments  
CREATE POLICY "Service role full access to assignments" ON assignments
  FOR ALL
  USING (auth.role() = 'service_role');

-- Policies for config
CREATE POLICY "Service role full access to config" ON config
  FOR ALL
  USING (auth.role() = 'service_role');

-- ========================================
-- HELPFUL VIEWS
-- ========================================

-- View to see assignments with participant details
CREATE OR REPLACE VIEW assignment_details AS
SELECT 
  a.id as assignment_id,
  a.assigned_at,
  g.id as giver_id,
  g.name as giver_name,
  g.email as giver_email,
  r.id as receiver_id,
  r.name as receiver_name,
  r.email as receiver_email,
  r.wishes as receiver_wishes
FROM assignments a
JOIN participants g ON a.giver_id = g.id
JOIN participants r ON a.receiver_id = r.id;

-- ========================================
-- FUNCTIONS
-- ========================================

-- Function to update timestamp on config changes
CREATE OR REPLACE FUNCTION update_config_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-update config timestamp
DROP TRIGGER IF EXISTS config_updated_at ON config;
CREATE TRIGGER config_updated_at
  BEFORE UPDATE ON config
  FOR EACH ROW
  EXECUTE FUNCTION update_config_timestamp();
