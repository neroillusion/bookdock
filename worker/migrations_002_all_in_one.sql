-- BookDock · migration 002 · all-in-one bookings (appointments, rentals, stays)
-- Resource kinds: person (barber, stylist), vehicle (car, jetski), property (house, apartment), space (venue, table), equipment
ALTER TABLE staff ADD COLUMN kind TEXT DEFAULT 'person';
ALTER TABLE staff ADD COLUMN details TEXT;            -- JSON: {make, model, seats} or {bedrooms, guests, address} etc.
-- Pricing unit: fixed (appointment slot) | day | night | month
ALTER TABLE services ADD COLUMN pricing_unit TEXT DEFAULT 'fixed';
ALTER TABLE services ADD COLUMN min_units INTEGER DEFAULT 1;
ALTER TABLE services ADD COLUMN max_units INTEGER;
ALTER TABLE services ADD COLUMN mode TEXT DEFAULT 'instant';   -- instant | request (owner approves)
ALTER TABLE services ADD COLUMN start_min INTEGER;             -- check-in / pick-up time (local minutes)
ALTER TABLE services ADD COLUMN end_min INTEGER;               -- check-out / return time (local minutes)
ALTER TABLE services ADD COLUMN description TEXT;
ALTER TABLE shops ADD COLUMN business_type TEXT;               -- appointments | rentals | stays | mixed
ALTER TABLE bookings ADD COLUMN units INTEGER DEFAULT 1;
CREATE INDEX IF NOT EXISTS staff_kind ON staff (shop, kind);
