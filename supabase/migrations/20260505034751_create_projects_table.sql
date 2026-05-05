/*
  # Create projects table for BBS Design project tracking

  1. New Tables
    - `projects`
      - `id` (bigint, primary key)
      - `created_at` (timestamptz)
      - `name` (text) - project name
      - `type` (text) - renovation, architecture, conseil, pro, autre
      - `status` (text) - prospect, signe, encours, livre, archive
      - `start_date` (text) - planned start date
      - `end_date` (text) - planned end date
      - `budget` (numeric) - budget estimate
      - `description` (text)
      - `client_id` (bigint) - linked CRM client
      - `client_name` (text) - denormalized client name
      - `steps` (jsonb) - array of project steps
      - `events` (jsonb) - array of events (rdv, livrables, deadlines)

  2. Security
    - Enable RLS on `projects` table
    - Authenticated users can perform all operations
*/

CREATE TABLE IF NOT EXISTS projects (
  id bigint PRIMARY KEY,
  created_at timestamptz DEFAULT now(),
  name text NOT NULL DEFAULT '',
  type text DEFAULT 'renovation',
  status text DEFAULT 'encours',
  start_date text DEFAULT '',
  end_date text DEFAULT '',
  budget numeric DEFAULT 0,
  description text DEFAULT '',
  client_id bigint DEFAULT 0,
  client_name text DEFAULT '',
  steps jsonb DEFAULT '[]',
  events jsonb DEFAULT '[]'
);

ALTER TABLE projects ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can select projects"
  ON projects FOR SELECT
  TO authenticated
  USING (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated users can insert projects"
  ON projects FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated users can update projects"
  ON projects FOR UPDATE
  TO authenticated
  USING (auth.uid() IS NOT NULL)
  WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated users can delete projects"
  ON projects FOR DELETE
  TO authenticated
  USING (auth.uid() IS NOT NULL);