-- BookDock · base de datos (Cloudflare D1 / SQLite)
-- Aplicar: npx wrangler d1 execute bookdock --remote --file=schema.sql

CREATE TABLE IF NOT EXISTS shops (
  shop TEXT PRIMARY KEY,                 -- tienda.myshopify.com
  name TEXT,
  email TEXT,                            -- a dónde llegan los avisos del negocio
  tz_offset_min INTEGER DEFAULT -240,    -- Puerto Rico = UTC-4 todo el año
  plan TEXT DEFAULT 'gratis',            -- gratis | basico | equipo | pro
  installed_at TEXT DEFAULT (datetime('now')),
  uninstalled_at TEXT
);

CREATE TABLE IF NOT EXISTS staff (
  id TEXT PRIMARY KEY,
  shop TEXT NOT NULL,
  name TEXT NOT NULL,
  role TEXT,
  email TEXT,
  active INTEGER DEFAULT 1
);

-- Horario semanal por empleado: dow 0=domingo … 6=sábado, minutos desde medianoche
CREATE TABLE IF NOT EXISTS hours (
  staff_id TEXT NOT NULL,
  dow INTEGER NOT NULL,
  open_min INTEGER NOT NULL,
  close_min INTEGER NOT NULL,
  break_start INTEGER,                   -- almuerzo
  break_end INTEGER,
  PRIMARY KEY (staff_id, dow)
);

CREATE TABLE IF NOT EXISTS services (
  id TEXT PRIMARY KEY,
  shop TEXT NOT NULL,
  name TEXT NOT NULL,
  category TEXT,
  duration_min INTEGER NOT NULL,
  proc_start_min INTEGER,                -- tiempo de proceso (empleado libre) dentro del servicio
  proc_len_min INTEGER,
  buffer_min INTEGER DEFAULT 0,          -- limpieza entre citas
  price_cents INTEGER NOT NULL,
  deposit_pct INTEGER DEFAULT 0,
  deposit_variant_id TEXT,               -- variante de Shopify que cobra el depósito
  online INTEGER DEFAULT 1,
  active INTEGER DEFAULT 1
);

CREATE TABLE IF NOT EXISTS service_staff (
  service_id TEXT NOT NULL,
  staff_id TEXT NOT NULL,
  PRIMARY KEY (service_id, staff_id)
);

-- Bloqueos: vacaciones, feriados, mantenimiento (staff_id NULL = todo el negocio)
CREATE TABLE IF NOT EXISTS blocks (
  id TEXT PRIMARY KEY,
  shop TEXT NOT NULL,
  staff_id TEXT,
  start_utc TEXT NOT NULL,
  end_utc TEXT NOT NULL,
  reason TEXT,
  yearly INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS bookings (
  id TEXT PRIMARY KEY,
  shop TEXT NOT NULL,
  service_id TEXT NOT NULL,
  staff_id TEXT NOT NULL,
  start_utc TEXT NOT NULL,
  end_utc TEXT NOT NULL,                 -- incluye la limpieza
  status TEXT NOT NULL,                  -- pendiente_deposito | confirmada | llego | en_servicio | completada | no_show | cancelada
  customer_name TEXT,
  customer_email TEXT,
  customer_phone TEXT,
  price_cents INTEGER,
  deposit_cents INTEGER DEFAULT 0,
  order_id TEXT,
  notes TEXT,
  source TEXT DEFAULT 'online',
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS bookings_staff_time ON bookings (staff_id, start_utc);
CREATE INDEX IF NOT EXISTS bookings_shop_time ON bookings (shop, start_utc);
CREATE INDEX IF NOT EXISTS services_shop ON services (shop);
CREATE INDEX IF NOT EXISTS staff_shop ON staff (shop);

-- All-in-one columns (same as migrations_002_all_in_one.sql; apply that file on existing databases)
-- staff.kind, staff.details, services.pricing_unit/min_units/max_units/mode/start_min/end_min/description, shops.business_type, bookings.units
