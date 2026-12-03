// BookDock · embedded admin panel (Polaris web components + App Bridge)
// All-in-one: appointments (barbers, salons, spa), rentals (cars, jetskis, equipment) and stays (short and long term).
// Languages: English first, Spanish second (follows the Shopify admin language).
const BACKEND = 'https://bookdock-api.divine-dust-049c.workers.dev';
const APP_HANDLE = 'bookdock';
const CLIENT_ID = '973beaeae0c0607d6b9c57832d0ade1f';
const STATUSES = ['solicitud', 'confirmada', 'llego', 'en_servicio', 'completada', 'no_show', 'cancelada'];
const TONE = { solicitud: 'warning', confirmada: 'info', llego: 'info', en_servicio: 'info', completada: 'success', no_show: 'critical', cancelada: 'neutral', pendiente_deposito: 'warning' };
const RANGE = ['day', 'night', 'month'];

const I18N = {
  en: {
    loc: 'en-US', dow: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    tabs: { home: 'Overview', bookings: 'Bookings', offers: 'Services & rates', resources: 'Team & resources', calendars: 'Calendars', off: 'Time off', settings: 'Settings' },
    newBooking: 'New booking', loading: 'Loading…', save: 'Save', cancel: 'Cancel', edit: 'Edit', del: 'Remove', add: 'Add', none: '—',
    planDev: 'Pro · development store', plan: n => n + ' plan', noPlan: 'No plan',
    pickTitle: 'Choose a plan to get started', pickText: 'Every plan includes appointments, rentals and stays. Free: 1 resource · Basic: 3 · Team: unlimited staff + 15 vehicles, properties or spaces · Pro: unlimited. No fee per new customer.', seePlans: 'See plans',
    welcome: 'What do you want to take bookings for?', welcomeText: 'Pick one to start with an example. You can add any other type later, all in the same app.',
    types: {
      salon: ['Barbershop, salon or spa', 'Appointments with your team: haircuts, nails, facials, massages.'],
      cars: ['Car or vehicle rental', 'Cars, jetskis, boats or golf carts rented by the hour or by the day.'],
      stay: ['Short-term stay', 'Houses, apartments or rooms booked by the night, like Airbnb.'],
      long: ['Long-term rental', 'Homes or spaces rented by the month. Guests send a request and you approve.'],
      venue: ['Venue, table or event space', 'Restaurants, studios and event spaces by time slot.'],
      blank: ['Start from scratch', 'Set up your own services and resources.']
    },
    kToday: 'Today', kRev: "Today's revenue", kReq: 'Requests to review', kWeek: 'Next 7 days',
    reqTitle: 'Requests waiting for you', approve: 'Approve', decline: 'Decline',
    todayTitle: "Today's schedule", noToday: 'Nothing booked today.', upTitle: 'Coming up', noUp: 'No upcoming bookings.',
    status: { solicitud: 'Request', confirmada: 'Confirmed', llego: 'Arrived', en_servicio: 'In progress', completada: 'Completed', no_show: 'No-show', cancelada: 'Cancelled', pendiente_deposito: 'Awaiting deposit' },
    cols: { when: 'When', customer: 'Customer', what: 'Service', who: 'With', total: 'Total', status: 'Status', name: 'Name', price: 'Price', type: 'Type', online: 'Online', kind: 'Kind', schedule: 'Schedule', reason: 'Reason', from: 'From', to: 'To' },
    from: 'From', to: 'To', apply: 'Apply',
    units: { fixed: 'Appointment (fixed length)', hour: 'Per hour', day: 'Per day', night: 'Per night', month: 'Per month' },
    per: { fixed: '', hour: '/hr', day: '/day', night: '/night', month: '/mo' },
    lenUnit: { day: 'days', night: 'nights', month: 'months', hour: 'hours' },
    kinds: { person: 'Person', vehicle: 'Vehicle', property: 'Property', space: 'Space or table', equipment: 'Equipment' },
    offer: { title: 'Service or rate', name: 'Name', namePh: 'e.g. Classic haircut, Jeep Wrangler daily, Beach house nightly', unit: 'How is it priced?', duration: 'Length (minutes)', price: 'Price ($)', minU: 'Minimum', maxU: 'Maximum', deposit: 'Deposit (%)', paidOnly: 'Deposits and requests are included from the Basic plan.', buffer: 'Cleanup between bookings (min)', mode: 'Booking mode', instant: 'Instant booking', request: 'Request (you approve)', checkin: 'Check-in / pick-up time', checkout: 'Check-out / return time', desc: 'Description', who: 'Who or what provides it', online: 'Show on my store', empty: 'Add your first service or rate.' },
    res: { title: 'Team member or resource', name: 'Name', role: 'Role', rolePh: 'e.g. Barber, Stylist', kind: 'Kind', seats: 'Seats', plate: 'Plate or ID', bedrooms: 'Bedrooms', guests: 'Max guests', address: 'Address', hours: 'Weekly hours', open: 'Open', close: 'Close', lunch: 'Break (optional)', lunchFrom: 'Break from', lunchTo: 'Break until', empty: 'Add a team member, vehicle, property or space.', limit: 'You reached your plan limit (Free 1, Basic 3, Team unlimited people + 15 vehicles, properties or spaces). Upgrade to add more.', closed: 'Closed', hoursNote: 'Hours apply to appointments and hourly rentals. Daily, nightly and monthly rentals use the calendar.' },
    off: { title: 'Time off and blocked dates', add: 'Block dates', who: 'Applies to', all: 'Whole business', from: 'From', to: 'To', reason: 'Reason', reasonPh: 'e.g. Vacation, Maintenance, Holiday', empty: 'No blocked dates.' },
    nb: { title: 'New booking', what: 'Service or rate', who: 'With', any: 'Any available', date: 'Date', time: 'Time', units: 'How many', cname: 'Customer name', phone: 'Phone', email: 'Email (optional)', notes: 'Notes', noSlots: 'No times available that day.', pick: 'Pick a service first.', saved: 'Booking created', taken: 'That time is no longer available.' },
    set: { block: 'Show bookings on your store', blockText: 'Add the BookDock block to any page of your theme. It uses your logo and colors.', openEditor: 'Add to my store', type: 'Business type', typeText: 'Used for templates and labels. You can mix appointments, rentals and stays.', help: 'Help', support: 'Support', privacy: 'Privacy', plan: 'Plan', managePlan: 'Manage plan', cal: 'Calendars', calText: 'Google, Outlook, Apple and iCal (Airbnb, VRBO, Booking.com). Included on every plan.', openCal: 'Open Calendars' },
    saved: 'Saved', removed: 'Removed', updated: 'Booking updated', failed: 'Something went wrong. Try again.', fail: 'Could not connect to BookDock. Reload the page.', confirmDel: 'Remove this? Past bookings stay in your history.'
  },
  es: {
    loc: 'es-PR', dow: ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'],
    tabs: { home: 'Resumen', bookings: 'Reservas', offers: 'Servicios y tarifas', resources: 'Equipo y recursos', calendars: 'Calendarios', off: 'Días libres', settings: 'Ajustes' },
    newBooking: 'Nueva reserva', loading: 'Cargando…', save: 'Guardar', cancel: 'Cancelar', edit: 'Editar', del: 'Quitar', add: 'Añadir', none: '—',
    planDev: 'Pro · tienda de desarrollo', plan: n => 'Plan ' + n, noPlan: 'Sin plan',
    pickTitle: 'Escoge un plan para empezar', pickText: 'Todos los planes incluyen citas, alquileres y estadías. Gratis: 1 recurso · Básico: 3 · Equipo: empleados ilimitados + 15 vehículos, propiedades o espacios · Pro: ilimitado. Sin comisión por cliente nuevo.', seePlans: 'Ver planes',
    welcome: '¿Para qué quieres recibir reservas?', welcomeText: 'Escoge uno para empezar con un ejemplo. Puedes añadir cualquier otro tipo después, todo en la misma app.',
    types: {
      salon: ['Barbería, salón o spa', 'Citas con tu equipo: cortes, uñas, faciales, masajes.'],
      cars: ['Alquiler de autos o vehículos', 'Autos, jetskis, botes o carritos de golf por hora o por día.'],
      stay: ['Alquiler a corto plazo', 'Casas, apartamentos o cuartos por noche, como Airbnb.'],
      long: ['Alquiler a largo plazo', 'Casas o espacios por mes. El cliente envía una solicitud y tú apruebas.'],
      venue: ['Local, mesa o espacio para eventos', 'Restaurantes, estudios y espacios para eventos por horario.'],
      blank: ['Empezar desde cero', 'Crea tus propios servicios y recursos.']
    },
    kToday: 'Hoy', kRev: 'Ingresos de hoy', kReq: 'Solicitudes por revisar', kWeek: 'Próximos 7 días',
    reqTitle: 'Solicitudes esperando por ti', approve: 'Aprobar', decline: 'Rechazar',
    todayTitle: 'Agenda de hoy', noToday: 'No hay nada reservado hoy.', upTitle: 'Próximas', noUp: 'No hay reservas próximas.',
    status: { solicitud: 'Solicitud', confirmada: 'Confirmada', llego: 'Llegó', en_servicio: 'En curso', completada: 'Completada', no_show: 'No llegó', cancelada: 'Cancelada', pendiente_deposito: 'Esperando depósito' },
    cols: { when: 'Cuándo', customer: 'Cliente', what: 'Servicio', who: 'Con', total: 'Total', status: 'Estado', name: 'Nombre', price: 'Precio', type: 'Tipo', online: 'En línea', kind: 'Tipo', schedule: 'Horario', reason: 'Motivo', from: 'Desde', to: 'Hasta' },
    from: 'Desde', to: 'Hasta', apply: 'Aplicar',
    units: { fixed: 'Cita (duración fija)', hour: 'Por hora', day: 'Por día', night: 'Por noche', month: 'Por mes' },
    per: { fixed: '', hour: '/h', day: '/día', night: '/noche', month: '/mes' },
    lenUnit: { day: 'días', night: 'noches', month: 'meses', hour: 'horas' },
    kinds: { person: 'Persona', vehicle: 'Vehículo', property: 'Propiedad', space: 'Espacio o mesa', equipment: 'Equipo' },
    offer: { title: 'Servicio o tarifa', name: 'Nombre', namePh: 'ej. Corte clásico, Jeep Wrangler por día, Casa de playa por noche', unit: '¿Cómo se cobra?', duration: 'Duración (minutos)', price: 'Precio ($)', minU: 'Mínimo', maxU: 'Máximo', deposit: 'Depósito (%)', paidOnly: 'Los depósitos y las solicitudes vienen desde el plan Básico.', buffer: 'Limpieza entre reservas (min)', mode: 'Tipo de reserva', instant: 'Reserva inmediata', request: 'Solicitud (tú apruebas)', checkin: 'Hora de llegada / recogido', checkout: 'Hora de salida / entrega', desc: 'Descripción', who: 'Quién o qué lo ofrece', online: 'Mostrar en mi tienda', empty: 'Añade tu primer servicio o tarifa.' },
    res: { title: 'Empleado o recurso', name: 'Nombre', role: 'Rol', rolePh: 'ej. Barbero, Estilista', kind: 'Tipo', seats: 'Asientos', plate: 'Tablilla o ID', bedrooms: 'Cuartos', guests: 'Máximo de huéspedes', address: 'Dirección', hours: 'Horario semanal', open: 'Abre', close: 'Cierra', lunch: 'Descanso (opcional)', lunchFrom: 'Descanso desde', lunchTo: 'Descanso hasta', empty: 'Añade un empleado, vehículo, propiedad o espacio.', limit: 'Llegaste al límite de tu plan (Gratis 1, Básico 3, Equipo personas ilimitadas + 15 vehículos, propiedades o espacios). Sube de plan para añadir más.', closed: 'Cerrado', hoursNote: 'El horario aplica a citas y alquileres por hora. Los alquileres por día, noche o mes usan el calendario.' },
    off: { title: 'Días libres y fechas bloqueadas', add: 'Bloquear fechas', who: 'Aplica a', all: 'Todo el negocio', from: 'Desde', to: 'Hasta', reason: 'Motivo', reasonPh: 'ej. Vacaciones, Mantenimiento, Feriado', empty: 'No hay fechas bloqueadas.' },
    nb: { title: 'Nueva reserva', what: 'Servicio o tarifa', who: 'Con', any: 'Cualquiera disponible', date: 'Fecha', time: 'Hora', units: 'Cuántos', cname: 'Nombre del cliente', phone: 'Teléfono', email: 'Email (opcional)', notes: 'Notas', noSlots: 'No hay horas libres ese día.', pick: 'Primero escoge un servicio.', saved: 'Reserva creada', taken: 'Esa hora ya no está disponible.' },
    set: { block: 'Mostrar las reservas en tu tienda', blockText: 'Añade el bloque de BookDock en cualquier página de tu tema. Usa tu logo y tus colores.', openEditor: 'Añadir a mi tienda', type: 'Tipo de negocio', typeText: 'Se usa para plantillas y textos. Puedes mezclar citas, alquileres y estadías.', help: 'Ayuda', support: 'Soporte', privacy: 'Privacidad', plan: 'Plan', managePlan: 'Administrar plan', cal: 'Calendarios', calText: 'Google, Outlook, Apple e iCal (Airbnb, VRBO, Booking.com). Incluido en todos los planes.', openCal: 'Abrir Calendarios' },
    saved: 'Guardado', removed: 'Eliminado', updated: 'Reserva actualizada', failed: 'Algo salió mal. Intenta otra vez.', fail: 'No se pudo conectar con BookDock. Recarga la página.', confirmDel: '¿Quitar esto? Las reservas pasadas se quedan en tu historial.'
  }
};
const LANG = (() => { try { const q = new URLSearchParams(location.search).get('lang'); if (q === 'es' || q === 'en') return q; return String((window.shopify && shopify.config && shopify.config.locale) || new URLSearchParams(location.search).get('locale') || navigator.language || 'en').toLowerCase().startsWith('es') ? 'es' : 'en'; } catch (e) { return 'en'; } })();
const T = I18N[LANG];

// Quick-start templates (one resource + one offering each)
const TEMPLATES = {
  salon: { type: 'appointments', res: { name: LANG === 'es' ? 'Tu primer barbero' : 'Your first barber', role: LANG === 'es' ? 'Barbero' : 'Barber', kind: 'person' }, offer: { name: LANG === 'es' ? 'Corte clásico' : 'Classic haircut', pricing_unit: 'fixed', duration_min: 30, price_cents: 2500, buffer_min: 5 } },
  cars: { type: 'rentals', res: { name: 'Jeep Wrangler', kind: 'vehicle', details: { seats: 5 } }, offer: { name: LANG === 'es' ? 'Jeep Wrangler por día' : 'Jeep Wrangler daily', pricing_unit: 'day', duration_min: 60, price_cents: 8900, min_units: 1, max_units: 30, start_min: 600, end_min: 600, deposit_pct: 20 } },
  stay: { type: 'stays', res: { name: LANG === 'es' ? 'Casa de playa' : 'Beach house', kind: 'property', details: { bedrooms: 3, guests: 6 } }, offer: { name: LANG === 'es' ? 'Casa de playa por noche' : 'Beach house nightly', pricing_unit: 'night', duration_min: 60, price_cents: 18000, min_units: 2, max_units: 28, start_min: 900, end_min: 660, buffer_min: 120 } },
  long: { type: 'stays', res: { name: LANG === 'es' ? 'Apartamento 2 cuartos' : '2-bedroom apartment', kind: 'property', details: { bedrooms: 2, guests: 4 } }, offer: { name: LANG === 'es' ? 'Apartamento por mes' : 'Apartment monthly', pricing_unit: 'month', duration_min: 60, price_cents: 120000, min_units: 6, max_units: 24, mode: 'request', start_min: 900, end_min: 660 } },
  venue: { type: 'mixed', res: { name: LANG === 'es' ? 'Salón de eventos' : 'Event hall', kind: 'space' }, offer: { name: LANG === 'es' ? 'Salón por hora' : 'Event hall hourly', pricing_unit: 'hour', duration_min: 240, price_cents: 7500, min_units: 4, mode: 'request' } }
};

const S = { shop: '', plan: null, data: null, view: 'home', edit: null, range: null };
const $ = s => document.querySelector(s);
const money = c => '$' + (c / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const sqlDate = x => x.toISOString().slice(0, 19).replace('T', ' ');
const fromSql = s => new Date(s.replace(' ', 'T') + 'Z');
const ymd = d => new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
const toast = (m, err) => shopify.toast.show(m, err ? { isError: true } : undefined);
const tLabel = m => new Date(2000, 0, 1, Math.floor(m / 60), m % 60).toLocaleTimeString(T.loc, { hour: 'numeric', minute: '2-digit' });
const timeOpts = (sel, from = 0, to = 1440) => { let o = ''; for (let m = from; m < to; m += 15) o += `<s-option value="${m}" ${m === sel ? 'selected' : ''}>${tLabel(m)}</s-option>`; return o; };
const val = id => { const el = document.getElementById(id); return el ? String(el.value ?? '').trim() : ''; };
const num = id => { const v = val(id); return v === '' ? null : +v; };
const checked = id => { const el = document.getElementById(id); return !!(el && el.checked); };

async function api(path, opts = {}) {
  const r = await fetch(BACKEND + path, { ...opts, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + await shopify.idToken(), ...(opts.headers || {}) } });
  return r.json().catch(() => ({ ok: false }));
}

// ---------- boot ----------
async function boot() {
  document.documentElement.lang = LANG;
  $('#pa').textContent = T.newBooking;
  // Session check, plan check and data load run in parallel so the panel opens fast.
  const [s, p, data] = await Promise.all([api('/api/session'), api('/api/admin/plan', { method: 'POST', body: '{}' }), api('/api/admin/data')]);
  if (!s.ok || !p.ok) throw new Error('boot');
  S.shop = s.shop;
  S.plan = p.plan; S.planLabel = p.dev ? T.planDev : (p.label ? T.plan(p.label) : T.noPlan);
  if (!S.plan) return noPlan();
  await load(data);
}

function noPlan() {
  $('#pa').hidden = true;
  const store = S.shop.replace('.myshopify.com', '');
  $('#view').innerHTML = `<s-section heading="${T.pickTitle}"><s-paragraph>${T.pickText}</s-paragraph>
    <s-button variant="primary" href="https://admin.shopify.com/store/${store}/charges/${APP_HANDLE}/pricing_plans" target="_top">${T.seePlans}</s-button></s-section>`;
}

async function load(pre) {
  S.data = pre && pre.ok ? pre : await api('/api/admin/data');
  if (!S.data.ok) throw new Error('data');
  if (!(S.data.shop || {}).onboarded && !S.data.services.length && !S.data.staff.length) return startWizard(false);
  $('#pa').hidden = false;
  renderTabs(); render();
}

// ---------- first run ----------
function welcome() {
  $('#tabs').innerHTML = '';
  $('#pa').hidden = true;
  $('#view').innerHTML = `<s-section heading="${T.welcome}"><s-paragraph color="subdued">${T.welcomeText}</s-paragraph>
    <s-grid gridTemplateColumns="repeat(auto-fill, minmax(260px, 1fr))" gap="base">
    ${Object.entries(T.types).map(([k, [h, d]]) => `<s-clickable data-act="template" data-k="${k}" border="base" borderRadius="base" padding="base">
      <s-stack gap="small-200"><s-heading>${h}</s-heading><s-text color="subdued">${d}</s-text></s-stack></s-clickable>`).join('')}
    </s-grid></s-section>`;
}

async function applyTemplate(k) {
  const tp = TEMPLATES[k];
  await api('/api/admin/settings', { method: 'POST', body: JSON.stringify({ business_type: tp ? tp.type : 'mixed' }) });
  if (tp) {
    const hours = [1, 2, 3, 4, 5, 6].map(dow => ({ dow, open_min: 540, close_min: 1140 }));
    const r = await api('/api/admin/staff', { method: 'POST', body: JSON.stringify({ ...tp.res, hours }) });
    if (r.ok) await api('/api/admin/services', { method: 'POST', body: JSON.stringify({ ...tp.offer, staff: [r.id] }) });
  }
  $('#pa').hidden = false;
  S.view = k === 'blank' ? 'resources' : 'offers';
  await load();
}

// ---------- tabs ----------
function renderTabs() {
  if (S.view === 'wizard') { $('#tabs').innerHTML = ''; return; }
  $('#tabs').innerHTML = `<s-box paddingBlockEnd="base"><s-stack direction="inline" gap="small-200">${Object.entries(T.tabs).map(([k, l]) =>
    `<s-button data-act="tab" data-k="${k}" variant="${S.view === k ? 'secondary' : 'tertiary'}" ${S.view === k ? 'aria-current="page"' : ''}>${l}</s-button>`).join('')}
    <s-badge tone="info">${esc(S.planLabel)}</s-badge></s-stack></s-box>`;
}

// ---------- helpers ----------
const svcById = id => S.data.services.find(s => s.id === id);
const resById = id => S.data.staff.find(s => s.id === id);
const priceLabel = s => money(s.price_cents) + (T.per[s.pricing_unit || 'fixed'] || '');
function whenLabel(b) {
  const a = fromSql(b.start_utc), z = fromSql(b.end_utc);
  const unit = b.pricing_unit || 'fixed';
  if (RANGE.includes(unit)) return a.toLocaleDateString(T.loc, { month: 'short', day: 'numeric' }) + ' → ' + z.toLocaleDateString(T.loc, { month: 'short', day: 'numeric' }) + ` · ${b.units || 1} ${T.lenUnit[unit]}`;
  return a.toLocaleString(T.loc, { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
}
function statusSelect(b) {
  return `<s-select label="${T.cols.status}" labelAccessibilityVisibility="exclusive" data-status="${b.id}">${[...new Set([b.status, ...STATUSES])].map(s => `<s-option value="${s}" ${s === b.status ? 'selected' : ''}>${T.status[s] || s}</s-option>`).join('')}</s-select>`;
}
function bookingTable(list, opts = {}) {
  if (!list.length) return `<s-paragraph color="subdued">${opts.empty || T.noUp}</s-paragraph>`;
  return `<s-table><s-table-header-row>
    <s-table-header listSlot="primary">${T.cols.customer}</s-table-header><s-table-header listSlot="secondary">${T.cols.when}</s-table-header>
    <s-table-header>${T.cols.what}</s-table-header><s-table-header>${T.cols.who}</s-table-header>
    <s-table-header format="currency">${T.cols.total}</s-table-header><s-table-header listSlot="inline">${T.cols.status}</s-table-header></s-table-header-row>
    <s-table-body>${list.map(b => `<s-table-row>
      <s-table-cell><s-stack gap="none"><s-text type="strong">${esc(b.customer_name)}</s-text><s-text color="subdued">${esc(b.customer_phone || b.customer_email || '')}</s-text></s-stack></s-table-cell>
      <s-table-cell>${whenLabel(b)}</s-table-cell><s-table-cell>${esc(b.service_name)}</s-table-cell><s-table-cell>${esc(b.staff_name)}</s-table-cell>
      <s-table-cell>${money(b.price_cents)}</s-table-cell>
      <s-table-cell>${opts.actions && b.status === 'solicitud'
        ? `<s-stack direction="inline" gap="small-200"><s-button variant="primary" data-act="set-status" data-id="${b.id}" data-s="confirmada">${T.approve}</s-button><s-button tone="critical" data-act="set-status" data-id="${b.id}" data-s="cancelada">${T.decline}</s-button></s-stack>`
        : statusSelect(b)}</s-table-cell></s-table-row>`).join('')}</s-table-body></s-table>`;
}
async function bookings(from, to) {
  const r = await api(`/api/admin/bookings?from=${encodeURIComponent(sqlDate(from))}&to=${encodeURIComponent(sqlDate(to))}`);
  const list = r.bookings || [];
  list.forEach(b => { const s = svcById(b.service_id); b.pricing_unit = s ? s.pricing_unit : 'fixed'; });
  return list;
}

// ---------- views ----------
async function render() {
  renderTabs();
  const v = $('#view'), d = S.data;
  S.edit = S.edit && S.edit.view === S.view ? S.edit : null;

  if (S.view === 'home') {
    v.innerHTML = `<s-section><s-text color="subdued">${T.loading}</s-text></s-section>`;
    const now = new Date(), from = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const to = new Date(from.getTime() + 864e5), week = new Date(from.getTime() + 8 * 864e5);
    const [today, next, past] = await Promise.all([bookings(from, to), bookings(to, week), bookings(new Date(from.getTime() - 60 * 864e5), new Date(from.getTime() + 365 * 864e5))]);
    const requests = past.filter(b => b.status === 'solicitud');
    const rev = today.filter(b => !['cancelada', 'no_show', 'solicitud'].includes(b.status)).reduce((t, b) => t + b.price_cents, 0);
    const kpi = (l, n) => `<s-box padding="base" background="subdued" borderRadius="base"><s-stack gap="small-100"><s-text color="subdued">${l}</s-text><span class="bd-kpi">${n}</span></s-stack></s-box>`;
    v.innerHTML = `<s-stack gap="base">
      <s-section><s-grid gridTemplateColumns="repeat(auto-fit, minmax(180px, 1fr))" gap="base">${kpi(T.kToday, today.length)}${kpi(T.kRev, money(rev))}${kpi(T.kReq, requests.length)}${kpi(T.kWeek, next.length)}</s-grid></s-section>
      ${requests.length ? `<s-section heading="${T.reqTitle}">${bookingTable(requests, { actions: true })}</s-section>` : ''}
      <s-section heading="${T.todayTitle}">${bookingTable(today, { empty: T.noToday })}</s-section>
      <s-section heading="${T.upTitle}">${bookingTable(next, { empty: T.noUp })}</s-section></s-stack>`;
  }

  if (S.view === 'bookings') {
    const r = S.range || (S.range = { from: ymd(new Date()), to: ymd(new Date(Date.now() + 30 * 864e5)) });
    v.innerHTML = `<s-section><s-text color="subdued">${T.loading}</s-text></s-section>`;
    const list = await bookings(new Date(r.from + 'T00:00:00'), new Date(new Date(r.to + 'T00:00:00').getTime() + 864e5));
    v.innerHTML = `<s-section><s-stack gap="base">
      <s-stack direction="inline" gap="base" alignItems="end"><s-date-field id="rf" label="${T.from}" value="${r.from}"></s-date-field><s-date-field id="rt" label="${T.to}" value="${r.to}"></s-date-field><s-button data-act="range">${T.apply}</s-button></s-stack>
      ${bookingTable(list, { actions: true, empty: T.noUp })}</s-stack></s-section>`;
  }

  if (S.view === 'offers') {
    const e = S.edit;
    v.innerHTML = `<s-stack gap="base">${e ? offerForm(e.item) : ''}
      <s-section heading="${T.tabs.offers}">
        <s-stack direction="inline"><s-button data-act="edit-offer">${T.add}</s-button></s-stack>
        ${d.services.length ? `<s-table><s-table-header-row><s-table-header listSlot="primary">${T.cols.name}</s-table-header><s-table-header>${T.cols.type}</s-table-header><s-table-header listSlot="labeled">${T.cols.who}</s-table-header><s-table-header format="currency" listSlot="secondary">${T.cols.price}</s-table-header><s-table-header listSlot="inline">${T.cols.online}</s-table-header><s-table-header></s-table-header></s-table-header-row>
        <s-table-body>${d.services.map(s => `<s-table-row>
          <s-table-cell><s-stack gap="none"><s-text type="strong">${esc(s.name)}</s-text>${s.mode === 'request' ? `<s-text color="subdued">${T.offer.request}</s-text>` : ''}</s-stack></s-table-cell>
          <s-table-cell>${T.units[s.pricing_unit || 'fixed']}${(s.pricing_unit || 'fixed') === 'fixed' ? ` · ${s.duration_min} min` : ''}</s-table-cell>
          <s-table-cell>${d.serviceStaff.filter(l => l.service_id === s.id).map(l => esc((resById(l.staff_id) || {}).name || '')).filter(Boolean).join(', ') || T.none}</s-table-cell>
          <s-table-cell>${priceLabel(s)}</s-table-cell>
          <s-table-cell>${s.online ? `<s-badge tone="success">✓</s-badge>` : `<s-badge>—</s-badge>`}</s-table-cell>
          <s-table-cell><s-stack direction="inline" gap="small-200"><s-button variant="tertiary" data-act="edit-offer" data-id="${s.id}">${T.edit}</s-button><s-button variant="tertiary" tone="critical" data-act="del-offer" data-id="${s.id}">${T.del}</s-button></s-stack></s-table-cell>
        </s-table-row>`).join('')}</s-table-body></s-table>` : `<s-paragraph color="subdued">${T.offer.empty}</s-paragraph>`}
      </s-section></s-stack>`;
    if (e) syncOfferForm();
  }

  if (S.view === 'resources') {
    const e = S.edit;
    v.innerHTML = `<s-stack gap="base">${e ? resourceForm(e.item) : ''}
      <s-section heading="${T.tabs.resources}">
        <s-stack direction="inline"><s-button data-act="edit-res">${T.add}</s-button></s-stack>
        ${d.staff.length ? `<s-table><s-table-header-row><s-table-header listSlot="primary">${T.cols.name}</s-table-header><s-table-header listSlot="inline">${T.cols.kind}</s-table-header><s-table-header listSlot="secondary">${T.cols.schedule}</s-table-header><s-table-header></s-table-header></s-table-header-row>
        <s-table-body>${d.staff.map(s => { const hs = d.hours.filter(h => h.staff_id === s.id).sort((a, b) => a.dow - b.dow); return `<s-table-row>
          <s-table-cell><s-stack gap="none"><s-text type="strong">${esc(s.name)}</s-text>${s.role ? `<s-text color="subdued">${esc(s.role)}</s-text>` : ''}</s-stack></s-table-cell>
          <s-table-cell><s-badge>${T.kinds[s.kind || 'person']}</s-badge></s-table-cell>
          <s-table-cell>${hs.length ? hs.map(h => T.dow[h.dow].slice(0, 3)).join(', ') + ` · ${tLabel(hs[0].open_min)}–${tLabel(hs[0].close_min)}` : T.none}</s-table-cell>
          <s-table-cell><s-stack direction="inline" gap="small-200"><s-button variant="tertiary" data-act="edit-res" data-id="${s.id}">${T.edit}</s-button><s-button variant="tertiary" tone="critical" data-act="del-res" data-id="${s.id}">${T.del}</s-button></s-stack></s-table-cell>
        </s-table-row>`; }).join('')}</s-table-body></s-table>` : `<s-paragraph color="subdued">${T.res.empty}</s-paragraph>`}
      </s-section></s-stack>`;
    if (e) syncResForm();
  }

  if (S.view === 'off') {
    const r = await api('/api/admin/blocks');
    const list = r.blocks || [];
    const today = ymd(new Date());
    v.innerHTML = `<s-stack gap="base"><s-section heading="${T.off.add}"><s-stack gap="base">
        <s-grid gridTemplateColumns="repeat(auto-fit, minmax(200px, 1fr))" gap="base">
          <s-select id="ob-who" label="${T.off.who}"><s-option value="">${T.off.all}</s-option>${d.staff.map(s => `<s-option value="${s.id}">${esc(s.name)}</s-option>`).join('')}</s-select>
          <s-date-field id="ob-from" label="${T.off.from}" value="${today}"></s-date-field>
          <s-date-field id="ob-to" label="${T.off.to}" value="${today}"></s-date-field>
          <s-text-field id="ob-reason" label="${T.off.reason}" placeholder="${T.off.reasonPh}"></s-text-field>
        </s-grid><s-stack direction="inline"><s-button variant="primary" data-act="add-block">${T.off.add}</s-button></s-stack></s-stack></s-section>
      <s-section heading="${T.off.title}">${list.length ? `<s-table><s-table-header-row><s-table-header listSlot="primary">${T.off.who}</s-table-header><s-table-header>${T.cols.from}</s-table-header><s-table-header>${T.cols.to}</s-table-header><s-table-header listSlot="secondary">${T.cols.reason}</s-table-header><s-table-header></s-table-header></s-table-header-row><s-table-body>
        ${list.map(b => `<s-table-row><s-table-cell>${esc(b.staff_name || T.off.all)}</s-table-cell><s-table-cell>${fromSql(b.start_utc).toLocaleDateString(T.loc)}</s-table-cell><s-table-cell>${new Date(fromSql(b.end_utc) - 1).toLocaleDateString(T.loc)}</s-table-cell><s-table-cell>${esc(b.reason || '')}</s-table-cell><s-table-cell><s-button variant="tertiary" tone="critical" data-act="del-block" data-id="${b.id}">${T.del}</s-button></s-table-cell></s-table-row>`).join('')}
        </s-table-body></s-table>` : `<s-paragraph color="subdued">${T.off.empty}</s-paragraph>`}</s-section></s-stack>`;
  }

  if (S.view === 'settings') {
    const store = S.shop.replace('.myshopify.com', '');
    const editor = `https://admin.shopify.com/store/${store}/themes/current/editor?template=index&addAppBlockId=${CLIENT_ID}/booking&target=newAppsSection`;
    v.innerHTML = `<s-stack gap="base">
      <s-section heading="${T.set.block}"><s-stack gap="base"><s-paragraph>${T.set.blockText}</s-paragraph><s-stack direction="inline"><s-button variant="primary" href="${editor}" target="_top">${T.set.openEditor}</s-button></s-stack></s-stack></s-section>
      <s-section heading="${T.set.type}"><s-stack gap="base"><s-paragraph color="subdued">${T.set.typeText}</s-paragraph>
        <s-select id="st-type" label="${T.set.type}">${['appointments', 'rentals', 'stays', 'mixed'].map(k => `<s-option value="${k}" ${(d.shop || {}).business_type === k ? 'selected' : ''}>${({ appointments: T.types.salon[0], rentals: T.types.cars[0], stays: T.types.stay[0], mixed: LANG === 'es' ? 'De todo un poco' : 'A mix of everything' })[k]}</s-option>`).join('')}</s-select>
        <s-stack direction="inline"><s-button data-act="save-type">${T.save}</s-button></s-stack></s-stack></s-section>
      <s-section heading="${T.set.cal}"><s-stack gap="base"><s-paragraph color="subdued">${T.set.calText}</s-paragraph><s-stack direction="inline"><s-button data-act="tab" data-k="calendars">${T.set.openCal}</s-button></s-stack></s-stack></s-section>
      <s-section heading="${WZ.rerun}"><s-stack gap="base"><s-paragraph color="subdued">${WZ.rerunText}</s-paragraph><s-stack direction="inline"><s-button data-act="wz-start">${WZ.rerun}</s-button></s-stack></s-stack></s-section>
      <s-section heading="${T.set.plan}"><s-stack direction="inline" gap="base" alignItems="center"><s-badge tone="info">${esc(S.planLabel)}</s-badge><s-button variant="tertiary" href="https://admin.shopify.com/store/${store}/charges/${APP_HANDLE}/pricing_plans" target="_top">${T.set.managePlan}</s-button></s-stack></s-section>
      <s-section heading="${T.set.help}"><s-stack direction="inline" gap="base"><s-link href="${BACKEND}/support" target="_blank">${T.set.support}</s-link><s-link href="${BACKEND}/privacy" target="_blank">${T.set.privacy}</s-link></s-stack></s-section></s-stack>`;
  }

  if (S.view === 'new') renderNewBooking();
  if (S.view === 'calendars') renderCalendars();
  if (S.view === 'wizard') renderWizard();
}

// ---------- offering form ----------
function offerForm(s = {}) {
  const u = s.pricing_unit || 'fixed', linked = S.data.serviceStaff.filter(l => l.service_id === s.id).map(l => l.staff_id);
  return `<s-section heading="${T.offer.title}"><s-stack gap="base">
    <s-grid gridTemplateColumns="repeat(auto-fit, minmax(220px, 1fr))" gap="base">
      <s-text-field id="of-name" label="${T.offer.name}" placeholder="${T.offer.namePh}" value="${esc(s.name || '')}"></s-text-field>
      <s-select id="of-unit" label="${T.offer.unit}">${Object.entries(T.units).map(([k, l]) => `<s-option value="${k}" ${k === u ? 'selected' : ''}>${l}</s-option>`).join('')}</s-select>
      <s-number-field id="of-price" label="${T.offer.price}" min="0" step="0.01" value="${s.price_cents != null ? (s.price_cents / 100).toFixed(2) : ''}"></s-number-field>
      <s-number-field id="of-duration" data-show="fixed" label="${T.offer.duration}" min="5" step="5" value="${s.duration_min || 30}"></s-number-field>
      <s-number-field id="of-min" data-show="hour day night month" label="${T.offer.minU}" min="1" value="${s.min_units || 1}"></s-number-field>
      <s-number-field id="of-max" data-show="hour day night month" label="${T.offer.maxU}" min="1" value="${s.max_units || ''}"></s-number-field>
      <s-select id="of-start" data-show="day night month" label="${T.offer.checkin}">${timeOpts(s.start_min ?? (u === 'night' ? 900 : 600))}</s-select>
      <s-select id="of-end" data-show="day night month" label="${T.offer.checkout}">${timeOpts(s.end_min ?? (u === 'night' ? 660 : 600))}</s-select>
      <s-number-field id="of-deposit" label="${T.offer.deposit}" min="0" max="100" step="5" value="${s.deposit_pct || 0}"></s-number-field>
      <s-number-field id="of-buffer" label="${T.offer.buffer}" min="0" step="5" value="${s.buffer_min || 0}"></s-number-field>
      <s-select id="of-mode" label="${T.offer.mode}"><s-option value="instant" ${s.mode !== 'request' ? 'selected' : ''}>${T.offer.instant}</s-option><s-option value="request" ${s.mode === 'request' ? 'selected' : ''}>${T.offer.request}</s-option></s-select>
    </s-grid>
    ${S.plan === 'gratis' ? `<s-banner tone="info">${T.offer.paidOnly}</s-banner>` : ''}
    <s-text-area id="of-desc" label="${T.offer.desc}" rows="2" value="${esc(s.description || '')}"></s-text-area>
    <s-stack gap="small-200"><s-text type="strong">${T.offer.who}</s-text><s-stack direction="inline" gap="base">
      ${S.data.staff.map(r => `<s-checkbox id="of-r-${r.id}" data-res="${r.id}" label="${esc(r.name)}" ${!s.id || linked.includes(r.id) ? 'checked' : ''}></s-checkbox>`).join('') || `<s-text color="subdued">${T.res.empty}</s-text>`}
    </s-stack></s-stack>
    <s-checkbox id="of-online" label="${T.offer.online}" ${s.online === 0 ? '' : 'checked'}></s-checkbox>
    <s-stack direction="inline" gap="small-200"><s-button variant="primary" data-act="save-offer" data-id="${s.id || ''}">${T.save}</s-button><s-button data-act="cancel-edit">${T.cancel}</s-button></s-stack>
  </s-stack></s-section>`;
}
function syncOfferForm() {
  const u = val('of-unit') || 'fixed';
  document.querySelectorAll('[data-show]').forEach(el => { el.hidden = !el.dataset.show.split(' ').includes(u); });
}
async function saveOffer(id) {
  const u = val('of-unit') || 'fixed';
  const body = { id: id || undefined, name: val('of-name'), pricing_unit: u, price_cents: Math.round((num('of-price') || 0) * 100), duration_min: u === 'fixed' ? num('of-duration') : 60,
    min_units: num('of-min') || 1, max_units: num('of-max'), start_min: RANGE.includes(u) ? num('of-start') : null, end_min: RANGE.includes(u) ? num('of-end') : null,
    deposit_pct: num('of-deposit') || 0, buffer_min: num('of-buffer') || 0, mode: val('of-mode'), description: val('of-desc'), online: checked('of-online'),
    staff: [...document.querySelectorAll('[data-res]')].filter(el => el.checked).map(el => el.dataset.res) };
  if (!body.name || num('of-price') == null) return toast(T.failed, true);
  const r = await api('/api/admin/services', { method: 'POST', body: JSON.stringify(body) });
  if (!r.ok) return toast(T.failed, true);
  toast(T.saved); S.edit = null; await load();
}

// ---------- resource form ----------
function resourceForm(s = {}) {
  const det = (() => { try { return JSON.parse(s.details || '{}') || {}; } catch (e) { return {}; } })();
  const hours = S.data.hours.filter(h => h.staff_id === s.id);
  const hFor = dow => hours.find(h => h.dow === dow) || (s.id ? null : (dow >= 1 && dow <= 6 ? { open_min: 540, close_min: 1140 } : null));
  const br = hours.find(h => h.break_start != null);
  return `<s-section heading="${T.res.title}"><s-stack gap="base">
    <s-grid gridTemplateColumns="repeat(auto-fit, minmax(220px, 1fr))" gap="base">
      <s-text-field id="rs-name" label="${T.res.name}" value="${esc(s.name || '')}"></s-text-field>
      <s-select id="rs-kind" label="${T.res.kind}">${Object.entries(T.kinds).map(([k, l]) => `<s-option value="${k}" ${k === (s.kind || 'person') ? 'selected' : ''}>${l}</s-option>`).join('')}</s-select>
      <s-text-field id="rs-role" data-kind="person" label="${T.res.role}" placeholder="${T.res.rolePh}" value="${esc(s.role || '')}"></s-text-field>
      <s-number-field id="rs-seats" data-kind="vehicle" label="${T.res.seats}" min="1" value="${det.seats || ''}"></s-number-field>
      <s-text-field id="rs-plate" data-kind="vehicle" label="${T.res.plate}" value="${esc(det.plate || '')}"></s-text-field>
      <s-number-field id="rs-bedrooms" data-kind="property" label="${T.res.bedrooms}" min="0" value="${det.bedrooms ?? ''}"></s-number-field>
      <s-number-field id="rs-guests" data-kind="property space" label="${T.res.guests}" min="1" value="${det.guests || ''}"></s-number-field>
      <s-text-field id="rs-address" data-kind="property space" label="${T.res.address}" value="${esc(det.address || '')}"></s-text-field>
    </s-grid>
    <s-stack gap="small-200"><s-text type="strong">${T.res.hours}</s-text><s-text color="subdued">${T.res.hoursNote}</s-text></s-stack>
    <div>${[1, 2, 3, 4, 5, 6, 0].map(dow => { const h = hFor(dow); return `<div class="bd-hours" style="margin-bottom:8px">
      <s-checkbox id="rs-on-${dow}" label="${T.dow[dow]}" ${h ? 'checked' : ''}></s-checkbox>
      <s-select id="rs-o-${dow}" label="${T.res.open}" labelAccessibilityVisibility="exclusive">${timeOpts(h ? h.open_min : 540)}</s-select>
      <s-select id="rs-c-${dow}" label="${T.res.close}" labelAccessibilityVisibility="exclusive">${timeOpts(h ? h.close_min : 1140, 15, 1441)}</s-select></div>`; }).join('')}</div>
    <s-grid gridTemplateColumns="repeat(auto-fit, minmax(200px, 1fr))" gap="base">
      <s-select id="rs-bs" label="${T.res.lunchFrom}"><s-option value="">${T.none}</s-option>${timeOpts(br ? br.break_start : -1)}</s-select>
      <s-select id="rs-be" label="${T.res.lunchTo}"><s-option value="">${T.none}</s-option>${timeOpts(br ? br.break_end : -1)}</s-select>
    </s-grid>
    <s-stack direction="inline" gap="small-200"><s-button variant="primary" data-act="save-res" data-id="${s.id || ''}">${T.save}</s-button><s-button data-act="cancel-edit">${T.cancel}</s-button></s-stack>
  </s-stack></s-section>`;
}
function syncResForm() {
  const k = val('rs-kind') || 'person';
  document.querySelectorAll('[data-kind]').forEach(el => { el.hidden = !el.dataset.kind.split(' ').includes(k); });
}
async function saveRes(id) {
  const kind = val('rs-kind') || 'person';
  const details = {};
  if (kind === 'vehicle') Object.assign(details, { seats: num('rs-seats'), plate: val('rs-plate') });
  if (kind === 'property') Object.assign(details, { bedrooms: num('rs-bedrooms'), guests: num('rs-guests'), address: val('rs-address') });
  if (kind === 'space') Object.assign(details, { guests: num('rs-guests'), address: val('rs-address') });
  const bs = num('rs-bs'), be = num('rs-be');
  const hours = [0, 1, 2, 3, 4, 5, 6].filter(d => checked('rs-on-' + d)).map(dow => ({ dow, open_min: num('rs-o-' + dow), close_min: num('rs-c-' + dow), break_start: bs != null && be != null && be > bs ? bs : null, break_end: bs != null && be != null && be > bs ? be : null }));
  const body = { id: id || undefined, name: val('rs-name'), kind, role: kind === 'person' ? val('rs-role') : null, details, hours };
  if (!body.name) return toast(T.failed, true);
  const r = await api('/api/admin/staff', { method: 'POST', body: JSON.stringify(body) });
  if (!r.ok) return toast(r.error === 'plan_limit' ? T.res.limit : T.failed, true);
  toast(T.saved); S.edit = null; await load();
}

// ---------- new booking ----------
function renderNewBooking() {
  const d = S.data, nb = S.nb || (S.nb = { svc: d.services[0] && d.services[0].id, date: ymd(new Date()) });
  const s = svcById(nb.svc), range = s && RANGE.includes(s.pricing_unit);
  const res = s ? d.serviceStaff.filter(l => l.service_id === s.id).map(l => resById(l.staff_id)).filter(Boolean) : [];
  $('#view').innerHTML = `<s-section heading="${T.nb.title}"><s-stack gap="base">
    <s-grid gridTemplateColumns="repeat(auto-fit, minmax(220px, 1fr))" gap="base">
      <s-select id="nb-svc" label="${T.nb.what}">${d.services.map(x => `<s-option value="${x.id}" ${x.id === nb.svc ? 'selected' : ''}>${esc(x.name)} · ${priceLabel(x)}</s-option>`).join('')}</s-select>
      <s-select id="nb-res" label="${T.nb.who}">${res.map(r => `<s-option value="${r.id}" ${r.id === nb.res ? 'selected' : ''}>${esc(r.name)}</s-option>`).join('')}</s-select>
      <s-date-field id="nb-date" label="${T.nb.date}" value="${nb.date}"></s-date-field>
      ${range ? `<s-number-field id="nb-units" label="${T.nb.units} (${T.lenUnit[s.pricing_unit]})" min="${s.min_units || 1}" value="${nb.units || s.min_units || 1}"></s-number-field>` : `<s-select id="nb-time" label="${T.nb.time}"><s-option value="">${T.loading}</s-option></s-select>`}
      <s-text-field id="nb-name" label="${T.nb.cname}"></s-text-field>
      <s-text-field id="nb-phone" label="${T.nb.phone}"></s-text-field>
      <s-email-field id="nb-email" label="${T.nb.email}"></s-email-field>
    </s-grid>
    <s-text-area id="nb-notes" label="${T.nb.notes}" rows="2"></s-text-area>
    <s-stack direction="inline" gap="small-200"><s-button variant="primary" data-act="save-booking">${T.save}</s-button><s-button data-act="tab" data-k="home">${T.cancel}</s-button></s-stack>
  </s-stack></s-section>`;
  if (!s) { $('#view').innerHTML = `<s-section><s-paragraph>${T.nb.pick}</s-paragraph></s-section>`; return; }
  if (!range) loadSlots();
}
async function loadSlots() {
  const sel = document.getElementById('nb-time'); if (!sel) return;
  const r = await api(`/api/admin/availability?service=${encodeURIComponent(val('nb-svc'))}&staff=${encodeURIComponent(val('nb-res') || 'any')}&date=${encodeURIComponent(val('nb-date'))}`);
  const slots = r.slots || [];
  sel.innerHTML = slots.length ? slots.map(x => `<s-option value="${x.start}">${x.label}</s-option>`).join('') : `<s-option value="">${T.nb.noSlots}</s-option>`;
}
async function saveBooking() {
  const s = svcById(val('nb-svc')); if (!s) return;
  const body = { service: s.id, staff: val('nb-res'), name: val('nb-name'), phone: val('nb-phone'), email: val('nb-email'), notes: val('nb-notes') };
  if (RANGE.includes(s.pricing_unit)) Object.assign(body, { start_date: val('nb-date'), units: num('nb-units') });
  else body.start = val('nb-time');
  if (!body.name || (!body.start && !body.start_date)) return toast(T.failed, true);
  const r = await api('/api/admin/bookings', { method: 'POST', body: JSON.stringify(body) });
  if (!r.ok) return toast(r.error === 'taken' ? T.nb.taken : T.failed, true);
  toast(T.nb.saved); S.nb = null; S.view = 'home'; render();
}

// ---------- events ----------
document.addEventListener('click', async e => {
  const el = e.target.closest('[data-act]'); if (!el) return;
  const act = el.dataset.act, id = el.dataset.id;
  if (act === 'wz-start') return startWizard(true);
  if (await wizardClick(el)) return;
  if (await calClick(el)) return;
  if (act === 'tab') { S.view = el.dataset.k; S.edit = null; return render(); }
  if (act === 'template') { el.setAttribute('disabled', ''); return applyTemplate(el.dataset.k); }
  if (act === 'new-booking') { S.view = 'new'; S.nb = null; return render(); }
  if (act === 'edit-offer') { S.edit = { view: 'offers', item: id ? svcById(id) : {} }; return render(); }
  if (act === 'edit-res') { S.edit = { view: 'resources', item: id ? resById(id) : {} }; return render(); }
  if (act === 'cancel-edit') { S.edit = null; return render(); }
  if (act === 'save-offer') return saveOffer(id);
  if (act === 'save-res') return saveRes(id);
  if (act === 'save-booking') return saveBooking();
  if (act === 'del-offer' || act === 'del-res' || act === 'del-block') {
    if (!confirm(T.confirmDel)) return;
    const path = act === 'del-offer' ? 'services' : act === 'del-res' ? 'staff' : 'blocks';
    const r = await api(`/api/admin/${path}?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
    toast(r.ok ? T.removed : T.failed, !r.ok); return act === 'del-block' ? render() : load();
  }
  if (act === 'set-status') {
    const r = await api('/api/admin/bookings', { method: 'PATCH', body: JSON.stringify({ id, status: el.dataset.s }) });
    toast(r.ok ? T.updated : T.failed, !r.ok); return render();
  }
  if (act === 'range') { S.range = { from: val('rf'), to: val('rt') }; return render(); }
  if (act === 'add-block') {
    const f = val('ob-from'), t = val('ob-to') || f;
    if (!f) return toast(T.failed, true);
    const a = new Date(f + 'T00:00:00'), z = new Date(new Date(t + 'T00:00:00').getTime() + 864e5);
    const r = await api('/api/admin/blocks', { method: 'POST', body: JSON.stringify({ staff_id: val('ob-who') || null, start_utc: sqlDate(a), end_utc: sqlDate(z), reason: val('ob-reason') }) });
    toast(r.ok ? T.saved : T.failed, !r.ok); return render();
  }
  if (act === 'save-type') { const r = await api('/api/admin/settings', { method: 'POST', body: JSON.stringify({ business_type: val('st-type') }) }); toast(r.ok ? T.saved : T.failed, !r.ok); return load(); }
});
document.addEventListener('change', async e => {
  const el = e.target;
  if (el.id === 'of-unit') return syncOfferForm();
  if (el.id === 'rs-kind') return syncResForm();
  if (el.id === 'nb-svc') { S.nb = { svc: el.value, date: val('nb-date') }; return renderNewBooking(); }
  if (el.id === 'nb-res' || el.id === 'nb-date') { S.nb.res = val('nb-res'); S.nb.date = val('nb-date'); return loadSlots(); }
  const sid = el.dataset && el.dataset.status;
  if (sid) { const r = await api('/api/admin/bookings', { method: 'PATCH', body: JSON.stringify({ id: sid, status: el.value }) }); toast(r.ok ? T.updated : T.failed, !r.ok); }
});
boot().catch(() => { $('#view').innerHTML = `<s-section><s-banner tone="critical">${T.fail}</s-banner></s-section>`; });
