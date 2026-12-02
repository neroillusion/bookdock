// BookDock · panel embebido (GitHub Pages + App Bridge Direct API)
const BACKEND = 'https://bookdock-api.divine-dust-049c.workers.dev';
const APP_HANDLE = 'bookdock';                                 // handle confirmado: admin.shopify.com/store/<tienda>/apps/bookdock
const PLAN_BY_NAME = { 'Básico': 'basico', 'Basico': 'basico', 'Equipo': 'equipo', 'Pro': 'pro', 'Gratis': 'gratis' };
const DOW = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
const S = { shop: '', plan: null, data: null, view: 'hoy' };
const $ = s => document.querySelector(s);
const money = c => '$' + (c / 100).toFixed(2);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

async function api(path, opts = {}) {
  const r = await fetch(BACKEND + path, { ...opts, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + await shopify.idToken(), ...(opts.headers || {}) } });
  return r.json();
}
async function gql(query, variables) {
  const r = await fetch('shopify:admin/api/graphql.json', { method: 'POST', body: JSON.stringify({ query, variables }) });
  return r.json();
}

async function boot() {
  const s = await api('/api/session');                       // prueba «Using session tokens»
  S.shop = s.shop;
  const r = await gql(`{ shop { name email plan { partnerDevelopment } } currentAppInstallation { activeSubscriptions { name status } } }`);
  const sub = (r.data?.currentAppInstallation?.activeSubscriptions || []).find(x => x.status === 'ACTIVE');
  const devStore = !!r.data?.shop?.plan?.partnerDevelopment;   // tiendas de desarrollo: gratis para partners (plan Pro)
  S.plan = sub ? (PLAN_BY_NAME[sub.name] || 'gratis') : (devStore ? 'pro' : null);
  if (!S.plan) return noPlan();
  await api('/api/admin/plan', { method: 'POST', body: JSON.stringify({ plan: S.plan, name: r.data.shop.name, email: r.data.shop.email }) });
  $('#plan').textContent = sub ? 'Plan ' + sub.name : 'Plan Pro · tienda de desarrollo';
  await load();
}

function noPlan() {
  $('#plan').textContent = 'Sin plan';
  const store = S.shop.replace('.myshopify.com', '');
  $('#view').innerHTML = `<div class="card"><h2>Escoge un plan para empezar</h2><p class="muted">BookDock tiene un plan gratis para 1 empleado. Sin comisión por cliente nuevo.</p>
    <a class="btn" target="_top" href="https://admin.shopify.com/store/${store}/charges/${APP_HANDLE}/pricing_plans">Ver planes</a></div>`;
  $('#nav').style.display = 'none';
}

async function load() { S.data = await api('/api/admin/data'); render(); }

async function render() {
  document.querySelectorAll('#nav button').forEach(b => b.setAttribute('aria-current', b.dataset.view === S.view ? 'page' : 'false'));
  const v = $('#view'), d = S.data;
  if (S.view === 'hoy') {
    const now = new Date(), from = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const to = new Date(from.getTime() + 864e5);
    const f = x => x.toISOString().slice(0, 19).replace('T', ' ');
    const b = await api(`/api/admin/bookings?from=${encodeURIComponent(f(from))}&to=${encodeURIComponent(f(to))}`);
    const list = b.bookings || [];
    const rev = list.filter(x => x.status !== 'cancelada' && x.status !== 'no_show').reduce((t, x) => t + x.price_cents, 0);
    v.innerHTML = `<section class="card hero"><div class="kpis"><div><span>CITAS HOY</span><b>${list.length}</b></div><div><span>INGRESOS DEL DÍA</span><b>${money(rev)}</b></div><div><span>SERVICIOS</span><b>${d.services.length}</b></div><div><span>EQUIPO</span><b>${d.staff.length}</b></div></div></section>
      <section class="card"><h2>Citas de hoy</h2>${list.length ? list.map(x => `<div class="row"><div><b>${esc(x.customer_name)}</b><div class="muted">${esc(x.service_name)} · ${esc(x.staff_name)} · ${new Date(x.start_utc.replace(' ', 'T') + 'Z').toLocaleTimeString('es-PR', { hour: 'numeric', minute: '2-digit' })}</div></div>
        <select data-status="${x.id}">${['confirmada', 'llego', 'en_servicio', 'completada', 'no_show', 'cancelada'].map(s => `<option ${s === x.status ? 'selected' : ''}>${s}</option>`).join('')}</select></div>`).join('') : '<p class="muted">No hay citas hoy. Añade servicios y empleados, y pon el bloque de BookDock en tu tienda.</p>'}</section>`;
  }
  if (S.view === 'servicios') {
    v.innerHTML = `<section class="card"><h2>Servicios</h2>${d.services.map(s => `<div class="row"><div><b>${esc(s.name)}</b><div class="muted">${s.duration_min} min${s.proc_len_min ? ' · ' + s.proc_len_min + ' min de proceso' : ''} · depósito ${s.deposit_pct}%</div></div><b>${money(s.price_cents)}</b></div>`).join('') || '<p class="muted">Todavía no hay servicios.</p>'}</section>
      <section class="card"><h2>Nuevo servicio</h2><form id="fs" class="grid">
        <input name="name" placeholder="Nombre (ej. Corte y blower)" required>
        <input name="duration" type="number" min="15" step="15" placeholder="Duración en minutos" required>
        <input name="price" type="number" min="0" step="0.01" placeholder="Precio ($)" required>
        <input name="deposit" type="number" min="0" max="100" step="5" placeholder="Depósito (%)">
        <input name="buffer" type="number" min="0" step="5" placeholder="Limpieza entre citas (min)">
        <select name="staff" multiple>${d.staff.map(s => `<option value="${s.id}" selected>${esc(s.name)}</option>`).join('')}</select>
        <button class="btn">Guardar servicio</button></form></section>`;
    $('#fs').onsubmit = async e => {
      e.preventDefault(); const f = new FormData(e.target);
      await api('/api/admin/services', { method: 'POST', body: JSON.stringify({ name: f.get('name'), duration_min: +f.get('duration'), price_cents: Math.round(+f.get('price') * 100), deposit_pct: +f.get('deposit') || 0, buffer_min: +f.get('buffer') || 0, staff: f.getAll('staff') }) });
      shopify.toast.show('Servicio guardado'); load();
    };
  }
  if (S.view === 'equipo') {
    v.innerHTML = `<section class="card"><h2>Equipo</h2>${d.staff.map(s => `<div class="row"><div><b>${esc(s.name)}</b><div class="muted">${esc(s.role || '')} · ${d.hours.filter(h => h.staff_id === s.id).map(h => DOW[h.dow]).join(', ') || 'sin horario'}</div></div></div>`).join('') || '<p class="muted">Añade a tu primer empleado.</p>'}</section>
      <section class="card"><h2>Nuevo empleado</h2><form id="ft" class="grid">
        <input name="name" placeholder="Nombre" required><input name="role" placeholder="Rol (ej. Estilista)">
        <input name="open" type="time" value="09:00"><input name="close" type="time" value="19:00">
        <input name="bs" type="time" value="13:00" title="Almuerzo desde"><input name="be" type="time" value="14:00" title="Almuerzo hasta">
        <button class="btn">Guardar (lunes a sábado)</button></form></section>`;
    $('#ft').onsubmit = async e => {
      e.preventDefault(); const f = new FormData(e.target), m = t => { const [h, mi] = String(t).split(':').map(Number); return h * 60 + mi; };
      const hours = [1, 2, 3, 4, 5, 6].map(dow => ({ dow, open_min: m(f.get('open')), close_min: m(f.get('close')), break_start: m(f.get('bs')), break_end: m(f.get('be')) }));
      const r = await api('/api/admin/staff', { method: 'POST', body: JSON.stringify({ name: f.get('name'), role: f.get('role'), hours }) });
      shopify.toast.show(r.ok ? 'Empleado guardado' : 'Tu plan permite 1 empleado. Sube al plan Equipo.', { isError: !r.ok }); load();
    };
  }
  if (S.view === 'ajustes') {
    v.innerHTML = `<section class="card"><h2>Poner las reservas en tu tienda</h2><p class="muted">Ve a Tienda online › Temas › Personalizar, añade el bloque <b>BookDock · Reservas</b> en la página que quieras y guarda.</p></section>
      <section class="card"><h2>Calendarios</h2><p class="muted">Google, Outlook, Apple e iCal llegan en la próxima versión.</p></section>
      <section class="card"><h2>Ayuda</h2><p class="muted"><a href="${BACKEND}/support" target="_blank">Soporte</a> · <a href="${BACKEND}/privacy" target="_blank">Privacidad</a></p></section>`;
  }
}

document.addEventListener('change', async e => {
  const id = e.target.dataset && e.target.dataset.status;
  if (id) { await api('/api/admin/bookings', { method: 'PATCH', body: JSON.stringify({ id, status: e.target.value }) }); shopify.toast.show('Cita actualizada'); }
});
document.getElementById('nav').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { S.view = b.dataset.view; render(); } });
boot().catch(() => { $('#view').innerHTML = '<div class="card">No se pudo conectar con BookDock. Recarga la página.</div>'; });
