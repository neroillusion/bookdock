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
// Plan limits (approved Dec 2, 2026): every plan gets appointments, rentals and stays; plans differ by size.
// total = all resources; things = vehicles, properties, spaces, equipment. Team: unlimited people, 15 things.
const PLAN_LIMITS = { gratis: { total: 1 }, basico: { total: 3 }, equipo: { things: 15 }, pro: {} };
const PLAN_PAID_FEATURES = p => p && p !== 'gratis';   // deposits, request mode, iCal sync
const enc = new TextEncoder();

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const p = url.pathname;
    try {
      if (req.method === 'OPTIONS') return cors(new Response(null, { status: 204 }));
      if (p === '/webhooks/compliance') return await compliance(req, env);
      if (p === '/webhooks/orders-paid') return await ordersPaid(req, env);
      if (p === '/webhooks/uninstalled') return await uninstalled(req, env);
      if (p.startsWith('/api/public/')) return cors(await publicApi(req, env, url));
      if (p === '/api/session' || p.startsWith('/api/admin/')) return cors(await adminApi(req, env, url));
      if (p === '/support' || p === '/privacy') return new Response(PAGES[p.slice(1)], { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
      if (p === '/') return Response.redirect(new URL('/support', url).toString(), 302);
      return new Response('Not found', { status: 404 });
    } catch (e) {
      return cors(json({ ok: false, error: 'server' }, 500));
    }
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
    await db.prepare('UPDATE shops SET business_type = COALESCE(?, business_type) WHERE shop = ?').bind(body.business_type || null, shop).run();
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
      slots.set(t, { start: sqlTime(a), staff: sid, label: label(t) });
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
    return json({ ok: true, services: svc.results.map(s => ({ id: s.id, name: s.name, category: s.category, duration: s.duration_min, price: (s.price_cents / 100).toFixed(2), deposit: s.deposit_pct, unit: s.pricing_unit || 'fixed', min: s.min_units || 1, max: s.max_units || null, mode: s.mode || 'instant', desc: s.description || '', staff: links.results.filter(l => l.service_id === s.id).map(l => ({ id: l.id, name: l.name, kind: l.kind || 'person' })) })) });
  }

  const svcId = q.get('service') || body.service;
  const service = await db.prepare('SELECT * FROM services WHERE id = ? AND shop = ? AND active = 1').bind(svcId, shop).first();
  if (!service) return json({ ok: false, error: 'service' }, 404);
  const linked = (await db.prepare('SELECT staff_id FROM service_staff WHERE service_id = ?').bind(service.id).all()).results.map(r => r.staff_id);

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

async function sendConfirmation(env, b) {
  if (!env.RESEND_API_KEY || !b.customer_email) return; // sin proveedor configurado, no se envía
  const when = new Date(fromSql(b.start_utc)).toLocaleString('es-PR', { timeZone: 'America/Puerto_Rico', dateStyle: 'full', timeStyle: 'short' });
  await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: env.EMAIL_FROM, to: [b.customer_email], subject: `Tu cita está confirmada: ${b.service_name}`,
      html: `<p>Hola ${b.customer_name},</p><p>Tu cita de <b>${b.service_name}</b> quedó confirmada para el <b>${when}</b>.</p><p>Abre el archivo adjunto para añadirla a tu calendario.</p>`,
      attachments: [{ filename: 'cita.ics', content: btoa(unescape(encodeURIComponent(ics(b)))) }]
    })
  });
}

// Páginas públicas (generado desde public/*.html)
const PAGES = {"support": "<!doctype html><html lang=\"en\"><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>Support · BookDock</title>\n<body style=\"font-family:system-ui,sans-serif;max-width:680px;margin:40px auto;padding:0 20px;color:#0A0A0A;line-height:1.5\">\n<h1>BookDock Support</h1>\n<p>Need help with your bookings? Email us at <a href=\"mailto:support@getbookdock.com\">support@getbookdock.com</a>. We reply Monday to Friday, 9:00 am to 5:00 pm (Atlantic Standard Time, Puerto Rico), within one business day.</p>\n<h2>Quick answers</h2>\n<ul><li><b>How do I add bookings to my store?</b> Online Store › Themes › Customize › Add block › BookDock · Bookings.</li>\n<li><b>Do you charge a fee per new customer?</b> No. Never.</li>\n<li><b>Can I cancel?</b> Yes, anytime, from Settings › Apps in your Shopify admin.</li></ul>\n<hr style=\"margin:40px 0;border:0;border-top:1px solid #ddd\">\n<h1 lang=\"es\">Soporte de BookDock</h1>\n<p lang=\"es\">¿Necesitas ayuda con tus reservas? Escríbenos a <a href=\"mailto:support@getbookdock.com\">support@getbookdock.com</a>. Respondemos de lunes a viernes, de 9:00 am a 5:00 pm (hora de Puerto Rico), en menos de un día laborable.</p>\n<h2 lang=\"es\">Preguntas rápidas</h2>\n<ul lang=\"es\"><li><b>¿Cómo pongo las reservas en mi tienda?</b> Tienda online › Temas › Personalizar › Añadir bloque › BookDock · Reservas.</li>\n<li><b>¿Cobran comisión por cliente nuevo?</b> No. Nunca.</li>\n<li><b>¿Puedo cancelar?</b> Sí, cuando quieras, desde Configuración › Apps en tu Shopify.</li></ul>\n</body></html>\n", "privacy": "<!doctype html><html lang=\"en\"><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>Privacy · BookDock</title>\n<body style=\"font-family:system-ui,sans-serif;max-width:680px;margin:40px auto;padding:0 20px;color:#0A0A0A;line-height:1.5\">\n<h1>BookDock Privacy Policy</h1>\n<p>Last updated: December 2, 2026. DRAFT: to be reviewed by a lawyer before the app is published.</p>\n<h2>What data we store</h2>\n<p>For each booking we store the name, email and phone number the customer enters, plus the service, staff member and time. For the business we store the store name, its email, its services, staff and hours.</p>\n<h2>How we use it</h2>\n<p>Only to show availability, save the booking and send confirmations and reminders by email. We do not sell or share data with third parties for advertising.</p>\n<h2>Where it is stored</h2>\n<p>On Cloudflare servers (D1 database). Emails are sent through an email provider.</p>\n<h2>Deletion</h2>\n<p>When Shopify asks us to delete a customer's or a store's data, we delete or anonymize it. Anyone can request deletion by emailing <a href=\"mailto:support@getbookdock.com\">support@getbookdock.com</a>.</p>\n<hr style=\"margin:40px 0;border:0;border-top:1px solid #ddd\">\n<div lang=\"es\">\n<h1>Política de privacidad de BookDock</h1>\n<p>Última actualización: 2 de diciembre de 2026. BORRADOR: revisar con un abogado antes de publicar la app.</p>\n<h2>Qué datos guardamos</h2>\n<p>Para cada reserva guardamos el nombre, email y teléfono que el cliente escribe, el servicio, el empleado y la hora. Del negocio guardamos el nombre de la tienda, su email, sus servicios, empleados y horarios.</p>\n<h2>Para qué los usamos</h2>\n<p>Solo para mostrar la disponibilidad, guardar la cita y enviar la confirmación y los recordatorios por email. No vendemos ni compartimos datos con terceros para publicidad.</p>\n<h2>Dónde se guardan</h2>\n<p>En servidores de Cloudflare (base de datos D1). Los emails se envían con un proveedor de correo.</p>\n<h2>Borrado</h2>\n<p>Cuando Shopify nos pide borrar los datos de un cliente o de una tienda, los borramos o anonimizamos. Cualquier persona puede pedir el borrado escribiendo a <a href=\"mailto:support@getbookdock.com\">support@getbookdock.com</a>.</p>\n</div>\n</body></html>\n"};
