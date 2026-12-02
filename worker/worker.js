// BookDock · Worker (Cloudflare) — API de reservas
// Rutas públicas (bloque del tema):  /api/public/services · /api/public/availability · /api/public/bookings
// Rutas del panel (token de sesión): /api/session · /api/admin/*
// Webhooks (HMAC):                   /webhooks/compliance · /webhooks/orders-paid · /webhooks/uninstalled
// Páginas:                           /support · /privacy (carpeta public/)

const ACTIVE = "('pendiente_deposito','confirmada','llego','en_servicio','completada')";
const PLAN_STAFF = { gratis: 1, basico: 1, equipo: 9999, pro: 9999 };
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
    // El panel lee currentAppInstallation.activeSubscriptions y lo informa aquí.
    const plan = ['gratis', 'basico', 'equipo', 'pro'].includes(body.plan) ? body.plan : 'gratis';
    await db.prepare('UPDATE shops SET plan = ?, name = COALESCE(?, name), email = COALESCE(?, email) WHERE shop = ?').bind(plan, body.name || null, body.email || null, shop).run();
    return json({ ok: true, plan });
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
    const sh = await db.prepare('SELECT plan FROM shops WHERE shop = ?').bind(shop).first();
    const n = await db.prepare('SELECT COUNT(*) AS n FROM staff WHERE shop = ? AND active = 1').bind(shop).first();
    if (!body.id && n.n >= (PLAN_STAFF[sh && sh.plan] || 1)) return json({ ok: false, error: 'plan_limit' }, 402);
    const id = body.id || uid();
    await db.prepare('INSERT INTO staff (id, shop, name, role, email) VALUES (?, ?, ?, ?, ?) ON CONFLICT(id) DO UPDATE SET name = excluded.name, role = excluded.role, email = excluded.email').bind(id, shop, body.name, body.role || null, body.email || null).run();
    for (const h of body.hours || []) {
      await db.prepare('INSERT OR REPLACE INTO hours (staff_id, dow, open_min, close_min, break_start, break_end) VALUES (?, ?, ?, ?, ?, ?)').bind(id, h.dow, h.open_min, h.close_min, h.break_start ?? null, h.break_end ?? null).run();
    }
    return json({ ok: true, id });
  }
  if (p === '/api/admin/services' && m === 'POST') {
    const id = body.id || uid();
    await db.prepare(`INSERT INTO services (id, shop, name, category, duration_min, proc_start_min, proc_len_min, buffer_min, price_cents, deposit_pct, deposit_variant_id, online)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(id) DO UPDATE SET name = excluded.name, category = excluded.category, duration_min = excluded.duration_min,
      proc_start_min = excluded.proc_start_min, proc_len_min = excluded.proc_len_min, buffer_min = excluded.buffer_min, price_cents = excluded.price_cents,
      deposit_pct = excluded.deposit_pct, deposit_variant_id = excluded.deposit_variant_id, online = excluded.online`)
      .bind(id, shop, body.name, body.category || null, body.duration_min, body.proc_start_min ?? null, body.proc_len_min ?? null, body.buffer_min || 0, body.price_cents, body.deposit_pct || 0, body.deposit_variant_id || null, body.online === false ? 0 : 1).run();
    if (Array.isArray(body.staff)) {
      await db.prepare('DELETE FROM service_staff WHERE service_id = ?').bind(id).run();
      for (const s of body.staff) await db.prepare('INSERT INTO service_staff (service_id, staff_id) SELECT ?, id FROM staff WHERE id = ? AND shop = ?').bind(id, s, shop).run();
    }
    return json({ ok: true, id });
  }
  if (p === '/api/admin/blocks' && m === 'POST') {
    const id = uid();
    await db.prepare('INSERT INTO blocks (id, shop, staff_id, start_utc, end_utc, reason, yearly) VALUES (?, ?, ?, ?, ?, ?, ?)').bind(id, shop, body.staff_id || null, body.start_utc, body.end_utc, body.reason || null, body.yearly ? 1 : 0).run();
    return json({ ok: true, id });
  }
  if (p === '/api/admin/bookings' && m === 'GET') {
    const from = url.searchParams.get('from'), to = url.searchParams.get('to');
    const r = await db.prepare('SELECT b.*, s.name AS service_name, st.name AS staff_name FROM bookings b JOIN services s ON s.id = b.service_id JOIN staff st ON st.id = b.staff_id WHERE b.shop = ? AND b.start_utc >= ? AND b.start_utc < ? ORDER BY b.start_utc').bind(shop, from, to).all();
    return json({ ok: true, bookings: r.results });
  }
  if (p === '/api/admin/bookings' && m === 'PATCH') {
    const ok = ['confirmada', 'llego', 'en_servicio', 'completada', 'no_show', 'cancelada'].includes(body.status);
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
      db.prepare('SELECT id, name, category, duration_min, price_cents, deposit_pct FROM services WHERE shop = ? AND active = 1 AND online = 1 ORDER BY category, name').bind(shop),
      db.prepare('SELECT ss.service_id, st.id, st.name FROM service_staff ss JOIN staff st ON st.id = ss.staff_id JOIN services s ON s.id = ss.service_id WHERE s.shop = ? AND st.active = 1').bind(shop)
    ]);
    return json({ ok: true, services: svc.results.map(s => ({ id: s.id, name: s.name, category: s.category, duration: s.duration_min, price: (s.price_cents / 100).toFixed(2), deposit: s.deposit_pct, staff: links.results.filter(l => l.service_id === s.id).map(l => ({ id: l.id, name: l.name })) })) });
  }

  const svcId = q.get('service') || body.service;
  const service = await db.prepare('SELECT * FROM services WHERE id = ? AND shop = ? AND active = 1').bind(svcId, shop).first();
  if (!service) return json({ ok: false, error: 'service' }, 404);
  const linked = (await db.prepare('SELECT staff_id FROM service_staff WHERE service_id = ?').bind(service.id).all()).results.map(r => r.staff_id);

  if (p === '/api/public/availability') {
    const date = q.get('date') || '';
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return json({ ok: false, error: 'date' }, 400);
    const want = q.get('staff');
    const ids = want && want !== 'any' ? linked.filter(i => i === want) : linked;
    return json({ ok: true, slots: await slotsFor(env, shop, service, ids, date) });
  }

  if (p === '/api/public/bookings' && req.method === 'POST') {
    if (!linked.includes(body.staff) || !/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(body.start || '')) return json({ ok: false, error: 'input' }, 400);
    if (!body.name || !/.+@.+\..+/.test(body.email || '')) return json({ ok: false, error: 'customer' }, 400);
    const a = fromSql(body.start), z = a + (service.duration_min + (service.buffer_min || 0)) * 6e4;
    // Revisa que la hora siga libre justo antes de guardar.
    const busy = await busyFor(db, body.staff, sqlTime(a - 864e5), sqlTime(z + 864e5));
    if (a < Date.now() || busy.some(([ba, bz]) => a < bz && z > ba)) return json({ ok: false, error: 'taken' }, 409);
    const id = uid();
    const dep = Math.round(service.price_cents * (service.deposit_pct || 0) / 100);
    const needDep = dep > 0 && service.deposit_variant_id;
    await db.prepare(`INSERT INTO bookings (id, shop, service_id, staff_id, start_utc, end_utc, status, customer_name, customer_email, customer_phone, price_cents, deposit_cents)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).bind(id, shop, service.id, body.staff, sqlTime(a), sqlTime(z), needDep ? 'pendiente_deposito' : 'confirmada',
      String(body.name).slice(0, 120), String(body.email).slice(0, 200), String(body.phone || '').slice(0, 40), service.price_cents, dep).run();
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
const PAGES = {"support": "<!doctype html><html lang=\"es\"><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>Soporte · BookDock</title>\n<body style=\"font-family:system-ui,sans-serif;max-width:680px;margin:40px auto;padding:0 20px;color:#0A0A0A\">\n<h1>Soporte de BookDock</h1>\n<p>¿Necesitas ayuda con tus reservas? Escríbenos a <a href=\"mailto:soporte@getbookdock.com\">soporte@getbookdock.com</a>. Respondemos de lunes a viernes, de 9:00 am a 5:00 pm (hora de Puerto Rico), en menos de un día laborable.</p>\n<h2>Preguntas rápidas</h2>\n<ul><li><b>¿Cómo pongo las reservas en mi tienda?</b> Tienda online › Temas › Personalizar › Añadir bloque › BookDock · Reservas.</li>\n<li><b>¿Cobran comisión por cliente nuevo?</b> No. Nunca.</li>\n<li><b>¿Puedo cancelar?</b> Sí, cuando quieras, desde Configuración › Apps en tu Shopify.</li></ul>\n</body></html>\n", "privacy": "<!doctype html><html lang=\"es\"><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>Privacidad · BookDock</title>\n<body style=\"font-family:system-ui,sans-serif;max-width:680px;margin:40px auto;padding:0 20px;color:#0A0A0A\">\n<h1>Política de privacidad de BookDock</h1>\n<p>Última actualización: 1 de diciembre de 2026. BORRADOR: revisar con un abogado antes de publicar la app.</p>\n<h2>Qué datos guardamos</h2>\n<p>Para cada reserva guardamos el nombre, email y teléfono que el cliente escribe, el servicio, el empleado y la hora. Del negocio guardamos el nombre de la tienda, su email, sus servicios, empleados y horarios.</p>\n<h2>Para qué los usamos</h2>\n<p>Solo para mostrar la disponibilidad, guardar la cita y enviar la confirmación y los recordatorios por email. No vendemos ni compartimos datos con terceros para publicidad.</p>\n<h2>Dónde se guardan</h2>\n<p>En servidores de Cloudflare (base de datos D1). Los emails se envían con un proveedor de correo.</p>\n<h2>Borrado</h2>\n<p>Cuando Shopify nos pide borrar los datos de un cliente o de una tienda, los borramos o anonimizamos. Cualquier persona puede pedir el borrado escribiendo a <a href=\"mailto:soporte@getbookdock.com\">soporte@getbookdock.com</a>.</p>\n</body></html>\n"};
