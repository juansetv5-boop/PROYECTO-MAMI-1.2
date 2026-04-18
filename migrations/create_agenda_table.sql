-- Create the agenda table
CREATE TABLE IF NOT EXISTS agenda (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  block_id TEXT NOT NULL UNIQUE, -- e.g., '2:00 PM', '3:00 PM', etc.
  workshop_id TEXT,
  workshop_name TEXT,
  colegio TEXT,
  count TEXT, -- e.g., '7/10'
  diagnosis_color TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE agenda ENABLE ROW LEVEL SECURITY;

-- Create policy to allow all actions for now (simplified)
CREATE POLICY "Allow all access to agenda" ON agenda
  FOR ALL USING (true) WITH CHECK (true);
