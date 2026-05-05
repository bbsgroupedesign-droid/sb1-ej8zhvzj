/*
  # Create clients table for BBS Design CRM

  1. New Tables
    - `clients`
      - `id` (bigint, primary key) - timestamp-based ID for compatibility with existing front-end
      - `created_at` (timestamptz) - when the submission was created
      - `prenom` (text) - first name
      - `nom` (text) - last name
      - `email` (text) - email address
      - `tel` (text) - phone number
      - `projet` (text) - project type (appart-partiel, appart-complet, etc.)
      - `avancement` (text) - project stage (idee, reflexion, pret, urgence)
      - `budget` (text) - budget range
      - `preoccupation` (text) - main concern
      - `surface` (text) - surface area in m2
      - `ville` (text) - city/location
      - `description` (text) - project description
      - `photos` (text) - photo info
      - `status` (text) - client status (new, progress, done, urgent)
      - `notes` (text) - admin notes
      - `space` (jsonb) - S.P.A.C.E. tracker data
      - `admin` (jsonb) - admin fields (devis_envoye, etc.)
      - `files` (jsonb) - file metadata

  2. Security
    - Enable RLS on `clients` table
    - Add policy for authenticated users to perform all operations
*/

CREATE TABLE IF NOT EXISTS clients (
  id bigint PRIMARY KEY,
  created_at timestamptz DEFAULT now(),
  prenom text NOT NULL DEFAULT '',
  nom text DEFAULT '',
  email text DEFAULT '',
  tel text DEFAULT '',
  projet text DEFAULT '',
  avancement text DEFAULT '',
  budget text DEFAULT '',
  preoccupation text DEFAULT '',
  surface text DEFAULT '',
  ville text DEFAULT '',
  description text DEFAULT '',
  photos text DEFAULT '',
  status text DEFAULT 'new',
  notes text DEFAULT '',
  space jsonb DEFAULT '{}',
  admin jsonb DEFAULT '{}',
  files jsonb DEFAULT '[]'
);

ALTER TABLE clients ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can select clients"
  ON clients FOR SELECT
  TO authenticated
  USING (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated users can insert clients"
  ON clients FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated users can update clients"
  ON clients FOR UPDATE
  TO authenticated
  USING (auth.uid() IS NOT NULL)
  WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated users can delete clients"
  ON clients FOR DELETE
  TO authenticated
  USING (auth.uid() IS NOT NULL);

-- Allow anonymous inserts from the front-office form
CREATE POLICY "Anon can insert clients from front office"
  ON clients FOR INSERT
  TO anon
  WITH CHECK (true);