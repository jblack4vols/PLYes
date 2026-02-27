-- TriStar PT P&L Analyzer - Supabase Database Schema
-- Run this in your Supabase SQL Editor (Dashboard > SQL Editor > New Query)

-- 1. P&L Data Table
CREATE TABLE IF NOT EXISTS pl_data (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  year integer NOT NULL,
  month text NOT NULL,
  location text NOT NULL,
  entity_type text NOT NULL DEFAULT 'location',
  revenue numeric DEFAULT 0,
  cogs jsonb DEFAULT '{}'::jsonb,
  expenses jsonb DEFAULT '{}'::jsonb,
  other_income numeric DEFAULT 0,
  other_expense numeric DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(user_id, year, month, location)
);

-- 2. Headcount Table
CREATE TABLE IF NOT EXISTS headcount (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  year integer NOT NULL,
  location text NOT NULL,
  pt integer DEFAULT 0,
  pta integer DEFAULT 0,
  ot integer DEFAULT 0,
  cota integer DEFAULT 0,
  tech integer DEFAULT 0,
  fd integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, year, location)
);

-- 3. Row Level Security (RLS) — users can only see their own data
ALTER TABLE pl_data ENABLE ROW LEVEL SECURITY;
ALTER TABLE headcount ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own pl_data"
  ON pl_data FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own pl_data"
  ON pl_data FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own pl_data"
  ON pl_data FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own pl_data"
  ON pl_data FOR DELETE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can view own headcount"
  ON headcount FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own headcount"
  ON headcount FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own headcount"
  ON headcount FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own headcount"
  ON headcount FOR DELETE
  USING (auth.uid() = user_id);

-- 4. Indexes for performance
CREATE INDEX IF NOT EXISTS idx_pl_data_user_year ON pl_data(user_id, year);
CREATE INDEX IF NOT EXISTS idx_headcount_user_year ON headcount(user_id, year);
