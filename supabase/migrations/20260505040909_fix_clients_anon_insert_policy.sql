/*
  # Fix anon INSERT policy on clients table

  1. Security Changes
    - Drop the existing unrestricted anon INSERT policy (`Anon can insert clients from front office`)
    - Replace with a restrictive policy that only allows anonymous users to insert rows where:
      - `status` must be 'new'
      - `notes` must be empty
      - `space` must be empty JSON object
      - `admin` must be empty JSON object
      - `files` must be empty JSON array
    - This prevents anonymous users from setting admin-only fields

  2. Important Notes
    - Anonymous users can still submit contact/project forms from the front office
    - They cannot manipulate status, notes, or admin metadata
*/

DROP POLICY IF EXISTS "Anon can insert clients from front office" ON public.clients;

CREATE POLICY "Anon can insert clients with restricted fields"
  ON public.clients
  FOR INSERT
  TO anon
  WITH CHECK (
    status = 'new'
    AND notes = ''
    AND space = '{}'::jsonb
    AND admin = '{}'::jsonb
    AND files = '[]'::jsonb
  );