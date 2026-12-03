-- BookDock · migration 003 · calendars (iCal export/import) and onboarding
ALTER TABLE staff ADD COLUMN ical_token TEXT;          -- secret token for the export feed of this resource
ALTER TABLE staff ADD COLUMN ical_import_url TEXT;     -- Google/Outlook/Apple/Airbnb/VRBO/Booking.com iCal URL to import busy times
ALTER TABLE staff ADD COLUMN ical_synced_at TEXT;
ALTER TABLE staff ADD COLUMN ical_status TEXT;
ALTER TABLE shops ADD COLUMN ical_token TEXT;          -- export feed for the whole business
ALTER TABLE shops ADD COLUMN business_types TEXT;      -- JSON array chosen in the setup wizard
ALTER TABLE shops ADD COLUMN onboarded INTEGER DEFAULT 0;
ALTER TABLE blocks ADD COLUMN source TEXT DEFAULT 'manual';   -- manual | ical
ALTER TABLE blocks ADD COLUMN external_uid TEXT;
CREATE INDEX IF NOT EXISTS staff_ical_token ON staff (ical_token);
CREATE INDEX IF NOT EXISTS blocks_staff_source ON blocks (staff_id, source);
