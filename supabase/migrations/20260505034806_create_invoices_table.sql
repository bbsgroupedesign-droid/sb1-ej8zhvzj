/*
  # Create invoices table for BBS Design billing

  1. New Tables
    - `invoices`
      - `id` (bigint, primary key)
      - `created_at` (timestamptz)
      - `type` (text) - devis, facture, avoir
      - `num` (text) - document number
      - `date` (text) - issue date
      - `due` (text) - due date
      - `status` (text) - draft, sent, paid, refused
      - `tva` (numeric) - TVA percentage
      - `currency` (text) - EUR, USD, etc.
      - `client_id` (bigint) - linked client
      - `cname` (text) - recipient name
      - `caddr1` (text) - address line 1
      - `ccity` (text) - postal + city
      - `cemail` (text) - recipient email
      - `ctel` (text) - recipient phone
      - `lines` (jsonb) - line items array
      - `note_int` (text) - internal note
      - `conditions` (text) - terms shown on PDF
      - `total_ht` (numeric) - total before tax
      - `total_tva` (numeric) - tax amount
      - `total_ttc` (numeric) - total including tax

  2. Security
    - Enable RLS on `invoices` table
    - Authenticated users can perform all operations
*/

CREATE TABLE IF NOT EXISTS invoices (
  id bigint PRIMARY KEY,
  created_at timestamptz DEFAULT now(),
  type text DEFAULT 'devis',
  num text DEFAULT '',
  date text DEFAULT '',
  due text DEFAULT '',
  status text DEFAULT 'draft',
  tva numeric DEFAULT 20,
  currency text DEFAULT 'EUR',
  client_id bigint DEFAULT 0,
  cname text DEFAULT '',
  caddr1 text DEFAULT '',
  ccity text DEFAULT '',
  cemail text DEFAULT '',
  ctel text DEFAULT '',
  lines jsonb DEFAULT '[]',
  note_int text DEFAULT '',
  conditions text DEFAULT '',
  total_ht numeric DEFAULT 0,
  total_tva numeric DEFAULT 0,
  total_ttc numeric DEFAULT 0
);

ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can select invoices"
  ON invoices FOR SELECT
  TO authenticated
  USING (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated users can insert invoices"
  ON invoices FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated users can update invoices"
  ON invoices FOR UPDATE
  TO authenticated
  USING (auth.uid() IS NOT NULL)
  WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated users can delete invoices"
  ON invoices FOR DELETE
  TO authenticated
  USING (auth.uid() IS NOT NULL);