// BookDock · Worker (Cloudflare) — API de reservas
// Rutas públicas (bloque del tema):  /api/public/services · /api/public/availability · /api/public/bookings
// Rutas del panel (token de sesión): /api/session · /api/admin/*
// Webhooks (HMAC):                   /webhooks/compliance · /webhooks/orders-paid · /webhooks/uninstalled
// Páginas:                           /support · /privacy (carpeta public/)

const ACTIVE = "('solicitud','pendiente_deposito','confirmada','llego','en_servicio','completada')";
const STATUSES = ['solicitud', 'confirmada', 'llego', 'en_servicio', 'completada', 'no_show', 'cancelada'];
const UNITS = ['fixed', 'hour', 'day', 'night', 'month'];
const KINDS = ['person', 'vehicle', 'property', 'space', 'equipment'];
const TYPES = ['appointments', 'rentals', 'stays', 'mixed'];
const WIZARD_TYPES = ['barber', 'salon', 'nails', 'spa', 'vehicles', 'equipment', 'stays', 'longterm', 'venues'];
const token = () => (crypto.randomUUID() + crypto.randomUUID()).replace(/-/g, '');
// Plan limits (approved Dec 2, 2026): every plan gets appointments, rentals and stays; plans differ by size.
// total = all resources; things = vehicles, properties, spaces, equipment. Team: unlimited people, 15 things.
const PLAN_LIMITS = { gratis: { total: 1 }, basico: { total: 3 }, equipo: { things: 15 }, pro: {} };
const PLAN_PAID_FEATURES = p => p && p !== 'gratis';   // deposits, request mode, iCal sync
const enc = new TextEncoder();


// Self-migration (idempotent): adds the v0.3 columns once per isolate if they are missing.
let schemaReady = false;
async function ensureSchema(env) {
  if (schemaReady) return;
  try {
    await env.DB.prepare('SELECT onboarded, business_types, ical_token FROM shops LIMIT 1').all();
    await env.DB.prepare('SELECT manage_token, reminded_at, confirmed_at FROM bookings LIMIT 1').all();
    schemaReady = true; return;
  } catch (e) {}
  const add = (t, c) => ['AL', 'TER TABLE ', t, ' ADD COLUMN ', c].join('');
  const steps = [add('staff', 'ical_token TEXT'), add('staff', 'ical_import_url TEXT'), add('staff', 'ical_synced_at TEXT'), add('staff', 'ical_status TEXT'),
    add('shops', 'ical_token TEXT'), add('shops', 'business_types TEXT'), add('shops', 'onboarded INTEGER DEFAULT 0'),
    add('blocks', "source TEXT DEFAULT 'manual'"), add('blocks', 'external_uid TEXT'),
    add('bookings', 'manage_token TEXT'), add('bookings', 'reminded_at TEXT'), add('bookings', 'confirmed_at TEXT'),
    'CREATE INDEX IF NOT EXISTS staff_ical_token ON staff (ical_token)', 'CREATE INDEX IF NOT EXISTS blocks_staff_source ON blocks (staff_id, source)',
    'CREATE INDEX IF NOT EXISTS bookings_manage ON bookings (manage_token)', 'CREATE INDEX IF NOT EXISTS bookings_remind ON bookings (start_utc, reminded_at)'];
  for (const s of steps) { try { await env.DB.prepare(s).run(); } catch (e) { /* column already exists */ } }
  schemaReady = true;
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const p = url.pathname;
    try {
      if (req.method === 'OPTIONS') return cors(new Response(null, { status: 204 }));
      await ensureSchema(env);
      if (p === '/webhooks/compliance') return await compliance(req, env);
      if (p === '/webhooks/orders-paid') return await ordersPaid(req, env);
      if (p === '/webhooks/uninstalled') return await uninstalled(req, env);
      if (p.startsWith('/ical/')) return await icalFeed(env, p);
      if (p.startsWith('/m/')) return await managePage(req, env, url);
      if (p.startsWith('/api/public/')) return cors(await publicApi(req, env, url));
      if (p === '/api/session' || p.startsWith('/api/admin/')) return cors(await adminApi(req, env, url));
      if (p === '/support' || p === '/privacy') return new Response(PAGES[p.slice(1)], { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
      if (p === '/') return Response.redirect(new URL('/support', url).toString(), 302);
      return new Response('Not found', { status: 404 });
    } catch (e) {
      return cors(json({ ok: false, error: 'server' }, 500));
    }
  },
  // Every 30 minutes: import busy times from connected calendars (Google, Outlook, Apple, Airbnb, VRBO, Booking.com).
  // Also sends the 24-hour reminder emails.
  async scheduled(event, env, ctx) { ctx.waitUntil(ensureSchema(env).then(() => Promise.allSettled([syncAllCalendars(env), sendReminders(env)])));
  }
};

// ---------- utilidades ----------
const json = (d, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { 'Content-Type': 'application/json' } });
function cors(r) { const h = new Headers(r.headers); h.set('Access-Control-Allow-Origin', '*'); h.set('Access-Control-Allow-Headers', 'Content-Type, Authorization'); h.set('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE, OPTIONS'); return new Response(r.body, { status: r.status, headers: h }); }
const uid = () => crypto.randomUUID();
const validShop = s => /^[a-z0-9][a-z0-9-]*\.myshopify\.com$/.test(s || '');
const sqlTime = ms => new Date(ms).toISOString().slice(0, 19).replace('T', ' ');
const fromSql = s => Date.parse(s.replace(' ', 'T') + 'Z');
function label(min) { const h = Math.floor(min / 60), m = min % 60; return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`; }
function b64(buf) { return btoa(String.fromCharCode(...new Uint8Array(buf))); }
function b64url(buf) { return b64(buf).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
async function hmac(secret, data) { const k = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']); return crypto.subtle.sign('HMAC', k, enc.encode(data)); }
function safeEq(a, b) { if (a.length !== b.length) return false; let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0; }

// ---------- webhooks ----------
async function verifyWebhook(req, env) {
  const body = await req.text();
  const sig = req.headers.get('X-Shopify-Hmac-Sha256') || '';
  if (!env.SHOPIFY_API_SECRET || !sig) return { ok: false, body };
  const ok = safeEq(b64(await hmac(env.SHOPIFY_API_SECRET, body)), sig);
  return { ok, body, shop: req.headers.get('X-Shopify-Shop-Domain'), topic: req.headers.get('X-Shopify-Topic') };
}

async function compliance(req, env) {
  const w = await verifyWebhook(req, env);
  if (!w.ok) return new Response('Unauthorized', { status: 401 });
  const d = JSON.parse(w.body || '{}');
  if (w.topic === 'shop/redact' && validShop(w.shop)) {
    const db = env.DB;
    await db.batch([
      db.prepare('DELETE FROM bookings WHERE shop = ?').bind(w.shop),
      db.prepare('DELETE FROM blocks WHERE shop = ?').bind(w.shop),
      db.prepare('DELETE FROM service_staff WHERE service_id IN (SELECT id FROM services WHERE shop = ?)').bind(w.shop),
      db.prepare('DELETE FROM hours WHERE staff_id IN (SELECT id FROM staff WHERE shop = ?)').bind(w.shop),
      db.prepare('DELETE FROM services WHERE shop = ?').bind(w.shop),
      db.prepare('DELETE FROM staff WHERE shop = ?').bind(w.shop),
      db.prepare('DELETE FROM shops WHERE shop = ?').bind(w.shop)
    ]);
  }
  if (w.topic === 'customers/redact' && d.customer && d.customer.email) {
    await env.DB.prepare("UPDATE bookings SET customer_name = 'Eliminado', customer_email = NULL, customer_phone = NULL, notes = NULL WHERE shop = ? AND customer_email = ?").bind(w.shop, d.customer.email).run();
  }
  // customers/data_request: el negocio ve los datos del cliente en el panel; Shopify solo exige responder 200.
  return new Response('ok');
}

async function ordersPaid(req, env) {
  const w = await verifyWebhook(req, env);
  if (!w.ok) return new Response('Unauthorized', { status: 401 });
  const o = JSON.parse(w.body || '{}');
  const attr = (o.note_attributes || []).find(a => a.name === 'bookdock_booking');
  if (attr) {
    await env.DB.prepare("UPDATE bookings SET status = 'confirmada', order_id = ? WHERE id = ? AND shop = ? AND status = 'pendiente_deposito'").bind(String(o.id), attr.value, w.shop).run();
    const b = await env.DB.prepare('SELECT b.*, s.name AS service_name FROM bookings b JOIN services s ON s.id = b.service_id WHERE b.id = ?').bind(attr.value).first();
    if (b) await sendConfirmation(env, b);
  }
  return new Response('ok');
}

async function uninstalled(req, env) {
  const w = await verifyWebhook(req, env);
  if (!w.ok) return new Response('Unauthorized', { status: 401 });
  await env.DB.prepare("UPDATE shops SET uninstalled_at = datetime('now') WHERE shop = ?").bind(w.shop).run();
  return new Response('ok');
}

// ---------- token de sesión del panel (JWT HS256 de shopify.idToken()) ----------
async function verifySession(req, env) {
  const tok = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/, '');
  const [h, p, s] = tok.split('.');
  if (!h || !p || !s) return null;
  if (!safeEq(b64url(await hmac(env.SHOPIFY_API_SECRET, `${h}.${p}`)), s)) return null;
  const c = JSON.parse(atob(p.replace(/-/g, '+').replace(/_/g, '/')));
  const now = Math.floor(Date.now() / 1000);
  if (c.exp < now - 5 || (c.nbf && c.nbf > now + 5) || c.aud !== env.SHOPIFY_API_KEY) return null;
  const shop = new URL(c.dest).hostname;
  return validShop(shop) ? shop : null;
}

// ---------- plan check (server-side) ----------
// Token exchange: session token -> online access token, then read the real subscription.
const PLAN_BY_NAME = { free: 'gratis', gratis: 'gratis', basic: 'basico', 'básico': 'basico', basico: 'basico', team: 'equipo', equipo: 'equipo', pro: 'pro' };
async function verifyPlan(env, shop, idToken) {
  try {
    const t = await fetch(`https://${shop}/admin/oauth/access_token`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ client_id: env.SHOPIFY_API_KEY, client_secret: env.SHOPIFY_API_SECRET, grant_type: 'urn:ietf:params:oauth:grant-type:token-exchange', subject_token: idToken, subject_token_type: 'urn:ietf:params:oauth:token-type:id_token', requested_token_type: 'urn:shopify:params:oauth:token-type:online-access-token' })
    }).then(r => r.json());
    if (!t.access_token) return null;
    const g = await fetch(`https://${shop}/admin/api/2026-10/graphql.json`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': t.access_token },
      body: JSON.stringify({ query: '{ shop { name email plan { partnerDevelopment } } currentAppInstallation { activeSubscriptions { name status } } }' })
    }).then(r => r.json());
    const s = g.data && g.data.shop; if (!s) return null;
    const sub = (g.data.currentAppInstallation.activeSubscriptions || []).find(x => x.status === 'ACTIVE');
    const dev = !!(s.plan && s.plan.partnerDevelopment);
    const plan = sub ? (PLAN_BY_NAME[sub.name.trim().toLowerCase()] || 'gratis') : (dev ? 'pro' : null);
    return { plan, label: sub ? sub.name : (dev ? 'Pro' : null), dev, name: s.name, email: s.email };
  } catch (e) { return null; }
}

async function adminApi(req, env, url) {
  const shop = await verifySession(req, env);
  if (!shop) return json({ ok: false, error: 'unauthorized' }, 401);
  const db = env.DB, p = url.pathname, m = req.method;
  const body = m === 'GET' ? {} : await req.json().catch(() => ({}));

  if (p === '/api/session') {
    await db.prepare('INSERT INTO shops (shop) VALUES (?) ON CONFLICT(shop) DO UPDATE SET uninstalled_at = NULL').bind(shop).run();
    return json({ ok: true, shop });
  }
  if (p === '/api/admin/plan' && m === 'POST') {
    // The plan is verified server-side (token exchange + Admin API); the panel's claim is ignored.
    // Cached for 6 hours so the panel opens fast; billing changes also clear the cache on the next check.
    await db.prepare('INSERT INTO shops (shop) VALUES (?) ON CONFLICT(shop) DO UPDATE SET uninstalled_at = NULL').bind(shop).run();
    const c = await db.prepare("SELECT plan, plan_label, plan_dev FROM shops WHERE shop = ? AND plan_checked_at > datetime('now', '-6 hours')").bind(shop).first();
    if (c && !body.force) return json({ ok: true, plan: c.plan_label === '__none__' ? null : c.plan, label: c.plan_label === '__none__' ? null : c.plan_label, dev: !!c.plan_dev, cached: true });
    const idToken = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/, '');
    const v = await verifyPlan(env, shop, idToken);
    if (!v) return json({ ok: false, error: 'plan_check_failed' }, 502);
    await db.prepare("UPDATE shops SET plan = ?, plan_label = ?, plan_dev = ?, plan_checked_at = datetime('now'), name = COALESCE(?, name), email = COALESCE(?, email) WHERE shop = ?")
      .bind(v.plan || 'gratis', v.plan ? (v.label || '') : '__none__', v.dev ? 1 : 0, v.name || null, v.email || null, shop).run();
    return json({ ok: true, plan: v.plan, label: v.label, dev: v.dev });
  }
  if (p === '/api/admin/data' && m === 'GET') {
    const [sh, staff, services, links, hours] = await db.batch([
      db.prepare('SELECT * FROM shops WHERE shop = ?').bind(shop),
      db.prepare('SELECT * FROM staff WHERE shop = ? AND active = 1').bind(shop),
      db.prepare('SELECT * FROM services WHERE shop = ? AND active = 1').bind(shop),
      db.prepare('SELECT ss.* FROM service_staff ss JOIN services s ON s.id = ss.service_id WHERE s.shop = ?').bind(shop),
      db.prepare('SELECT h.* FROM hours h JOIN staff st ON st.id = h.staff_id WHERE st.shop = ?').bind(shop)
    ]);
    return json({ ok: true, shop: sh.results[0], staff: staff.results, services: services.results, serviceStaff: links.results, hours: hours.results });
  }
  if (p === '/api/admin/staff' && m === 'POST') {
    if (!body.name) return json({ ok: false, error: 'name' }, 400);
    if (body.id) {
      const own = await db.prepare('SELECT id FROM staff WHERE id = ? AND shop = ?').bind(body.id, shop).first();
      if (!own) return json({ ok: false, error: 'not_found' }, 404);
    } else {
      const sh = await db.prepare('SELECT plan FROM shops WHERE shop = ?').bind(shop).first();
      const lim = PLAN_LIMITS[sh && sh.plan] || PLAN_LIMITS.gratis;
      const n = await db.prepare("SELECT COUNT(*) AS total, SUM(CASE WHEN COALESCE(kind, 'person') <> 'person' THEN 1 ELSE 0 END) AS things FROM staff WHERE shop = ? AND active = 1").bind(shop).first();
      const isThing = (body.kind || 'person') !== 'person';
      if ((lim.total != null && n.total >= lim.total) || (lim.things != null && isThing && (n.things || 0) >= lim.things)) return json({ ok: false, error: 'plan_limit', limit: lim }, 402);
    }
    const id = body.id || uid();
    const kind = KINDS.includes(body.kind) ? body.kind : 'person';
    const details = body.details && typeof body.details === 'object' ? JSON.stringify(body.details).slice(0, 2000) : null;
    if (body.id) await db.prepare('UPDATE staff SET name = ?, role = ?, email = ?, kind = ?, details = ? WHERE id = ? AND shop = ?').bind(String(body.name).slice(0, 80), body.role || null, body.email || null, kind, details, id, shop).run();
    else await db.prepare('INSERT INTO staff (id, shop, name, role, email, kind, details) VALUES (?, ?, ?, ?, ?, ?, ?)').bind(id, shop, String(body.name).slice(0, 80), body.role || null, body.email || null, kind, details).run();
    if (Array.isArray(body.hours)) {
      const stmts = [db.prepare('DELETE FROM hours WHERE staff_id = ?').bind(id)];
      for (const h of body.hours) {
        if (!(h.dow >= 0 && h.dow <= 6) || !(h.close_min > h.open_min)) continue;
        stmts.push(db.prepare('INSERT INTO hours (staff_id, dow, open_min, close_min, break_start, break_end) VALUES (?, ?, ?, ?, ?, ?)').bind(id, h.dow, h.open_min, h.close_min, h.break_start ?? null, h.break_end ?? null));
      }
      await db.batch(stmts);
    }
    return json({ ok: true, id });
  }
  if (p === '/api/admin/settings' && m === 'POST') {
    if (body.business_type && !TYPES.includes(body.business_type)) return json({ ok: false, error: 'type' }, 400);
    const types = Array.isArray(body.business_types) ? JSON.stringify(body.business_types.filter(t => WIZARD_TYPES.includes(t)).slice(0, 10)) : null;
    await db.prepare('UPDATE shops SET business_type = COALESCE(?, business_type), business_types = COALESCE(?, business_types), onboarded = COALESCE(?, onboarded) WHERE shop = ?')
      .bind(body.business_type || null, types, body.onboarded === true ? 1 : (body.onboarded === false ? 0 : null), shop).run();
    return json({ ok: true });
  }
  if (p === '/api/admin/calendars' && m === 'GET') {
    // Make sure every resource and the business have a private feed token.
    const missing = await db.prepare('SELECT id FROM staff WHERE shop = ? AND active = 1 AND ical_token IS NULL').bind(shop).all();
    for (const r of missing.results) await db.prepare('UPDATE staff SET ical_token = ? WHERE id = ?').bind(token(), r.id).run();
    await db.prepare('UPDATE shops SET ical_token = COALESCE(ical_token, ?) WHERE shop = ?').bind(token(), shop).run();
    const [sh, res] = await db.batch([
      db.prepare('SELECT ical_token FROM shops WHERE shop = ?').bind(shop),
      db.prepare('SELECT id, name, kind, ical_token, ical_import_url, ical_synced_at, ical_status FROM staff WHERE shop = ? AND active = 1 ORDER BY name').bind(shop)
    ]);
    const base = url.origin + '/ical/';
    return json({ ok: true, shopFeed: base + 'b/' + sh.results[0].ical_token + '.ics', resources: res.results.map(r => ({ id: r.id, name: r.name, kind: r.kind, feed: base + r.ical_token + '.ics', importUrl: r.ical_import_url || '', syncedAt: r.ical_synced_at, status: r.ical_status })) });
  }
  if (p === '/api/admin/calendars' && m === 'POST') {
    const r = await db.prepare('SELECT * FROM staff WHERE id = ? AND shop = ? AND active = 1').bind(body.staff_id, shop).first();
    if (!r) return json({ ok: false, error: 'not_found' }, 404);
    let u = String(body.import_url || '').trim().replace(/^webcals?:\/\//i, 'https://');
    if (u && !/^https:\/\/[^\s]+$/i.test(u)) return json({ ok: false, error: 'url' }, 400);
    await db.prepare('UPDATE staff SET ical_import_url = ? WHERE id = ?').bind(u || null, r.id).run();
    if (!u) { await db.prepare("DELETE FROM blocks WHERE staff_id = ? AND source = 'ical'").bind(r.id).run(); await db.prepare('UPDATE staff SET ical_status = NULL, ical_synced_at = NULL WHERE id = ?').bind(r.id).run(); return json({ ok: true, removed: true }); }
    const s = await syncCalendar(env, { ...r, ical_import_url: u });
    return json({ ok: s.ok, events: s.events, error: s.error });
  }
  if (p === '/api/admin/calendars/rotate' && m === 'POST') {
    if (body.staff_id) await db.prepare('UPDATE staff SET ical_token = ? WHERE id = ? AND shop = ?').bind(token(), body.staff_id, shop).run();
    else await db.prepare('UPDATE shops SET ical_token = ? WHERE shop = ?').bind(token(), shop).run();
    return json({ ok: true });
  }
  if (p === '/api/admin/staff' && m === 'DELETE') {
    await db.prepare('UPDATE staff SET active = 0 WHERE id = ? AND shop = ?').bind(url.searchParams.get('id'), shop).run();
    return json({ ok: true });
  }
  if (p === '/api/admin/services' && m === 'POST') {
    const unit = UNITS.includes(body.pricing_unit) ? body.pricing_unit : 'fixed';
    if (unit === 'hour') { body.duration_min = 60 * Math.max(1, body.min_units || 1); }
    if (unit !== 'fixed' && unit !== 'hour') body.duration_min = body.duration_min || 60;
    if (!body.name || !(body.duration_min > 0) || !(body.price_cents >= 0)) return json({ ok: false, error: 'input' }, 400);
    if (body.id) {
      const own = await db.prepare('SELECT id FROM services WHERE id = ? AND shop = ?').bind(body.id, shop).first();
      if (!own) return json({ ok: false, error: 'not_found' }, 404);
    }
    const id = body.id || uid();
    const int = (v, d = null) => Number.isFinite(+v) && v !== '' && v !== null ? Math.round(+v) : d;
    const shPlan = (await db.prepare('SELECT plan FROM shops WHERE shop = ?').bind(shop).first() || {}).plan;
    if (!PLAN_PAID_FEATURES(shPlan)) { body.deposit_pct = 0; body.mode = 'instant'; }   // Free plan: no deposits or requests
    const vals = [String(body.name).slice(0, 120), body.category || null, body.duration_min, int(body.proc_start_min), int(body.proc_len_min), int(body.buffer_min, 0), body.price_cents, Math.min(100, Math.max(0, int(body.deposit_pct, 0))), body.deposit_variant_id || null, body.online === false ? 0 : 1,
      unit, Math.max(1, int(body.min_units, 1)), int(body.max_units), body.mode === 'request' ? 'request' : 'instant', int(body.start_min), int(body.end_min), body.description ? String(body.description).slice(0, 1000) : null];
    const cols = 'name = ?, category = ?, duration_min = ?, proc_start_min = ?, proc_len_min = ?, buffer_min = ?, price_cents = ?, deposit_pct = ?, deposit_variant_id = ?, online = ?, pricing_unit = ?, min_units = ?, max_units = ?, mode = ?, start_min = ?, end_min = ?, description = ?';
    if (body.id) await db.prepare(`UPDATE services SET ${cols} WHERE id = ? AND shop = ?`).bind(...vals, id, shop).run();
    else await db.prepare('INSERT INTO services (name, category, duration_min, proc_start_min, proc_len_min, buffer_min, price_cents, deposit_pct, deposit_variant_id, online, pricing_unit, min_units, max_units, mode, start_min, end_min, description, id, shop) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').bind(...vals, id, shop).run();
    if (Array.isArray(body.staff)) {
      const stmts = [db.prepare('DELETE FROM service_staff WHERE service_id = ?').bind(id)];
      for (const s of body.staff) stmts.push(db.prepare('INSERT INTO service_staff (service_id, staff_id) SELECT ?, id FROM staff WHERE id = ? AND shop = ?').bind(id, s, shop));
      await db.batch(stmts);
    }
    return json({ ok: true, id });
  }
  if (p === '/api/admin/services' && m === 'DELETE') {
    await db.prepare('UPDATE services SET active = 0 WHERE id = ? AND shop = ?').bind(url.searchParams.get('id'), shop).run();
    return json({ ok: true });
  }
  if (p === '/api/admin/blocks' && m === 'GET') {
    const r = await db.prepare("SELECT b.*, st.name AS staff_name FROM blocks b LEFT JOIN staff st ON st.id = b.staff_id WHERE b.shop = ? AND b.end_utc > datetime('now') ORDER BY b.start_utc").bind(shop).all();
    return json({ ok: true, blocks: r.results });
  }
  if (p === '/api/admin/blocks' && m === 'POST') {
    if (!/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(body.start_utc || '') || !/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(body.end_utc || '') || body.end_utc <= body.start_utc) return json({ ok: false, error: 'input' }, 400);
    if (body.staff_id && !(await db.prepare('SELECT id FROM staff WHERE id = ? AND shop = ?').bind(body.staff_id, shop).first())) return json({ ok: false, error: 'staff' }, 400);
    const id = uid();
    await db.prepare('INSERT INTO blocks (id, shop, staff_id, start_utc, end_utc, reason, yearly) VALUES (?, ?, ?, ?, ?, ?, ?)').bind(id, shop, body.staff_id || null, body.start_utc, body.end_utc, body.reason ? String(body.reason).slice(0, 120) : null, body.yearly ? 1 : 0).run();
    return json({ ok: true, id });
  }
  if (p === '/api/admin/blocks' && m === 'DELETE') {
    await db.prepare('DELETE FROM blocks WHERE id = ? AND shop = ?').bind(url.searchParams.get('id'), shop).run();
    return json({ ok: true });
  }
  if (p === '/api/admin/availability' && m === 'GET') {
    const q = url.searchParams, date = q.get('date') || '';
    const service = await db.prepare('SELECT * FROM services WHERE id = ? AND shop = ? AND active = 1').bind(q.get('service'), shop).first();
    if (!service || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return json({ ok: false, error: 'input' }, 400);
    const linked = (await db.prepare('SELECT staff_id FROM service_staff WHERE service_id = ?').bind(service.id).all()).results.map(r => r.staff_id);
    const want = q.get('staff');
    return json({ ok: true, slots: await slotsFor(env, shop, service, want && want !== 'any' ? linked.filter(i => i === want) : linked, date) });
  }
  if (p === '/api/admin/bookings' && m === 'GET') {
    const from = url.searchParams.get('from'), to = url.searchParams.get('to');
    const r = await db.prepare('SELECT b.*, s.name AS service_name, st.name AS staff_name FROM bookings b JOIN services s ON s.id = b.service_id JOIN staff st ON st.id = b.staff_id WHERE b.shop = ? AND b.start_utc >= ? AND b.start_utc < ? ORDER BY b.start_utc').bind(shop, from, to).all();
    return json({ ok: true, bookings: r.results });
  }
  if (p === '/api/admin/bookings' && m === 'POST') {
    // Manual booking from the panel (phone call or walk-in).
    const service = await db.prepare('SELECT * FROM services WHERE id = ? AND shop = ? AND active = 1').bind(body.service, shop).first();
    if (!service || !body.name || (!isRange(service) && !/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(body.start || ''))) return json({ ok: false, error: 'input' }, 400);
    const linked = (await db.prepare('SELECT staff_id FROM service_staff WHERE service_id = ?').bind(service.id).all()).results.map(r => r.staff_id);
    if (!linked.includes(body.staff)) return json({ ok: false, error: 'staff' }, 400);
    let a, z, units = 1;
    if (isRange(service)) {
      const r = await rangeTimes(db, shop, service, body.start_date, body.units);
      if (!r) return json({ ok: false, error: 'input' }, 400);
      ({ a, z, units } = r);
    } else { a = fromSql(body.start); z = a + (service.duration_min + (service.buffer_min || 0)) * 6e4; }
    const busy = await busyFor(db, body.staff, sqlTime(a - 864e5), sqlTime(z + 864e5));
    if (busy.some(([ba, bz]) => a < bz && z > ba)) return json({ ok: false, error: 'taken' }, 409);
    const id = uid();
    await db.prepare(`INSERT INTO bookings (id, shop, service_id, staff_id, start_utc, end_utc, status, customer_name, customer_email, customer_phone, price_cents, deposit_cents, notes, source, units)
      VALUES (?, ?, ?, ?, ?, ?, 'confirmada', ?, ?, ?, ?, 0, ?, 'admin', ?)`).bind(id, shop, service.id, body.staff, sqlTime(a), sqlTime(z), String(body.name).slice(0, 120), body.email ? String(body.email).slice(0, 200) : null, String(body.phone || '').slice(0, 40), service.price_cents * units, body.notes ? String(body.notes).slice(0, 500) : null, units).run();
    if (body.email) await sendConfirmation(env, { id, shop, customer_name: body.name, customer_email: body.email, start_utc: sqlTime(a), end_utc: sqlTime(z), service_name: service.name });
    return json({ ok: true, id });
  }
  if (p === '/api/admin/bookings/link' && m === 'GET') {
    // Private link where the customer can confirm, change or cancel (to copy and send by text)
    const b = await db.prepare('SELECT id, manage_token FROM bookings WHERE id = ? AND shop = ?').bind(url.searchParams.get('id'), shop).first();
    if (!b) return json({ ok: false, error: 'not_found' }, 404);
    return json({ ok: true, url: `${PUBLIC_URL}/m/${await manageToken(db, b)}` });
  }
  if (p === '/api/admin/bookings' && m === 'PATCH' && (body.start || body.staff) && !body.status) {
    // Move an appointment to another time and/or team member (drag and drop in the schedule)
    const b = await db.prepare('SELECT * FROM bookings WHERE id = ? AND shop = ?').bind(body.id, shop).first();
    if (!b) return json({ ok: false, error: 'not_found' }, 404);
    const service = await db.prepare('SELECT * FROM services WHERE id = ? AND shop = ?').bind(b.service_id, shop).first();
    if (!service || isRange(service)) return json({ ok: false, error: 'unit' }, 400);
    const staff = body.staff || b.staff_id;
    const linked = (await db.prepare('SELECT staff_id FROM service_staff WHERE service_id = ?').bind(service.id).all()).results.map(r => r.staff_id);
    if (!linked.includes(staff)) return json({ ok: false, error: 'staff' }, 400);
    const startS = body.start || b.start_utc;
    if (!/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(startS)) return json({ ok: false, error: 'input' }, 400);
    const a = fromSql(startS), z = a + (fromSql(b.end_utc) - fromSql(b.start_utc));
    const others = await db.prepare(`SELECT start_utc, end_utc FROM bookings WHERE staff_id = ? AND id != ? AND status IN ${ACTIVE} AND start_utc < ? AND end_utc > ?`).bind(staff, b.id, sqlTime(z), sqlTime(a)).all();
    const blocks = await db.prepare('SELECT start_utc, end_utc FROM blocks WHERE shop = ? AND (staff_id IS NULL OR staff_id = ?) AND start_utc < ? AND end_utc > ?').bind(shop, staff, sqlTime(z), sqlTime(a)).all();
    if (others.results.length || blocks.results.length) return json({ ok: false, error: 'taken' }, 409);
    await db.prepare('UPDATE bookings SET start_utc = ?, end_utc = ?, staff_id = ? WHERE id = ? AND shop = ?').bind(sqlTime(a), sqlTime(z), staff, b.id, shop).run();
    return json({ ok: true, start_utc: sqlTime(a), end_utc: sqlTime(z), staff_id: staff });
  }
  if (p === '/api/admin/bookings' && m === 'PATCH') {
    const ok = STATUSES.includes(body.status);
    if (!ok) return json({ ok: false, error: 'status' }, 400);
    await db.prepare('UPDATE bookings SET status = ? WHERE id = ? AND shop = ?').bind(body.status, body.id, shop).run();
    return json({ ok: true });
  }
  return json({ ok: false, error: 'not_found' }, 404);
}

// ---------- disponibilidad ----------
async function busyFor(db, staffId, fromSqlT, toSqlT) {
  const r = await db.prepare(`SELECT b.start_utc, b.end_utc, s.proc_start_min, s.proc_len_min FROM bookings b JOIN services s ON s.id = b.service_id
    WHERE b.staff_id = ? AND b.status IN ${ACTIVE} AND b.start_utc < ? AND b.end_utc > ?`).bind(staffId, toSqlT, fromSqlT).all();
  const out = [];
  for (const b of r.results) {
    const a = fromSql(b.start_utc), z = fromSql(b.end_utc);
    if (b.proc_len_min) { // el tiempo de proceso deja al empleado libre
      out.push([a, a + b.proc_start_min * 6e4], [a + (b.proc_start_min + b.proc_len_min) * 6e4, z]);
    } else out.push([a, z]);
  }
  return out;
}

// ---------- rentals and stays (date ranges) ----------
const isRange = s => ['day', 'night', 'month'].includes(s.pricing_unit);
async function rangeTimes(db, shop, s, date, unitsIn) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '')) return null;
  const units = Math.round(+unitsIn || 0);
  if (units < (s.min_units || 1) || (s.max_units && units > s.max_units) || units > 366) return null;
  const sh = await db.prepare('SELECT tz_offset_min FROM shops WHERE shop = ?').bind(shop).first();
  const tz = sh ? sh.tz_offset_min : -240;
  const [y, mo, d] = date.split('-').map(Number);
  const dayUtc = Date.UTC(y, mo - 1, d) - tz * 6e4;
  const startMin = s.start_min ?? (s.pricing_unit === 'night' ? 15 * 60 : 10 * 60);
  const endMin = s.end_min ?? (s.pricing_unit === 'night' ? 11 * 60 : startMin);
  const a = dayUtc + startMin * 6e4;
  let endDay;
  if (s.pricing_unit === 'month') endDay = Date.UTC(y, mo - 1 + units, d) - tz * 6e4;
  else endDay = dayUtc + units * 864e5;
  const z = endDay + endMin * 6e4 + (s.buffer_min || 0) * 6e4;
  if (a < Date.now() || z <= a) return null;
  return { a, z, units };
}
async function freeResources(db, ids, a, z) {
  const out = [];
  for (const sid of ids) {
    const busy = await busyFor(db, sid, sqlTime(a), sqlTime(z));
    const blocks = await db.prepare('SELECT b.start_utc, b.end_utc FROM blocks b JOIN staff st ON st.shop = b.shop WHERE st.id = ? AND (b.staff_id IS NULL OR b.staff_id = ?) AND b.start_utc < ? AND b.end_utc > ?').bind(sid, sid, sqlTime(z), sqlTime(a)).all();
    for (const bl of blocks.results) busy.push([fromSql(bl.start_utc), fromSql(bl.end_utc)]);
    if (!busy.some(([ba, bz]) => a < bz && z > ba)) out.push(sid);
  }
  return out;
}

async function daysFor(db, shop, s, ids, month) {
  if (!ids.length) return [];
  const sh = await db.prepare('SELECT tz_offset_min FROM shops WHERE shop = ?').bind(shop).first();
  const tz = sh ? sh.tz_offset_min : -240;
  const [y, mo] = month.split('-').map(Number);
  const last = new Date(Date.UTC(y, mo, 0)).getUTCDate();
  const from = Date.UTC(y, mo - 1, 1) - tz * 6e4;
  const R = isRange(s), minU = s.min_units || 1;
  const span = R ? (s.pricing_unit === 'month' ? 31 * minU + 2 : minU + 2) * 864e5 : 864e5;
  const to = from + last * 864e5 + span;
  const ph = ids.map(() => '?').join(',');
  const [hrs, bk, bl] = await db.batch([
    db.prepare(`SELECT * FROM hours WHERE staff_id IN (${ph})`).bind(...ids),
    db.prepare(`SELECT b.staff_id, b.start_utc, b.end_utc, sv.proc_start_min, sv.proc_len_min FROM bookings b JOIN services sv ON sv.id = b.service_id WHERE b.staff_id IN (${ph}) AND b.status IN ${ACTIVE} AND b.start_utc < ? AND b.end_utc > ?`).bind(...ids, sqlTime(to), sqlTime(from)),
    db.prepare('SELECT staff_id, start_utc, end_utc FROM blocks WHERE shop = ? AND start_utc < ? AND end_utc > ?').bind(shop, sqlTime(to), sqlTime(from))
  ]);
  const busy = {};
  for (const id of ids) busy[id] = [];
  for (const b of bk.results) {
    const a = fromSql(b.start_utc), z = fromSql(b.end_utc);
    if (b.proc_len_min) busy[b.staff_id].push([a, a + b.proc_start_min * 6e4], [a + (b.proc_start_min + b.proc_len_min) * 6e4, z]);
    else busy[b.staff_id].push([a, z]);
  }
  for (const b of bl.results) for (const id of ids) if (!b.staff_id || b.staff_id === id) busy[id].push([fromSql(b.start_utc), fromSql(b.end_utc)]);
  const hit = (id, a, z) => busy[id].some(([ba, bz]) => a < bz && z > ba);
  const lead = Date.now() + 60 * 6e4, len = s.duration_min + (s.buffer_min || 0), out = [];
  for (let d = 1; d <= last; d++) {
    const dayUtc = Date.UTC(y, mo - 1, d) - tz * 6e4, date = `${month}-${String(d).padStart(2, '0')}`;
    if (dayUtc + 864e5 < Date.now()) continue;
    let ok = false;
    if (R) {
      const startMin = s.start_min ?? (s.pricing_unit === 'night' ? 900 : 600), endMin = s.end_min ?? (s.pricing_unit === 'night' ? 660 : startMin);
      const a = dayUtc + startMin * 6e4;
      const endDay = s.pricing_unit === 'month' ? Date.UTC(y, mo - 1 + minU, d) - tz * 6e4 : dayUtc + minU * 864e5;
      const z = endDay + endMin * 6e4 + (s.buffer_min || 0) * 6e4;
      ok = a >= Date.now() && ids.some(id => !hit(id, a, z));
    } else {
      const dow = new Date(Date.UTC(y, mo - 1, d)).getUTCDay();
      for (const id of ids) {
        const h = hrs.results.find(x => x.staff_id === id && x.dow === dow);
        if (!h) continue;
        const br = h.break_start != null ? [dayUtc + h.break_start * 6e4, dayUtc + h.break_end * 6e4] : null;
        for (let t = h.open_min; t + s.duration_min <= h.close_min; t += 15) {
          const a = dayUtc + t * 6e4, z = a + len * 6e4;
          if (a < lead || hit(id, a, z) || (br && a < br[1] && z > br[0])) continue;
          ok = true; break;
        }
        if (ok) break;
      }
    }
    if (ok) out.push(date);
  }
  return out;
}

async function slotsFor(env, shop, service, staffIds, date) {
  const db = env.DB;
  const sh = await db.prepare('SELECT tz_offset_min FROM shops WHERE shop = ?').bind(shop).first();
  const tz = sh ? sh.tz_offset_min : -240;
  const [y, mo, d] = date.split('-').map(Number);
  const dayUtc = Date.UTC(y, mo - 1, d) - tz * 6e4;          // medianoche local en UTC
  const dow = new Date(Date.UTC(y, mo - 1, d)).getUTCDay();
  const len = service.duration_min + (service.buffer_min || 0);
  const lead = Date.now() + 60 * 6e4;                          // no reservar con menos de 1 hora
  const blocks = await db.prepare('SELECT staff_id, start_utc, end_utc FROM blocks WHERE shop = ? AND start_utc < ? AND end_utc > ?').bind(shop, sqlTime(dayUtc + 864e5), sqlTime(dayUtc)).all();
  const slots = new Map();
  for (const sid of staffIds) {
    const h = await db.prepare('SELECT * FROM hours WHERE staff_id = ? AND dow = ?').bind(sid, dow).first();
    if (!h) continue;
    const busy = await busyFor(db, sid, sqlTime(dayUtc), sqlTime(dayUtc + 864e5));
    for (const bl of blocks.results) if (!bl.staff_id || bl.staff_id === sid) busy.push([fromSql(bl.start_utc), fromSql(bl.end_utc)]);
    if (h.break_start != null) busy.push([dayUtc + h.break_start * 6e4, dayUtc + h.break_end * 6e4]);
    for (let t = h.open_min; t + service.duration_min <= h.close_min; t += 15) {
      const a = dayUtc + t * 6e4, z = a + len * 6e4;
      if (a < lead || slots.has(t)) continue;
      if (busy.some(([ba, bz]) => a < bz && z > ba)) continue;
      slots.set(t, { start: sqlTime(a), staff: sid, label: label(t), m: t });
    }
  }
  return [...slots.entries()].sort((a, b) => a[0] - b[0]).map(e => e[1]);
}

async function publicApi(req, env, url) {
  const db = env.DB, p = url.pathname;
  const q = url.searchParams;
  const body = req.method === 'POST' ? await req.json().catch(() => ({})) : {};
  const shop = q.get('shop') || body.shop;
  if (!validShop(shop)) return json({ ok: false, error: 'shop' }, 400);

  if (p === '/api/public/services') {
    const [svc, links] = await db.batch([
      db.prepare('SELECT id, name, category, duration_min, price_cents, deposit_pct, pricing_unit, min_units, max_units, mode, description FROM services WHERE shop = ? AND active = 1 AND online = 1 ORDER BY category, name').bind(shop),
      db.prepare('SELECT ss.service_id, st.id, st.name, st.kind FROM service_staff ss JOIN staff st ON st.id = ss.staff_id JOIN services s ON s.id = ss.service_id WHERE s.shop = ? AND st.active = 1').bind(shop)
    ]);
    // One business per shop: the booking page only shows services for the type of business chosen in the app
    const shopRow = await db.prepare('SELECT business_types FROM shops WHERE shop = ?').bind(shop).first();
    let btypes = []; try { btypes = JSON.parse((shopRow && shopRow.business_types) || '[]') || []; } catch (e) {}
    const want = btypes.length === 1 ? (['barber', 'salon', 'nails', 'spa'].includes(btypes[0]) ? 'appt' : btypes[0]) : null;
    const wsOf = s => {
      const u = s.pricing_unit || 'fixed';
      if (u === 'month') return 'longterm';
      if (u === 'night') return 'stays';
      const k = (links.results.find(l => l.service_id === s.id) || {}).kind || 'person';
      return { vehicle: 'vehicles', equipment: 'equipment', space: 'venues', property: 'stays' }[k] || 'appt';
    };
    if (want) svc.results = svc.results.filter(s => wsOf(s) === want);
    return json({ ok: true, business: btypes.length === 1 ? btypes[0] : null, services: svc.results.map(s => ({ id: s.id, name: s.name, category: s.category, duration: s.duration_min, price: (s.price_cents / 100).toFixed(2), deposit: s.deposit_pct, unit: s.pricing_unit || 'fixed', min: s.min_units || 1, max: s.max_units || null, mode: s.mode || 'instant', desc: s.description || '', staff: links.results.filter(l => l.service_id === s.id).map(l => ({ id: l.id, name: l.name, kind: l.kind || 'person' })) })) });
  }

  const svcId = q.get('service') || body.service;
  const service = await db.prepare('SELECT * FROM services WHERE id = ? AND shop = ? AND active = 1').bind(svcId, shop).first();
  if (!service) return json({ ok: false, error: 'service' }, 404);
  const linked = (await db.prepare('SELECT staff_id FROM service_staff WHERE service_id = ?').bind(service.id).all()).results.map(r => r.staff_id);

  if (p === '/api/public/days') {
    // Which days of a month can be booked (calendar). month = YYYY-MM. 4 queries for the whole month.
    const month = q.get('month') || '';
    if (!/^\d{4}-\d{2}$/.test(month)) return json({ ok: false, error: 'month' }, 400);
    const want = q.get('staff');
    const ids = want && want !== 'any' ? linked.filter(i => i === want) : linked;
    return json({ ok: true, days: await daysFor(db, shop, service, ids, month) });
  }
  if (p === '/api/public/quote') {
    if (!isRange(service)) return json({ ok: false, error: 'unit' }, 400);
    const r = await rangeTimes(db, shop, service, q.get('date'), q.get('units'));
    if (!r) return json({ ok: false, error: 'input' }, 400);
    const want = q.get('staff');
    const free = await freeResources(db, want && want !== 'any' ? linked.filter(i => i === want) : linked, r.a, r.z);
    return json({ ok: true, available: free.length > 0, staff: free[0] || null, start: sqlTime(r.a), end: sqlTime(r.z), units: r.units, total: (service.price_cents * r.units / 100).toFixed(2) });
  }
  if (p === '/api/public/availability') {
    const date = q.get('date') || '';
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return json({ ok: false, error: 'date' }, 400);
    const want = q.get('staff');
    const ids = want && want !== 'any' ? linked.filter(i => i === want) : linked;
    return json({ ok: true, slots: await slotsFor(env, shop, service, ids, date) });
  }

  if (p === '/api/public/bookings' && req.method === 'POST') {
    if (!body.name || !/.+@.+\..+/.test(body.email || '')) return json({ ok: false, error: 'customer' }, 400);
    let a, z, units = 1;
    if (isRange(service)) {
      const r = await rangeTimes(db, shop, service, body.date, body.units);
      if (!r) return json({ ok: false, error: 'input' }, 400);
      ({ a, z, units } = r);
      if (!body.staff || body.staff === 'any') body.staff = (await freeResources(db, linked, a, z))[0];
    } else {
      if (!/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(body.start || '')) return json({ ok: false, error: 'input' }, 400);
      a = fromSql(body.start); z = a + (service.duration_min + (service.buffer_min || 0)) * 6e4;
    }
    if (!linked.includes(body.staff)) return json({ ok: false, error: 'taken' }, 409);
    // Revisa que la hora siga libre justo antes de guardar.
    const busy = await busyFor(db, body.staff, sqlTime(a - 864e5), sqlTime(z + 864e5));
    if (a < Date.now() || busy.some(([ba, bz]) => a < bz && z > ba)) return json({ ok: false, error: 'taken' }, 409);
    const id = uid();
    const total = service.price_cents * units;
    const isRequest = service.mode === 'request';
    const dep = isRequest ? 0 : Math.round(total * (service.deposit_pct || 0) / 100);
    const needDep = dep > 0 && service.deposit_variant_id;
    await db.prepare(`INSERT INTO bookings (id, shop, service_id, staff_id, start_utc, end_utc, status, customer_name, customer_email, customer_phone, price_cents, deposit_cents, units, notes)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).bind(id, shop, service.id, body.staff, sqlTime(a), sqlTime(z), isRequest ? 'solicitud' : (needDep ? 'pendiente_deposito' : 'confirmada'),
      String(body.name).slice(0, 120), String(body.email).slice(0, 200), String(body.phone || '').slice(0, 40), total, dep, units, body.notes ? String(body.notes).slice(0, 500) : null).run();
    if (isRequest) return json({ ok: true, id, request: true });
    if (needDep) {
      const vid = String(service.deposit_variant_id).split('/').pop();
      return json({ ok: true, id, checkoutUrl: `https://${shop}/cart/${vid}:1?attributes[bookdock_booking]=${id}` });
    }
    await sendConfirmation(env, { id, shop, customer_name: body.name, customer_email: body.email, start_utc: sqlTime(a), end_utc: sqlTime(z), service_name: service.name });
    return json({ ok: true, id });
  }
  return json({ ok: false, error: 'not_found' }, 404);
}

// ---------- email + invitación al calendario (.ics) ----------
function ics(b) {
  const f = s => s.replace(/[-: ]/g, '').slice(0, 15) + 'Z';
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//BookDock//ES', 'METHOD:REQUEST', 'BEGIN:VEVENT', `UID:${b.id}@getbookdock.com`, `DTSTAMP:${f(sqlTime(Date.now()))}`,
    `DTSTART:${f(b.start_utc)}`, `DTEND:${f(b.end_utc)}`, `SUMMARY:${b.service_name}`, 'BEGIN:VALARM', 'TRIGGER:-PT2H', 'ACTION:DISPLAY', 'DESCRIPTION:Recordatorio de tu cita', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
}

// ---------- customer emails (EN first, ES second) and the "manage my booking" page ----------
const PUBLIC_URL = 'https://bookdock-api.divine-dust-049c.workers.dev';
const hEsc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const BIZ_WORD = {   // what to call a booking, by type of business: [en, es]
  appt: ['appointment', 'cita'], vehicles: ['rental', 'alquiler'], equipment: ['rental', 'alquiler'], stays: ['stay', 'estadía'], longterm: ['lease', 'alquiler'], venues: ['reservation', 'reserva']
};
const wsOfType = t => (['barber', 'salon', 'nails', 'spa'].includes(t) ? 'appt' : t) || 'appt';
async function shopInfo(db, shop) {
  const r = await db.prepare('SELECT tz_offset_min, business_types FROM shops WHERE shop = ?').bind(shop).first();
  let t = []; try { t = JSON.parse((r && r.business_types) || '[]') || []; } catch (e) {}
  return { tz: r ? r.tz_offset_min : -240, ws: wsOfType(t.length === 1 ? t[0] : null), name: shop.replace('.myshopify.com', '').replace(/[-_]+/g, ' ').replace(/\b\w/g, c => c.toUpperCase()) };
}
function fmtWhen(ms, tz, lang) {
  return new Date(ms + tz * 6e4).toLocaleString(lang === 'es' ? 'es-PR' : 'en-US', { timeZone: 'UTC', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' });
}
async function manageToken(db, b) {
  if (b.manage_token) return b.manage_token;
  const t = token();
  await db.prepare('UPDATE bookings SET manage_token = ? WHERE id = ? AND manage_token IS NULL').bind(t, b.id).run();
  const r = await db.prepare('SELECT manage_token FROM bookings WHERE id = ?').bind(b.id).first();
  return (r && r.manage_token) || t;
}
async function sendEmail(env, to, subject, html, attach) {
  if (!env.RESEND_API_KEY || !to) return false;   // no email provider yet: nothing is sent
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST', headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: env.EMAIL_FROM, to: [to], subject, html, attachments: attach ? [attach] : undefined })
  });
  return r.ok;
}
function emailShell(blocks) {
  return `<div style="font-family:Helvetica,Arial,sans-serif;max-width:560px;margin:0 auto;color:#0A0A0A;line-height:1.5">${blocks.join('<hr style="border:0;border-top:1px solid #e5e5e5;margin:28px 0">')}<p style="color:#8a8a8a;font-size:12px;margin-top:28px">Bookings by BookDock</p></div>`;
}
const btn = (href, text, primary) => `<a href="${href}" style="display:inline-block;margin:4px 6px 4px 0;padding:11px 18px;border-radius:10px;text-decoration:none;font-weight:700;${primary ? 'background:#12A386;color:#fff' : 'border:1px solid #cfcfcf;color:#0A0A0A'}">${text}</a>`;
async function bookingEmail(env, b, kind) {
  const db = env.DB, info = await shopInfo(db, b.shop), w = BIZ_WORD[info.ws] || BIZ_WORD.appt;
  const t = await manageToken(db, b), link = `${PUBLIC_URL}/m/${t}`, start = fromSql(b.start_utc);
  const L = lang => {
    const es = lang === 'es', when = fmtWhen(start, info.tz, lang), word = es ? w[1] : w[0];
    const title = kind === 'reminder'
      ? (es ? `Recordatorio: tu ${word} es mañana` : `Reminder: your ${word} is tomorrow`)
      : (es ? `Tu ${word} está confirmada` : `Your ${word} is confirmed`);
    return `<div lang="${lang}"><h2 style="margin:0 0 8px">${title}</h2>
      <p>${es ? 'Hola' : 'Hi'} ${hEsc(b.customer_name)},</p>
      <p><b>${hEsc(b.service_name)}</b>${b.staff_name ? ` · ${hEsc(b.staff_name)}` : ''}<br>${hEsc(when)}<br>${hEsc(info.name)}</p>
      <p>${kind === 'reminder' ? btn(link + '?do=confirm&lang=' + lang, es ? 'Confirmo que voy' : "I'll be there", true) : ''}${btn(link + '?lang=' + lang, es ? 'Cambiar o cancelar' : 'Change or cancel')}</p></div>`;
  };
  const subject = kind === 'reminder' ? `Reminder · Recordatorio: ${b.service_name}` : `Confirmed · Confirmada: ${b.service_name}`;
  const attach = kind === 'confirm' ? { filename: 'booking.ics', content: btoa(unescape(encodeURIComponent(ics(b)))) } : null;
  return sendEmail(env, b.customer_email, subject, emailShell([L('en'), L('es')]), attach);
}
async function sendConfirmation(env, b) {
  if (!b.customer_email) return;
  try { await bookingEmail(env, b, 'confirm'); } catch (e) {}
}
// Every 30 min (cron): one reminder per booking, about 24 hours before it starts.
async function sendReminders(env) {
  if (!env.RESEND_API_KEY) return;
  const now = Date.now();
  const r = await env.DB.prepare(`SELECT b.*, s.name AS service_name, st.name AS staff_name FROM bookings b JOIN services s ON s.id = b.service_id JOIN staff st ON st.id = b.staff_id
    WHERE b.status IN ('confirmada','pendiente_deposito') AND b.reminded_at IS NULL AND b.customer_email IS NOT NULL AND b.customer_email != '' AND b.start_utc >= ? AND b.start_utc < ? LIMIT 40`)
    .bind(sqlTime(now + 20 * 36e5), sqlTime(now + 26 * 36e5)).all();
  for (const b of r.results) {
    try { if (await bookingEmail(env, b, 'reminder')) await env.DB.prepare('UPDATE bookings SET reminded_at = ? WHERE id = ?').bind(sqlTime(now), b.id).run(); } catch (e) {}
  }
}

// Customer page from the email link: confirm, change the time (same team member) or cancel.
async function managePage(req, env, url) {
  const db = env.DB, tok = url.pathname.split('/')[2] || '';
  const lang = (url.searchParams.get('lang') || (req.headers.get('Accept-Language') || '').slice(0, 2)) === 'es' ? 'es' : 'en', es = lang === 'es';
  const T = es
    ? { title: 'Tu reserva', notFound: 'No encontramos esta reserva. Puede que el enlace haya cambiado.', confirm: 'Confirmo que voy', confirmed: '¡Gracias! Confirmaste tu asistencia.', change: 'Cambiar la hora', cancel: 'Cancelar', cancelQ: '¿Seguro que quieres cancelar?', cancelled: 'Tu reserva fue cancelada.', moved: 'Listo. Tu nueva hora es', pick: 'Escoge un día', times: 'Horas disponibles', none: 'No hay horas libres ese día. Prueba otro.', late: 'Ya no se puede cambiar ni cancelar en línea (menos de 2 horas). Comunícate con el negocio.', closed: 'Esta reserva ya no se puede cambiar.', back: 'Volver', status: { solicitud: 'Solicitud enviada', confirmada: 'Confirmada', pendiente_deposito: 'Esperando depósito', cancelada: 'Cancelada', completada: 'Completada', no_show: 'No llegó', llego: 'Llegó', en_servicio: 'En curso' }, rangeNote: 'Para cambiar las fechas, comunícate con el negocio.' }
    : { title: 'Your booking', notFound: "We couldn't find this booking. The link may have changed.", confirm: "I'll be there", confirmed: 'Thanks! You confirmed you are coming.', change: 'Change the time', cancel: 'Cancel', cancelQ: 'Are you sure you want to cancel?', cancelled: 'Your booking was cancelled.', moved: 'Done. Your new time is', pick: 'Pick a day', times: 'Available times', none: 'No times left that day. Try another one.', late: 'It can no longer be changed or cancelled online (less than 2 hours). Please contact the business.', closed: 'This booking can no longer be changed.', back: 'Back', status: { solicitud: 'Request sent', confirmada: 'Confirmed', pendiente_deposito: 'Awaiting deposit', cancelada: 'Cancelled', completada: 'Completed', no_show: 'No-show', llego: 'Arrived', en_servicio: 'In progress' }, rangeNote: 'To change the dates, please contact the business.' };
  const page = (body, code = 200) => new Response(`<!doctype html><html lang="${lang}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${T.title} · BookDock</title>
    <style>body{font-family:system-ui,-apple-system,sans-serif;margin:0;background:#f6f7f7;color:#0A0A0A}main{max-width:480px;margin:0 auto;padding:24px 18px}.card{background:#fff;border:1px solid #e5e5e5;border-radius:16px;padding:20px;margin-bottom:14px}h1{font-size:22px;margin:0 0 4px}.muted{color:#6b6b6b}.badge{display:inline-block;font-size:12px;font-weight:700;padding:3px 10px;border-radius:999px;background:#E9FBF6;color:#0d7a64}.badge.x{background:#f1f1f1;color:#6b6b6b}button,.b{display:block;width:100%;box-sizing:border-box;font:inherit;font-weight:700;font-size:16px;padding:14px;border-radius:12px;border:1px solid #d4d4d4;background:#fff;color:#0A0A0A;margin-top:10px;cursor:pointer;text-align:center;text-decoration:none}button.p{background:#12A386;border-color:#12A386;color:#fff}button.d{color:#B42318}.slots{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.slots button{margin:0;font-size:14px;padding:11px 4px}input[type=date]{width:100%;box-sizing:border-box;font:inherit;font-size:16px;padding:12px;border:1px solid #d4d4d4;border-radius:12px}.ok{background:#E9FBF6;border-color:#9FE8D6}</style>
    <main>${body}<p class="muted" style="text-align:center;font-size:12px">Bookings by BookDock</p></main></html>`, { status: code, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
  if (!/^[a-f0-9]{40,80}$/.test(tok)) return page(`<div class="card">${T.notFound}</div>`, 404);
  const b = await db.prepare('SELECT b.*, s.name AS service_name, s.pricing_unit, st.name AS staff_name FROM bookings b JOIN services s ON s.id = b.service_id JOIN staff st ON st.id = b.staff_id WHERE b.manage_token = ?').bind(tok).first();
  if (!b) return page(`<div class="card">${T.notFound}</div>`, 404);
  const info = await shopInfo(db, b.shop), start = fromSql(b.start_utc), len = fromSql(b.end_utc) - start;
  const open = ['confirmada', 'pendiente_deposito', 'solicitud'].includes(b.status), late = start - Date.now() < 2 * 36e5, range = ['day', 'night', 'month'].includes(b.pricing_unit);
  const form = (action, label, cls, extra = '') => `<form method="post"><input type="hidden" name="action" value="${action}">${extra}<button class="${cls}" type="submit"${action === 'cancel' ? ` onclick="return confirm('${T.cancelQ}')"` : ''}>${label}</button></form>`;
  let msg = '';
  const doNow = req.method === 'POST' ? null : url.searchParams.get('do');
  if (req.method === 'POST' || doNow === 'confirm') {
    const f = req.method === 'POST' ? await req.formData() : new Map([['action', 'confirm']]);
    const action = f.get('action');
    if (!open) msg = T.closed;
    else if (action === 'confirm') { await db.prepare('UPDATE bookings SET confirmed_at = ? WHERE id = ?').bind(sqlTime(Date.now()), b.id).run(); msg = T.confirmed; }
    else if (late) msg = T.late;
    else if (action === 'cancel') { await db.prepare("UPDATE bookings SET status = 'cancelada' WHERE id = ?").bind(b.id).run(); b.status = 'cancelada'; msg = T.cancelled; }
    else if (action === 'move' && !range) {
      const want = String(f.get('start') || ''), date = want.slice(0, 10);
      const service = await db.prepare('SELECT * FROM services WHERE id = ?').bind(b.service_id).first();
      const ok = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(want) && (await slotsFor(env, b.shop, service, [b.staff_id], localDate(fromSql(want), info.tz))).some(s => s.start === want);
      if (ok) { const a = fromSql(want); await db.prepare('UPDATE bookings SET start_utc = ?, end_utc = ?, reminded_at = NULL WHERE id = ?').bind(sqlTime(a), sqlTime(a + len), b.id).run(); b.start_utc = sqlTime(a); msg = `${T.moved} ${hEsc(fmtWhen(a, info.tz, lang))}`; b.moved = true; }
      else msg = T.none;
      void date;
    }
  }
  const when = fmtWhen(fromSql(b.start_utc), info.tz, lang);
  let body = `<div class="card"><span class="badge${open ? '' : ' x'}">${T.status[b.status] || b.status}</span><h1 style="margin-top:10px">${hEsc(b.service_name)}</h1>
    <div class="muted">${hEsc(when)}<br>${hEsc(b.staff_name)} · ${hEsc(info.name)}</div></div>`;
  if (msg) body += `<div class="card ok">${msg}</div>`;
  if (open && !late) {
    const pick = url.searchParams.get('date');
    if (!b.moved && (url.searchParams.get('change') !== null || pick)) {
      if (range) body += `<div class="card">${T.rangeNote}</div>`;
      else {
        const service = await db.prepare('SELECT * FROM services WHERE id = ?').bind(b.service_id).first();
        const day = /^\d{4}-\d{2}-\d{2}$/.test(pick || '') ? pick : localDate(fromSql(b.start_utc), info.tz);
        const slots = (await slotsFor(env, b.shop, service, [b.staff_id], day)).filter(s => s.start !== b.start_utc);
        body += `<div class="card"><form method="get"><input type="hidden" name="lang" value="${lang}"><label class="muted">${T.pick}</label><input type="date" name="date" value="${day}" min="${localDate(Date.now(), info.tz)}" onchange="this.form.submit()"></form>
          <p class="muted" style="margin:14px 0 8px">${T.times}</p>${slots.length ? `<div class="slots">${slots.map(s => `<form method="post"><input type="hidden" name="action" value="move"><input type="hidden" name="start" value="${s.start}"><button type="submit">${s.label}</button></form>`).join('')}</div>` : `<p>${T.none}</p>`}
          <a class="b" href="?lang=${lang}">${T.back}</a></div>`;
      }
    } else {
      body += `<div class="card">${b.confirmed_at || msg === T.confirmed ? '' : form('confirm', T.confirm, 'p')}${range ? '' : `<a class="b" href="?change&lang=${lang}">${T.change}</a>`}${form('cancel', T.cancel, 'd')}</div>`;
    }
  } else if (open && late) body += `<div class="card">${T.late}</div>`;
  return page(body);
}
const localDate = (ms, tz) => new Date(ms + tz * 6e4).toISOString().slice(0, 10);

// ---------- calendars (iCal) ----------
// Export: any calendar app (Google, Outlook, Apple) subscribes to a private feed URL.
// Import: we read a private iCal URL (Google/Outlook/Apple secret address, Airbnb, VRBO, Booking.com) and block those times.
const icsEsc = s => String(s || '').replace(/\\/g, '\\\\').replace(/[,;]/g, m => '\\' + m).replace(/\r?\n/g, '\\n');
const icsTime = s => s.replace(/[-: ]/g, '').slice(0, 15) + 'Z';
async function icalFeed(env, p) {
  const m = p.match(/^\/ical\/(b\/)?([a-f0-9]{40,80})\.ics$/);
  if (!m) return new Response('Not found', { status: 404 });
  const db = env.DB;
  let where, bind, name;
  if (m[1]) {
    const sh = await db.prepare('SELECT shop, name FROM shops WHERE ical_token = ?').bind(m[2]).first();
    if (!sh) return new Response('Not found', { status: 404 });
    where = 'b.shop = ?'; bind = sh.shop; name = (sh.name || 'BookDock') + ' · BookDock';
  } else {
    const st = await db.prepare('SELECT id, name, shop FROM staff WHERE ical_token = ? AND active = 1').bind(m[2]).first();
    if (!st) return new Response('Not found', { status: 404 });
    where = 'b.staff_id = ?'; bind = st.id; name = st.name + ' · BookDock';
  }
  const r = await db.prepare(`SELECT b.id, b.start_utc, b.end_utc, b.status, b.customer_name, b.customer_phone, b.notes, b.units, s.name AS service_name, st.name AS staff_name
    FROM bookings b JOIN services s ON s.id = b.service_id JOIN staff st ON st.id = b.staff_id
    WHERE ${where} AND b.status IN ${ACTIVE} AND b.end_utc > datetime('now', '-30 days') AND b.start_utc < datetime('now', '+400 days') ORDER BY b.start_utc LIMIT 2000`).bind(bind).all();
  const now = icsTime(new Date().toISOString().slice(0, 19).replace('T', ' '));
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//BookDock//Bookings//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:' + icsEsc(name), 'X-PUBLISHED-TTL:PT15M', 'REFRESH-INTERVAL;VALUE=DURATION:PT15M'];
  for (const b of r.results) {
    lines.push('BEGIN:VEVENT', 'UID:' + b.id + '@getbookdock.com', 'DTSTAMP:' + now, 'DTSTART:' + icsTime(b.start_utc), 'DTEND:' + icsTime(b.end_utc),
      'SUMMARY:' + icsEsc(`${b.service_name} · ${b.customer_name || ''}`), 'DESCRIPTION:' + icsEsc([`With: ${b.staff_name}`, b.customer_phone ? `Phone: ${b.customer_phone}` : '', b.notes || ''].filter(Boolean).join('\n')),
      'STATUS:' + (b.status === 'solicitud' || b.status === 'pendiente_deposito' ? 'TENTATIVE' : 'CONFIRMED'), 'END:VEVENT');
  }
  lines.push('END:VCALENDAR');
  const body = lines.map(l => { let out = '', s = l; while (s.length > 74) { out += s.slice(0, 74) + '\r\n '; s = s.slice(74); } return out + s; }).join('\r\n') + '\r\n';
  return new Response(body, { headers: { 'Content-Type': 'text/calendar; charset=utf-8', 'Cache-Control': 'private, max-age=300' } });
}

function parseIcs(text, tzOffsetMin) {
  const raw = text.replace(/\r\n[ \t]/g, '').replace(/\n[ \t]/g, '').split(/\r?\n/);
  const out = []; let ev = null;
  const toMs = (prop, val) => {
    if (!val) return null;
    const isDate = /VALUE=DATE(?!-)/.test(prop) || /^\d{8}$/.test(val);
    const m = val.match(/^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})?)?(Z)?$/);
    if (!m) return null;
    const [, y, mo, d, h = '00', mi = '00', s = '00', z] = m;
    const base = Date.UTC(+y, +mo - 1, +d, +h, +mi, +s);
    if (z) return base;
    return base - tzOffsetMin * 6e4;   // floating, TZID or all-day: treat as the business's local time
  };
  for (const line of raw) {
    if (line === 'BEGIN:VEVENT') { ev = {}; continue; }
    if (line === 'END:VEVENT') { if (ev && ev.a != null) { if (ev.z == null) ev.z = ev.allDay ? ev.a + 864e5 : ev.a + 36e5; if (ev.status !== 'CANCELLED' && ev.transp !== 'TRANSPARENT') out.push(ev); } ev = null; continue; }
    if (!ev) continue;
    const i = line.indexOf(':'); if (i < 0) continue;
    const prop = line.slice(0, i), val = line.slice(i + 1).trim(), key = prop.split(';')[0].toUpperCase();
    if (key === 'DTSTART') { ev.a = toMs(prop, val); ev.allDay = /VALUE=DATE(?!-)/.test(prop) || /^\d{8}$/.test(val); }
    else if (key === 'DTEND') ev.z = toMs(prop, val);
    else if (key === 'UID') ev.uid = val;
    else if (key === 'STATUS') ev.status = val.toUpperCase();
    else if (key === 'TRANSP') ev.transp = val.toUpperCase();
    else if (key === 'SUMMARY') ev.summary = val.slice(0, 120);
  }
  return out;
}

async function syncCalendar(env, st) {
  const db = env.DB;
  try {
    const sh = await db.prepare('SELECT tz_offset_min FROM shops WHERE shop = ?').bind(st.shop).first();
    const res = await fetch(st.ical_import_url, { headers: { 'User-Agent': 'BookDock-Calendar/1.0', Accept: 'text/calendar, text/plain, */*' }, cf: { cacheTtl: 60 } });
    if (!res.ok) throw new Error('http_' + res.status);
    const text = (await res.text()).slice(0, 3e6);
    if (!text.includes('BEGIN:VCALENDAR')) throw new Error('not_ical');
    const now = Date.now(), horizon = now + 400 * 864e5;
    const events = parseIcs(text, sh ? sh.tz_offset_min : -240)
      .filter(e => e.z > now && e.a < horizon && !(e.uid || '').endsWith('@getbookdock.com'))   // skip our own exported bookings
      .slice(0, 1000);
    const stmts = [db.prepare("DELETE FROM blocks WHERE staff_id = ? AND source = 'ical'").bind(st.id)];
    for (const e of events) stmts.push(db.prepare("INSERT INTO blocks (id, shop, staff_id, start_utc, end_utc, reason, yearly, source, external_uid) VALUES (?, ?, ?, ?, ?, ?, 0, 'ical', ?)")
      .bind(uid(), st.shop, st.id, sqlTime(e.a), sqlTime(e.z), 'Calendar', (e.uid || '').slice(0, 200)));
    stmts.push(db.prepare("UPDATE staff SET ical_synced_at = datetime('now'), ical_status = ? WHERE id = ?").bind('ok:' + events.length, st.id));
    for (let i = 0; i < stmts.length; i += 90) await db.batch(stmts.slice(i, i + 90));
    return { ok: true, events: events.length };
  } catch (e) {
    await db.prepare("UPDATE staff SET ical_synced_at = datetime('now'), ical_status = ? WHERE id = ?").bind('error:' + String(e.message || e).slice(0, 60), st.id).run();
    return { ok: false, error: String(e.message || e) };
  }
}

async function syncAllCalendars(env) {
  const r = await env.DB.prepare("SELECT * FROM staff WHERE active = 1 AND ical_import_url IS NOT NULL AND ical_import_url <> '' ORDER BY COALESCE(ical_synced_at, '') LIMIT 40").all();
  for (const st of r.results) await syncCalendar(env, st);
}

// Páginas públicas (generado desde public/*.html)
const PAGES = {"support": "<!doctype html><html lang=\"en\"><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>Support · BookDock</title>\n<body style=\"font-family:system-ui,sans-serif;max-width:680px;margin:40px auto;padding:0 20px;color:#0A0A0A;line-height:1.5\">\n<h1>BookDock Support</h1>\n<p>Need help with your bookings? Email us at <a href=\"mailto:info@neroillusion.com\">info@neroillusion.com</a>. We reply Monday to Friday, 9:00 am to 5:00 pm (Atlantic Standard Time, Puerto Rico), within one business day.</p>\n<h2>Quick answers</h2>\n<ul><li><b>How do I add bookings to my store?</b> Online Store › Themes › Customize › Add block › BookDock · Bookings.</li>\n<li><b>Do you charge a fee per new customer?</b> No. Never.</li>\n<li><b>Can I cancel?</b> Yes, anytime, from Settings › Apps in your Shopify admin.</li></ul>\n<hr style=\"margin:40px 0;border:0;border-top:1px solid #ddd\">\n<h1 lang=\"es\">Soporte de BookDock</h1>\n<p lang=\"es\">¿Necesitas ayuda con tus reservas? Escríbenos a <a href=\"mailto:info@neroillusion.com\">info@neroillusion.com</a>. Respondemos de lunes a viernes, de 9:00 am a 5:00 pm (hora de Puerto Rico), en menos de un día laborable.</p>\n<h2 lang=\"es\">Preguntas rápidas</h2>\n<ul lang=\"es\"><li><b>¿Cómo pongo las reservas en mi tienda?</b> Tienda online › Temas › Personalizar › Añadir bloque › BookDock · Reservas.</li>\n<li><b>¿Cobran comisión por cliente nuevo?</b> No. Nunca.</li>\n<li><b>¿Puedo cancelar?</b> Sí, cuando quieras, desde Configuración › Apps en tu Shopify.</li></ul>\n</body></html>\n", "privacy": "<!doctype html><html lang=\"en\"><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>Privacy · BookDock</title>\n<body style=\"font-family:system-ui,sans-serif;max-width:680px;margin:40px auto;padding:0 20px;color:#0A0A0A;line-height:1.5\">\n<h1>BookDock Privacy Policy</h1>\n<p>Last updated: December 2, 2026. DRAFT: to be reviewed by a lawyer before the app is published.</p>\n<h2>What data we store</h2>\n<p>For each booking we store the name, email and phone number the customer enters, plus the service, staff member and time. For the business we store the store name, its email, its services, staff and hours.</p>\n<h2>How we use it</h2>\n<p>Only to show availability, save the booking and send confirmations and reminders by email. We do not sell or share data with third parties for advertising.</p>\n<h2>Where it is stored</h2>\n<p>On Cloudflare servers (D1 database). Emails are sent through an email provider.</p>\n<h2>Deletion</h2>\n<p>When Shopify asks us to delete a customer's or a store's data, we delete or anonymize it. Anyone can request deletion by emailing <a href=\"mailto:info@neroillusion.com\">info@neroillusion.com</a>.</p>\n<hr style=\"margin:40px 0;border:0;border-top:1px solid #ddd\">\n<div lang=\"es\">\n<h1>Política de privacidad de BookDock</h1>\n<p>Última actualización: 2 de diciembre de 2026. BORRADOR: revisar con un abogado antes de publicar la app.</p>\n<h2>Qué datos guardamos</h2>\n<p>Para cada reserva guardamos el nombre, email y teléfono que el cliente escribe, el servicio, el empleado y la hora. Del negocio guardamos el nombre de la tienda, su email, sus servicios, empleados y horarios.</p>\n<h2>Para qué los usamos</h2>\n<p>Solo para mostrar la disponibilidad, guardar la cita y enviar la confirmación y los recordatorios por email. No vendemos ni compartimos datos con terceros para publicidad.</p>\n<h2>Dónde se guardan</h2>\n<p>En servidores de Cloudflare (base de datos D1). Los emails se envían con un proveedor de correo.</p>\n<h2>Borrado</h2>\n<p>Cuando Shopify nos pide borrar los datos de un cliente o de una tienda, los borramos o anonimizamos. Cualquier persona puede pedir el borrado escribiendo a <a href=\"mailto:info@neroillusion.com\">info@neroillusion.com</a>.</p>\n</div>\n</body></html>\n"};
