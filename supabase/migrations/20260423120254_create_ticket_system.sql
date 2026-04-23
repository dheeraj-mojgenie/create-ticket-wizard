/*
  # Ticket System Schema

  ## New Tables
  - `tickets` - Main ticket entity with title, description, category, date/time, venue, capacity
  - `pricing_slabs` - Pricing tiers linked to a ticket (early bird, regular, VIP, etc.)
  - `add_ons` - Optional extras linked to a specific pricing slab (meal, parking, merch, etc.)

  ## Security
  - RLS enabled on all tables
  - Authenticated users can manage their own tickets, slabs, and add-ons
*/

CREATE TABLE IF NOT EXISTS tickets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL DEFAULT '',
  description text NOT NULL DEFAULT '',
  category text NOT NULL DEFAULT 'general',
  event_date date,
  event_time time,
  venue text NOT NULL DEFAULT '',
  total_capacity int NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'draft',
  cover_image_url text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS pricing_slabs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id uuid NOT NULL REFERENCES tickets(id) ON DELETE CASCADE,
  name text NOT NULL DEFAULT '',
  description text NOT NULL DEFAULT '',
  price numeric(10,2) NOT NULL DEFAULT 0,
  currency text NOT NULL DEFAULT 'USD',
  capacity int NOT NULL DEFAULT 0,
  sale_start timestamptz,
  sale_end timestamptz,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS add_ons (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  pricing_slab_id uuid NOT NULL REFERENCES pricing_slabs(id) ON DELETE CASCADE,
  ticket_id uuid NOT NULL REFERENCES tickets(id) ON DELETE CASCADE,
  name text NOT NULL DEFAULT '',
  description text NOT NULL DEFAULT '',
  price numeric(10,2) NOT NULL DEFAULT 0,
  max_quantity int NOT NULL DEFAULT 1,
  is_required boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE pricing_slabs ENABLE ROW LEVEL SECURITY;
ALTER TABLE add_ons ENABLE ROW LEVEL SECURITY;

-- Tickets policies
CREATE POLICY "Users can select own tickets"
  ON tickets FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own tickets"
  ON tickets FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own tickets"
  ON tickets FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own tickets"
  ON tickets FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

-- Pricing slabs policies
CREATE POLICY "Users can select own pricing slabs"
  ON pricing_slabs FOR SELECT TO authenticated
  USING (
    EXISTS (SELECT 1 FROM tickets WHERE tickets.id = pricing_slabs.ticket_id AND tickets.user_id = auth.uid())
  );

CREATE POLICY "Users can insert own pricing slabs"
  ON pricing_slabs FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (SELECT 1 FROM tickets WHERE tickets.id = pricing_slabs.ticket_id AND tickets.user_id = auth.uid())
  );

CREATE POLICY "Users can update own pricing slabs"
  ON pricing_slabs FOR UPDATE TO authenticated
  USING (
    EXISTS (SELECT 1 FROM tickets WHERE tickets.id = pricing_slabs.ticket_id AND tickets.user_id = auth.uid())
  )
  WITH CHECK (
    EXISTS (SELECT 1 FROM tickets WHERE tickets.id = pricing_slabs.ticket_id AND tickets.user_id = auth.uid())
  );

CREATE POLICY "Users can delete own pricing slabs"
  ON pricing_slabs FOR DELETE TO authenticated
  USING (
    EXISTS (SELECT 1 FROM tickets WHERE tickets.id = pricing_slabs.ticket_id AND tickets.user_id = auth.uid())
  );

-- Add-ons policies
CREATE POLICY "Users can select own add-ons"
  ON add_ons FOR SELECT TO authenticated
  USING (
    EXISTS (SELECT 1 FROM tickets WHERE tickets.id = add_ons.ticket_id AND tickets.user_id = auth.uid())
  );

CREATE POLICY "Users can insert own add-ons"
  ON add_ons FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (SELECT 1 FROM tickets WHERE tickets.id = add_ons.ticket_id AND tickets.user_id = auth.uid())
  );

CREATE POLICY "Users can update own add-ons"
  ON add_ons FOR UPDATE TO authenticated
  USING (
    EXISTS (SELECT 1 FROM tickets WHERE tickets.id = add_ons.ticket_id AND tickets.user_id = auth.uid())
  )
  WITH CHECK (
    EXISTS (SELECT 1 FROM tickets WHERE tickets.id = add_ons.ticket_id AND tickets.user_id = auth.uid())
  );

CREATE POLICY "Users can delete own add-ons"
  ON add_ons FOR DELETE TO authenticated
  USING (
    EXISTS (SELECT 1 FROM tickets WHERE tickets.id = add_ons.ticket_id AND tickets.user_id = auth.uid())
  );
