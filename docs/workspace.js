// BookDock · workspaces: one dashboard per business type (appointments, vehicles, equipment, short stays, long term, venues).
// The switcher at the top changes the menu, the numbers, the words and the screens. English first, Spanish second.
// Loaded after app.js and wizard.js; it replaces renderTabs/render/renderNewBooking and reuses their helpers.

const WSL = {
  en: {
    all: 'All businesses', appt: 'Appointments', switchLabel: 'Business', change: 'Change type of business', chooseTitle: 'What kind of business is this?', chooseText: 'BookDock works for one type of business at a time, so your dashboard and booking page only show what you need. Choose yours.', changeWarn: 'Your dashboard and booking page will switch to the new type. What you created for the other type is kept but hidden.', cancel: 'Cancel',
    menu: {
      common: { home: 'Overview', bookings: 'Bookings', offers: 'Services & rates', resources: 'Team & resources', calendars: 'Calendars', off: 'Time off', settings: 'Settings' },
      appt: { today: 'Today', list: 'Appointments', offers: 'Services', resources: 'Team', clients: 'Clients', off: 'Time off' },
      vehicles: { today: 'Today', timeline: 'Availability', list: 'Rentals', resources: 'Fleet', offers: 'Rates', clients: 'Customers', off: 'Maintenance' },
      equipment: { today: 'Today', timeline: 'Availability', list: 'Rentals', resources: 'Inventory', offers: 'Rates', clients: 'Customers', off: 'Out of service' },
      stays: { today: 'Today', occupancy: 'Occupancy', list: 'Reservations', resources: 'Properties', offers: 'Rates & rules', clients: 'Guests', off: 'Blocked dates' },
      longterm: { requests: 'Requests', leases: 'Leases', resources: 'Properties', offers: 'Rates', clients: 'Tenants' },
      venues: { today: 'Today', week: 'This week', list: 'Reservations', resources: 'Spaces & tables', offers: 'Rates', clients: 'Customers', off: 'Closed dates' }
    },
    pa: { all: 'New booking', appt: 'New appointment', vehicles: 'New rental', equipment: 'New rental', stays: 'New reservation', longterm: 'New lease', venues: 'New reservation' },
    cols: {
      appt: { when: 'Time', who: 'Customer', what: 'Service', res: 'With' },
      vehicles: { when: 'Dates', who: 'Customer', what: 'Rate', res: 'Vehicle' },
      equipment: { when: 'Dates', who: 'Customer', what: 'Rate', res: 'Item' },
      stays: { when: 'Stay', who: 'Guest', what: 'Rate', res: 'Property' },
      longterm: { when: 'Lease', who: 'Tenant', what: 'Rate', res: 'Property' },
      venues: { when: 'When', who: 'Customer', what: 'Rate', res: 'Space' }
    },
    total: 'Total', status: 'Status', prev: 'Previous', next: 'Next', today: 'Today', from: 'From', to: 'To', apply: 'Apply', edit: 'Edit', del: 'Remove', add: 'Add',
    k: {
      apptToday: 'Appointments today', revToday: "Today's revenue", nextAppt: 'Next appointment', noShows: 'No-shows (30 days)', none: 'None',
      pickups: 'Pick-ups today', returns: 'Returns today', outNow: 'Out now', availNow: 'Available now',
      checkins: 'Check-ins today', checkouts: 'Check-outs today', occ: 'Occupancy (next 30 days)', revMonth: 'Revenue this month',
      pending: 'Requests to review', leasesActive: 'Active leases', occupied: 'Occupied properties', rentRoll: 'Monthly rent',
      eventsToday: 'Events today', week: 'Next 7 days'
    },
    t: {
      requests: 'Requests waiting for you', schedule: 'Schedule', noAppts: 'No appointments this day.', dayOff: 'Not working',
      pickupsT: 'Pick-ups today', returnsT: 'Returns today', fleetT: 'Fleet status', invT: 'Inventory status', noneToday: 'Nothing today.',
      arrivals: 'Arriving today', departures: 'Leaving today', occT: 'Occupancy calendar', noProps: 'Add a property to see the calendar.',
      reqEmpty: 'No requests right now. New requests from your store show up here.', leasesT: 'Current and upcoming leases', leasesEmpty: 'No leases yet.',
      eventsT: "Today's events", weekT: 'Events this week', noEvents: 'No events.', clientsT: 'Clients', clientsEmpty: 'Your clients show up here after their first booking.', search: 'Search clients',
      visits: 'Visits', lastVisit: 'Last visit', nextVisit: 'Next', spent: 'Spent', contact: 'Contact',
      available: 'Available', rented: until => 'Out · back ' + until, booked: until => 'Occupied until ' + until, leased: until => 'Leased until ' + until, blocked: 'Blocked', nextB: d => 'Next: ' + d, noNext: 'No upcoming bookings',
      synced: 'Calendar synced', syncErr: 'Calendar sync error', today: 'today', capacity: n => n + ' people', beds: (b, g) => [b != null && b !== '' ? b + ' bd' : '', g ? g + ' guests' : ''].filter(Boolean).join(' · '),
      moveIn: 'Move-in', moveOut: 'Move-out', months: 'Months', monthly: 'Monthly', perMonth: '/mo', notes: 'Notes',
      offTitle: 'Blocked dates', offAdd: 'Block dates', who: 'Applies to', allRes: 'All', reason: 'Reason', offEmpty: 'Nothing blocked.', ical: 'From synced calendar',
      bizTitle: 'Your businesses', open: 'Open', todayCount: n => n + ' today', schedSub: 'Hours', breakL: 'Break', dragHint: 'Drag an appointment to move it to another time or team member. Tap an empty time to book it.', moveHint: 'To change the time or the team member, drag the appointment in the schedule.', moved: (t, w) => 'Moved to ' + t + (w ? ' with ' + w : ''), undo: 'Undo', undone: 'Change undone', taken: 'That time is already taken.', notOffered: 'That team member does not offer this service.', newHere: 'New booking here', blockFor: 'Block', blockRest: 'Rest of day', blockReasonPh: 'Reason (optional)', blocked2: 'Time blocked', unblock: 'Remove block', confirmedBy: 'Confirmed by the client', copyLink: 'Copy client link', linkCopied: 'Link copied. Send it by text so the client can confirm, change or cancel.', linkHelp: 'The client can confirm, change or cancel with this private link.', pickedUp: 'Mark picked up', returned: 'Mark returned', checkIn: 'Check in', checkOut: 'Check out', endingSoon: 'Ending in the next 60 days', endsIn: d => 'Ends in ' + d + ' days', nextEvent: 'Next event', apptDay: 'Appointments this day', eventsDay: 'Events this day', revDay: 'Revenue this day', tapCell: 'Tap an empty day to book it. Tap a booking to see it.'
    },
    rates: 'Rates', noRates: 'No rate yet', addRes: { appt: 'Add team member', vehicles: 'Add vehicle', equipment: 'Add item', stays: 'Add property', longterm: 'Add property', venues: 'Add space or table' }
  },
  es: {
    all: 'Todos los negocios', appt: 'Citas', switchLabel: 'Negocio', change: 'Cambiar tipo de negocio', chooseTitle: '¿Qué tipo de negocio es este?', chooseText: 'BookDock trabaja con un tipo de negocio a la vez, así tu panel y tu página de reservas solo muestran lo que necesitas. Escoge el tuyo.', changeWarn: 'Tu panel y tu página de reservas cambian al nuevo tipo. Lo que creaste para el otro tipo se guarda, pero no se muestra.', cancel: 'Cancelar',
    menu: {
      common: { home: 'Resumen', bookings: 'Reservas', offers: 'Servicios y tarifas', resources: 'Equipo y recursos', calendars: 'Calendarios', off: 'Días libres', settings: 'Ajustes' },
      appt: { today: 'Hoy', list: 'Citas', offers: 'Servicios', resources: 'Equipo', clients: 'Clientes', off: 'Días libres' },
      vehicles: { today: 'Hoy', timeline: 'Disponibilidad', list: 'Alquileres', resources: 'Flota', offers: 'Tarifas', clients: 'Clientes', off: 'Mantenimiento' },
      equipment: { today: 'Hoy', timeline: 'Disponibilidad', list: 'Alquileres', resources: 'Inventario', offers: 'Tarifas', clients: 'Clientes', off: 'Fuera de servicio' },
      stays: { today: 'Hoy', occupancy: 'Ocupación', list: 'Reservas', resources: 'Propiedades', offers: 'Tarifas y reglas', clients: 'Huéspedes', off: 'Fechas bloqueadas' },
      longterm: { requests: 'Solicitudes', leases: 'Contratos', resources: 'Propiedades', offers: 'Tarifas', clients: 'Inquilinos' },
      venues: { today: 'Hoy', week: 'Esta semana', list: 'Reservas', resources: 'Espacios y mesas', offers: 'Tarifas', clients: 'Clientes', off: 'Días cerrados' }
    },
    pa: { all: 'Nueva reserva', appt: 'Nueva cita', vehicles: 'Nuevo alquiler', equipment: 'Nuevo alquiler', stays: 'Nueva reserva', longterm: 'Nuevo contrato', venues: 'Nueva reserva' },
    cols: {
      appt: { when: 'Hora', who: 'Cliente', what: 'Servicio', res: 'Con' },
      vehicles: { when: 'Fechas', who: 'Cliente', what: 'Tarifa', res: 'Vehículo' },
      equipment: { when: 'Fechas', who: 'Cliente', what: 'Tarifa', res: 'Artículo' },
      stays: { when: 'Estadía', who: 'Huésped', what: 'Tarifa', res: 'Propiedad' },
      longterm: { when: 'Contrato', who: 'Inquilino', what: 'Tarifa', res: 'Propiedad' },
      venues: { when: 'Cuándo', who: 'Cliente', what: 'Tarifa', res: 'Espacio' }
    },
    total: 'Total', status: 'Estado', prev: 'Anterior', next: 'Siguiente', today: 'Hoy', from: 'Desde', to: 'Hasta', apply: 'Aplicar', edit: 'Editar', del: 'Quitar', add: 'Añadir',
    k: {
      apptToday: 'Citas hoy', revToday: 'Ingresos de hoy', nextAppt: 'Próxima cita', noShows: 'No llegaron (30 días)', none: 'Ninguna',
      pickups: 'Recogidos hoy', returns: 'Entregas hoy', outNow: 'Afuera ahora', availNow: 'Disponibles ahora',
      checkins: 'Llegadas hoy', checkouts: 'Salidas hoy', occ: 'Ocupación (próximos 30 días)', revMonth: 'Ingresos del mes',
      pending: 'Solicitudes por revisar', leasesActive: 'Contratos activos', occupied: 'Propiedades ocupadas', rentRoll: 'Renta mensual',
      eventsToday: 'Eventos hoy', week: 'Próximos 7 días'
    },
    t: {
      requests: 'Solicitudes esperando por ti', schedule: 'Agenda', noAppts: 'No hay citas este día.', dayOff: 'No trabaja',
      pickupsT: 'Recogidos de hoy', returnsT: 'Entregas de hoy', fleetT: 'Estado de la flota', invT: 'Estado del inventario', noneToday: 'Nada hoy.',
      arrivals: 'Llegan hoy', departures: 'Salen hoy', occT: 'Calendario de ocupación', noProps: 'Añade una propiedad para ver el calendario.',
      reqEmpty: 'No hay solicitudes ahora. Las solicitudes de tu tienda salen aquí.', leasesT: 'Contratos actuales y próximos', leasesEmpty: 'Todavía no hay contratos.',
      eventsT: 'Eventos de hoy', weekT: 'Eventos de la semana', noEvents: 'No hay eventos.', clientsT: 'Clientes', clientsEmpty: 'Tus clientes salen aquí después de su primera cita.', search: 'Buscar clientes',
      visits: 'Visitas', lastVisit: 'Última visita', nextVisit: 'Próxima', spent: 'Gastado', contact: 'Contacto',
      available: 'Disponible', rented: until => 'Afuera · regresa ' + until, booked: until => 'Ocupada hasta ' + until, leased: until => 'Alquilada hasta ' + until, blocked: 'Bloqueado', nextB: d => 'Próxima: ' + d, noNext: 'Sin reservas próximas',
      synced: 'Calendario sincronizado', syncErr: 'Error al sincronizar', today: 'hoy', capacity: n => n + ' personas', beds: (b, g) => [b != null && b !== '' ? b + ' cuartos' : '', g ? g + ' huéspedes' : ''].filter(Boolean).join(' · '),
      moveIn: 'Entrada', moveOut: 'Salida', months: 'Meses', monthly: 'Mensual', perMonth: '/mes', notes: 'Notas',
      offTitle: 'Fechas bloqueadas', offAdd: 'Bloquear fechas', who: 'Aplica a', allRes: 'Todos', reason: 'Motivo', offEmpty: 'No hay nada bloqueado.', ical: 'Del calendario sincronizado',
      bizTitle: 'Tus negocios', open: 'Abrir', todayCount: n => n + ' hoy', schedSub: 'Horario', breakL: 'Descanso', dragHint: 'Arrastra una cita para moverla a otra hora o a otro empleado. Toca una hora libre para reservarla.', moveHint: 'Para cambiar la hora o el empleado, arrastra la cita en la agenda.', moved: (t, w) => 'Movida a las ' + t + (w ? ' con ' + w : ''), undo: 'Deshacer', undone: 'Cambio deshecho', taken: 'Esa hora ya está ocupada.', notOffered: 'Ese empleado no ofrece este servicio.', newHere: 'Nueva reserva aquí', blockFor: 'Bloquear', blockRest: 'Resto del día', blockReasonPh: 'Motivo (opcional)', blocked2: 'Hora bloqueada', unblock: 'Quitar bloqueo', confirmedBy: 'Confirmada por el cliente', copyLink: 'Copiar enlace del cliente', linkCopied: 'Enlace copiado. Envíalo por texto para que el cliente confirme, cambie o cancele.', linkHelp: 'El cliente puede confirmar, cambiar o cancelar con este enlace privado.', pickedUp: 'Marcar recogido', returned: 'Marcar entregado', checkIn: 'Registrar llegada', checkOut: 'Registrar salida', endingSoon: 'Terminan en los próximos 60 días', endsIn: d => 'Termina en ' + d + ' días', nextEvent: 'Próximo evento', apptDay: 'Citas este día', eventsDay: 'Eventos este día', revDay: 'Ingresos de este día', tapCell: 'Toca un día libre para reservarlo. Toca una reserva para verla.'
    },
    rates: 'Tarifas', noRates: 'Sin tarifa todavía', addRes: { appt: 'Añadir empleado', vehicles: 'Añadir vehículo', equipment: 'Añadir artículo', stays: 'Añadir propiedad', longterm: 'Añadir propiedad', venues: 'Añadir espacio o mesa' }
  }
}[LANG];

const WS_ORDER = ['appt', 'vehicles', 'equipment', 'stays', 'longterm', 'venues'];
const WS_APPT = ['barber', 'salon', 'nails', 'spa'];
const WS_MENU = {
  all: ['home', 'bookings', 'offers', 'resources', 'calendars', 'off', 'settings'],
  appt: ['today', 'list', 'offers', 'resources', 'clients', 'off', 'calendars', 'settings'],
  vehicles: ['today', 'timeline', 'list', 'resources', 'offers', 'clients', 'off', 'calendars', 'settings'],
  equipment: ['today', 'timeline', 'list', 'resources', 'offers', 'clients', 'off', 'calendars', 'settings'],
  stays: ['today', 'occupancy', 'list', 'resources', 'offers', 'clients', 'off', 'calendars', 'settings'],
  longterm: ['requests', 'leases', 'resources', 'offers', 'clients', 'calendars', 'settings'],
  venues: ['today', 'week', 'list', 'resources', 'offers', 'clients', 'off', 'calendars', 'settings']
};
const WS_UNIT = { appt: 'fixed', vehicles: 'day', equipment: 'hour', stays: 'night', longterm: 'month', venues: 'hour' };
const WS_KIND = { appt: 'person', vehicles: 'vehicle', equipment: 'equipment', stays: 'property', longterm: 'property', venues: 'space' };
const DEAD = ['cancelada', 'no_show'];

// ---------- which business each thing belongs to ----------
function shopTypes() { try { return JSON.parse((S.data.shop || {}).business_types || '[]') || []; } catch (e) { return []; } }
function wsOfService(s) {
  const u = s.pricing_unit || 'fixed';
  if (u === 'month') return 'longterm';
  if (u === 'night') return 'stays';
  const k = (S.data.serviceStaff.filter(l => l.service_id === s.id).map(l => (resById(l.staff_id) || {}).kind)[0]) || 'person';
  return { vehicle: 'vehicles', equipment: 'equipment', space: 'venues', property: 'stays' }[k] || 'appt';
}
function wsOfStaff(r) {
  const k = r.kind || 'person';
  if (k !== 'property') return [{ person: 'appt', vehicle: 'vehicles', equipment: 'equipment', space: 'venues' }[k] || 'appt'];
  const det = (() => { try { return JSON.parse(r.details || '{}') || {}; } catch (e) { return {}; } })();
  const out = new Set(S.data.serviceStaff.filter(l => l.staff_id === r.id).map(l => svcById(l.service_id)).filter(Boolean).map(wsOfService).filter(w => w === 'stays' || w === 'longterm'));
  if (!out.size) out.add(det.ws === 'longterm' ? 'longterm' : 'stays');
  return [...out];
}
const typeToWs = t => (WS_APPT.includes(t) ? 'appt' : t);
function bizType() { const t = shopTypes(); return t.length === 1 && WZ.types[t[0]] ? t[0] : null; }
function workspaces() { const t = bizType(); return t ? [typeToWs(t)] : []; }
function bizName() { const t = bizType(); return t ? WZ.types[t][0] : ''; }
function _unusedWorkspaces() {
  const set = new Set();
  shopTypes().forEach(t => set.add(WS_APPT.includes(t) ? 'appt' : t));
  S.data.services.forEach(s => set.add(wsOfService(s)));
  S.data.staff.forEach(r => wsOfStaff(r).forEach(w => set.add(w)));
  return WS_ORDER.filter(w => set.has(w));
}
function wsLabel(w) {
  if (w === 'all') return WSL.all;
  if (w === 'appt') { const a = shopTypes().filter(t => WS_APPT.includes(t)); return a.length === 1 ? WZ.types[a[0]][0] : WSL.appt; }
  return WZ.types[w][0];
}
function curWs() {
  const list = workspaces();
  if (list.length) return (S.ws = list[0]);
  if (!list.length) return (S.ws = 'all');
  const ok = w => (w === 'all' && list.length > 1) || list.includes(w);
  if (S.ws && ok(S.ws)) return S.ws;
  let saved = null; try { saved = localStorage.getItem('bd-ws:' + S.shop); } catch (e) {}
  return (S.ws = saved && ok(saved) ? saved : list[0]);
}
function wsData(w) {
  const d = S.data;
  if (w === 'all') return d;
  const services = d.services.filter(s => wsOfService(s) === w), ids = new Set(services.map(s => s.id));
  return { ...d, services, staff: d.staff.filter(r => wsOfStaff(r).includes(w)), serviceStaff: d.serviceStaff.filter(l => ids.has(l.service_id)) };
}
function withWs(w, fn) { const full = S.data; S.data = wsData(w); try { return fn(); } finally { S.data = full; } }
const mLabel = (w, k) => (WSL.menu[w] && WSL.menu[w][k]) || WSL.menu.common[k] || T.tabs[k] || k;

// ---------- small helpers ----------
const dStart = d => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const addD = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const fT = d => d.toLocaleTimeString(T.loc, { hour: 'numeric', minute: '2-digit' });
const fD = d => d.toLocaleDateString(T.loc, { weekday: 'short', month: 'short', day: 'numeric' });
const fDT = d => fD(d) + ', ' + fT(d);
const sameDay = (a, b) => ymd(a) === ymd(b);
const kpi = (l, n, sub) => `<s-box padding="base" background="subdued" borderRadius="base"><s-stack gap="small-100"><s-text color="subdued">${l}</s-text><span class="bd-kpi">${n}</span>${sub ? `<s-text color="subdued">${sub}</s-text>` : ''}</s-stack></s-box>`;
const kpis = arr => `<s-section><s-grid gridTemplateColumns="repeat(auto-fit, minmax(160px, 1fr))" gap="base">${arr.join('')}</s-grid></s-section>`;
const badge = b => `<s-badge tone="${TONE[b.status] || 'neutral'}">${T.status[b.status] || b.status}</s-badge>`;
const live = b => !DEAD.includes(b.status);
const details = r => { try { return JSON.parse(r.details || '{}') || {}; } catch (e) { return {}; } };
const loadingView = () => { $('#view').innerHTML = `<s-section><s-stack direction="inline" gap="small-200" alignItems="center"><s-spinner size="base"></s-spinner><s-text color="subdued">${T.loading}</s-text></s-stack></s-section>`; };

async function wsBookings(w, from, to) {
  const list = await bookings(from, to);
  return w === 'all' ? list : list.filter(b => { const s = svcById(b.service_id); return s && wsOfService(s) === w; });
}
function whenFor(w, b) {
  const a = fromSql(b.start_utc), z = fromSql(b.end_utc);
  if (w === 'appt' || w === 'venues' || (b.pricing_unit || 'fixed') === 'fixed' || b.pricing_unit === 'hour') return sameDay(a, z) ? `${fD(a)} · ${fT(a)}–${fT(z)}` : `${fDT(a)} → ${fDT(z)}`;
  if (w === 'longterm') return `${a.toLocaleDateString(T.loc, { month: 'short', day: 'numeric', year: 'numeric' })} → ${z.toLocaleDateString(T.loc, { month: 'short', day: 'numeric', year: 'numeric' })} · ${b.units || 1} ${T.lenUnit.month}`;
  return `${fD(a)} → ${fD(z)} · ${b.units || 1} ${T.lenUnit[b.pricing_unit] || ''}`;
}
function actionCell(b) {
  return b.status === 'solicitud'
    ? `<s-stack direction="inline" gap="small-200"><s-button variant="primary" data-act="set-status" data-id="${b.id}" data-s="confirmada">${T.approve}</s-button><s-button tone="critical" data-act="set-status" data-id="${b.id}" data-s="cancelada">${T.decline}</s-button></s-stack>`
    : statusSelect(b);
}
function wsTable(w, list, empty) {
  if (!list.length) return `<s-paragraph color="subdued">${empty || T.noUp}</s-paragraph>`;
  const c = WSL.cols[w] || WSL.cols.appt;
  return `<s-table><s-table-header-row>
    <s-table-header listSlot="primary">${c.who}</s-table-header><s-table-header listSlot="secondary">${c.when}</s-table-header>
    <s-table-header>${c.res}</s-table-header><s-table-header>${c.what}</s-table-header>
    <s-table-header format="currency">${WSL.total}</s-table-header><s-table-header listSlot="inline">${WSL.status}</s-table-header></s-table-header-row>
    <s-table-body>${list.map(b => `<s-table-row>
      <s-table-cell><s-stack gap="none"><s-text type="strong">${esc(b.customer_name)}</s-text><s-text color="subdued">${esc(b.customer_phone || b.customer_email || '')}</s-text></s-stack></s-table-cell>
      <s-table-cell>${whenFor(w, b)}</s-table-cell><s-table-cell>${esc(b.staff_name)}</s-table-cell><s-table-cell>${esc(b.service_name)}</s-table-cell>
      <s-table-cell>${money(b.price_cents)}</s-table-cell><s-table-cell>${actionCell(b)}</s-table-cell></s-table-row>`).join('')}</s-table-body></s-table>`;
}
function ratesFor(r) {
  const s = S.data.serviceStaff.filter(l => l.staff_id === r.id).map(l => svcById(l.service_id)).filter(Boolean);
  return s.length ? s.map(x => priceLabel(x)).join(' · ') : `<s-text color="subdued">${WSL.noRates}</s-text>`;
}
function resActions(r) {
  return `<s-stack direction="inline" gap="small-200"><s-button variant="tertiary" data-act="edit-res" data-id="${r.id}">${WSL.edit}</s-button><s-button variant="tertiary" tone="critical" data-act="del-res" data-id="${r.id}">${WSL.del}</s-button></s-stack>`;
}
function nav(prefix, label) {
  return `<s-stack direction="inline" gap="small-200" alignItems="center">
    <s-button variant="secondary" data-act="${prefix}-prev" accessibilityLabel="${WSL.prev}">‹</s-button>
    <s-button variant="secondary" data-act="${prefix}-today">${WSL.today}</s-button>
    <s-button variant="secondary" data-act="${prefix}-next" accessibilityLabel="${WSL.next}">›</s-button>
    <s-text type="strong">${label}</s-text></s-stack>`;
}

// ---------- switcher + menu ----------
renderTabs = function () {
  if (S.view === 'wizard' || S.view === 'choose' || !S.data || !bizType()) { $('#tabs').innerHTML = ''; return; }
  const w = curWs();
  const pg = $('#page'); if (pg) pg.setAttribute('heading', 'BookDock · ' + bizName());
  $('#tabs').innerHTML = `<div class="bd-menu">${WS_MENU[w].map(k => `<s-button data-act="tab" data-k="${k}" variant="${S.view === k ? 'secondary' : 'tertiary'}" ${S.view === k ? 'aria-current="page"' : ''}>${esc(mLabel(w, k))}</s-button>`).join('')}
    <s-badge tone="info">${esc(S.planLabel)}</s-badge></div>`;
  const pa = $('#pa'); if (pa) { pa.textContent = WSL.pa[w] || T.newBooking; pa.hidden = false; pa.style.display = ''; }
};

// ---------- views ----------
const _render = render;
render = async function () {
  if (S.view === 'wizard' || !S.data) return _render();
  if (!bizType() || S.view === 'choose') return chooseBusiness(!!bizType());
  const w = curWs();
  if (S.view !== 'new' && !WS_MENU[w].includes(S.view)) S.view = WS_MENU[w][0];
  // New items come preset for this business
  if (S.edit && S.edit.item && !S.edit.item.id && w !== 'all') {
    if (S.edit.view === 'offers' && !S.edit.item.pricing_unit) S.edit.item = { pricing_unit: WS_UNIT[w], mode: w === 'longterm' ? 'request' : undefined, min_units: w === 'stays' ? 2 : w === 'longterm' ? 6 : 1, online: 1 };
    if (S.edit.view === 'resources' && !S.edit.item.kind) S.edit.item = { kind: WS_KIND[w], details: w === 'longterm' ? '{"ws":"longterm"}' : undefined };
  }
  if (S.edit && S.edit.view !== S.view) S.edit = null;
  renderTabs();
  const v = $('#view');
  try {
    if (w === 'all') {
      await _render();
      if (S.view === 'home') v.insertAdjacentHTML('afterbegin', await bizCards());
      return;
    }
    if (S.view === 'offers' || S.view === 'new' || S.view === 'settings' || S.view === 'calendars') {
      withWs(w, () => _render());
      if (S.view === 'offers') { const sec = [...v.querySelectorAll('s-section')].find(x => x.getAttribute('heading') === T.tabs.offers); if (sec) sec.setAttribute('heading', mLabel(w, 'offers')); }
      return;
    }
    const sc = S.quiet && v.querySelector('.bd-sched'), keep = sc ? [sc.scrollTop, sc.scrollLeft] : null;
    if (!S.quiet) loadingView();
    S.quiet = false;
    const fn = VIEWS[S.view];
    if (fn) await fn(w, v);
    if (keep) { const s2 = v.querySelector('.bd-sched'); if (s2) { s2.scrollTop = keep[0]; s2.scrollLeft = keep[1]; } }
  } catch (e) { console.error(e); v.innerHTML = `<s-section><s-banner tone="critical">${T.failed}</s-banner></s-section>`; }
};
const _rnb = renderNewBooking;
renderNewBooking = function () { return withWs(curWs(), () => _rnb()); };

const VIEWS = {
  today: (w, v) => ({ appt: apptToday, vehicles: rentToday, equipment: rentToday, stays: staysToday, venues: apptToday }[w])(w, v),
  timeline: (w, v) => occupancyView(w, v),
  list: listView, resources: resourcesView, clients: clientsView, off: offView,
  occupancy: occupancyView, requests: requestsView, leases: leasesView, week: weekView
};

// All businesses: summary cards on top of the general overview
async function bizCards() {
  const list = workspaces(); if (list.length < 2) return '';
  const t0 = dStart(new Date()), all = await bookings(t0, addD(t0, 1));
  return `<s-section heading="${WSL.t.bizTitle}"><s-grid gridTemplateColumns="repeat(auto-fit, minmax(200px, 1fr))" gap="base">${list.map(w => {
    const n = all.filter(b => live(b) && (s => s && wsOfService(s) === w)(svcById(b.service_id))).length;
    return `<s-clickable data-act="ws" data-k="${w}" border="base" borderRadius="base" padding="base"><s-stack gap="small-100"><s-text type="strong">${esc(wsLabel(w))}</s-text><s-text color="subdued">${WSL.t.todayCount(n)}</s-text></s-stack></s-clickable>`;
  }).join('')}</s-grid></s-section>`;
}

// --- Appointments: day schedule by team member
async function apptToday(w, v) {
  const day = S.day ? new Date(S.day + 'T00:00:00') : dStart(new Date()), d = wsData(w);
  const [list, month, blk] = await Promise.all([wsBookings(w, day, addD(day, 1)), wsBookings(w, addD(dStart(new Date()), -30), addD(dStart(new Date()), 1)), api('/api/admin/blocks')]);
  const now = new Date(), isToday = sameDay(day, now), t = WSL.t, V = w === 'venues';
  const dayBlocks = (blk.blocks || []).filter(x => fromSql(x.start_utc) < addD(day, 1) && fromSql(x.end_utc) > day);
  const liveL = list.filter(live), nextA = liveL.filter(b => fromSql(b.start_utc) > now && b.status !== 'solicitud')[0];
  const rev = liveL.filter(b => b.status !== 'solicitud').reduce((x, b) => x + b.price_cents, 0);
  const people = d.staff, dow = day.getDay(), reqs = list.filter(b => b.status === 'solicitud');
  const appts = list.filter(b => b.status !== 'solicitud');
  const mOf = x => x.getHours() * 60 + x.getMinutes();
  const hrs = people.map(p => S.data.hours.find(x => x.staff_id === p.id && x.dow === dow));
  const open = hrs.filter(Boolean);
  let lo = Math.min(...open.map(h => h.open_min), ...appts.map(b => mOf(fromSql(b.start_utc))));
  let hi = Math.max(...open.map(h => h.close_min), ...appts.map(b => mOf(fromSql(b.start_utc)) + (fromSql(b.end_utc) - fromSql(b.start_utc)) / 6e4));
  if (!isFinite(lo) || !isFinite(hi)) { lo = 540; hi = 1080; }
  lo = Math.max(0, Math.floor(lo / 60) * 60); hi = Math.min(1440, Math.ceil(hi / 60) * 60);
  S.grid = { lo, hi, day: ymd(day), bk: new Map(appts.map(b => [b.id, b])) }; S.bkMap = S.grid.bk; S.slot = null;
  const P = PPM, Y = m => (m - lo) * P;
  const labels = []; for (let m = lo; m <= hi; m += 60) labels.push(`<span class="bd-tl" style="top:${Y(m)}px">${tLabel(m % 1440)}</span>`);
  const col = (p, h) => {
    const off = [];
    if (!h) off.push([lo, hi]); else { if (h.open_min > lo) off.push([lo, h.open_min]); if (h.close_min < hi) off.push([h.close_min, hi]); if (h.break_start != null && h.break_end > h.break_start) off.push([h.break_start, h.break_end, 1]); }
    const evs = appts.filter(b => b.staff_id === p.id).map(b => {
      const a = fromSql(b.start_utc), z = fromSql(b.end_utc), m = mOf(a), len = (z - a) / 6e4;
      const nowCls = isToday && a <= now && z > now ? ' is-now' : '';
      return `<div class="bd-ev st-${b.status}${nowCls}${DEAD.includes(b.status) ? ' is-dead' : ''}" data-bk="${b.id}" role="button" tabindex="0" aria-label="${esc(b.customer_name)}, ${fT(a)}" style="top:${Y(m)}px;height:${Math.max(len * P - 2, 26)}px">
        <span class="bd-ev-t">${fT(a)} – ${fT(z)}${b.confirmed_at ? ' ✓' : ''}</span><b>${esc(b.customer_name)}</b><span class="bd-ev-s">${esc(b.service_name)}</span></div>`;
    }).join('');
    const blks = dayBlocks.filter(x => !x.staff_id || x.staff_id === p.id).map(x => {
      const a = Math.max(lo, fromSql(x.start_utc) < day ? 0 : mOf(fromSql(x.start_utc))), z = Math.min(hi, fromSql(x.end_utc) >= addD(day, 1) ? 1440 : mOf(fromSql(x.end_utc)));
      if (z <= a) return '';
      return `<div class="bd-blk" style="top:${Y(a)}px;height:${Math.max((z - a) * P - 2, 22)}px"><span>${esc(x.reason || (x.source === 'ical' ? WSL.t.ical : t.blocked2))}</span>${x.source === 'ical' ? '' : `<button type="button" class="bd-blk-x" data-act="del-block" data-id="${x.id}" aria-label="${t.unblock}" title="${t.unblock}">×</button>`}</div>`;
    }).join('');
    return `<div class="bd-scol" data-staff="${p.id}">${blks}${off.map(([a, z, br]) => `<div class="bd-off${br ? ' is-break' : ''}" style="top:${Y(a)}px;height:${(z - a) * P}px">${br ? t.breakL : ''}</div>`).join('')}${evs}</div>`;
  };
  const nowLine = isToday && mOf(now) >= lo && mOf(now) <= hi ? `<div class="bd-now" style="top:${Y(mOf(now))}px"><span>${fT(now)}</span></div>` : '';
  v.innerHTML = `<s-stack gap="base">
    ${kpis([kpi(isToday ? (V ? WSL.k.eventsToday : WSL.k.apptToday) : (V ? t.eventsDay : t.apptDay), liveL.length), kpi(isToday ? WSL.k.revToday : t.revDay, money(rev)), kpi(V ? t.nextEvent : WSL.k.nextAppt, nextA && isToday ? fT(fromSql(nextA.start_utc)) : WSL.k.none, nextA && isToday ? esc(nextA.customer_name) : ''), kpi(WSL.k.noShows, month.filter(b => b.status === 'no_show').length)])}
    ${reqs.length ? `<s-section heading="${t.requests}">${wsTable(w, reqs)}</s-section>` : ''}
    <s-section><s-stack gap="base">${nav('day', day.toLocaleDateString(T.loc, { weekday: 'long', month: 'long', day: 'numeric' }))}
      ${S.lastMove && Date.now() < S.lastMove.until ? `<div class="bd-undo" role="status"><span>✓ ${esc(S.lastMove.text)}</span><button type="button" data-act="undo-move">${t.undo}</button></div>` : `<s-text color="subdued">${t.dragHint}</s-text>`}
      ${people.length ? `<div class="bd-sched" style="--cols:${people.length}">
        <div class="bd-sched-head"><div class="bd-tcol"></div>${people.map((p, i) => `<div class="bd-sh"><b>${esc(p.name)}</b><span>${hrs[i] ? `${tLabel(hrs[i].open_min)}–${tLabel(hrs[i].close_min)}` : t.dayOff} · ${appts.filter(b => b.staff_id === p.id && live(b)).length}</span></div>`).join('')}</div>
        <div class="bd-sched-body" style="height:${(hi - lo) * P}px;--q:${15 * P}px;--hr:${60 * P}px"><div class="bd-tcol">${labels.join('')}</div>${people.map((p, i) => col(p, hrs[i])).join('')}${nowLine}</div>
      </div>` : `<s-paragraph color="subdued">${T.res.empty}</s-paragraph>`}
      <div id="bd-detail"></div></s-stack></s-section></s-stack>`;
  if (isToday) { const body = v.querySelector('.bd-sched-body'), wrap = v.querySelector('.bd-sched'); if (body && wrap && nowLine) wrap.scrollTop = Math.max(0, Y(mOf(now)) - 120); }
}
const PPM = 1.6;

// Appointment details under the schedule (tap a card)
function showDetail(b) {
  const el = document.getElementById('bd-detail'); if (!el || !b) return;
  const a = fromSql(b.start_utc), z = fromSql(b.end_utc), t = WSL.t;
  document.querySelectorAll('.bd-ev.is-sel').forEach(x => x.classList.remove('is-sel'));
  const card = document.querySelector(`.bd-ev[data-bk="${b.id}"]`); if (card) card.classList.add('is-sel');
  el.innerHTML = `<s-box padding="base" border="base" borderRadius="base"><s-stack gap="small-200">
    <s-stack direction="inline" justifyContent="space-between" alignItems="center" gap="base"><s-stack gap="none"><s-text type="strong">${esc(b.customer_name)}</s-text>
      <s-text color="subdued">${fD(a)} · ${fT(a)} – ${fT(z)} · ${esc(b.staff_name)}</s-text></s-stack>${statusSelect(b)}</s-stack>
    <s-text>${esc(b.service_name)} · ${money(b.price_cents)}</s-text>
    <s-stack direction="inline" gap="base">${b.customer_phone ? `<s-link href="tel:${esc(b.customer_phone)}">${esc(b.customer_phone)}</s-link>` : ''}${b.customer_email ? `<s-link href="mailto:${esc(b.customer_email)}">${esc(b.customer_email)}</s-link>` : ''}</s-stack>
    ${b.notes ? `<s-text color="subdued">${t.notes}: ${esc(b.notes)}</s-text>` : ''}
    ${b.confirmed_at ? `<s-stack direction="inline"><s-badge tone="success">✓ ${t.confirmedBy}</s-badge></s-stack>` : ''}
    <s-stack direction="inline" gap="small-200" alignItems="center"><s-button data-act="copy-link" data-id="${b.id}">${t.copyLink}</s-button><s-text color="subdued">${t.linkHelp}</s-text></s-stack>
    ${S.grid && S.grid.bk.has(b.id) ? `<s-text color="subdued">${t.moveHint}</s-text>` : ''}</s-stack></s-box>`;
}

async function moveBooking(b, staff, minute, undo) {
  const day = new Date(S.grid.day + 'T00:00:00'), a = new Date(day.getFullYear(), day.getMonth(), day.getDate(), 0, minute);
  const r = await api('/api/admin/bookings', { method: 'PATCH', body: JSON.stringify({ id: b.id, start: sqlDate(a), staff }) });
  if (r.ok) {
    const who = (resById(staff) || {}).name || '', x = fromSql(b.start_utc);
    S.lastMove = undo ? null : { b: { ...b, start_utc: r.start_utc, end_utc: r.end_utc, staff_id: staff }, staff: b.staff_id, minute: x.getHours() * 60 + x.getMinutes(), text: WSL.t.moved(fT(a), who), until: Date.now() + 20000 };
    toast(undo ? WSL.t.undone : WSL.t.moved(fT(a), who));
  } else toast(r.error === 'taken' ? WSL.t.taken : r.error === 'staff' ? WSL.t.notOffered : T.failed, true);
  S.quiet = true; render();
}

// Drag and drop (mouse right away; touch after a short press so the page can still scroll)
let DR = null, DR_END = 0;
document.addEventListener('pointerdown', e => {
  const card = e.target.closest('.bd-ev'); if (!card || !S.grid) return;
  const b = S.grid.bk.get(card.dataset.bk); if (!b || DEAD.includes(b.status)) return;
  const r = card.getBoundingClientRect();
  DR = { card, b, x0: e.clientX, y0: e.clientY, off: e.clientY - r.top, started: false, touch: e.pointerType !== 'mouse', home: card.parentElement, top0: card.style.top };
  if (!DR.touch) e.preventDefault();   // no text selection while dragging with a mouse
  if (DR.touch) DR.timer = setTimeout(() => { if (DR && !DR.started) startDrag(); }, 320);
});
function startDrag() { DR.started = true; DR.card.classList.add('is-drag'); if (navigator.vibrate) try { navigator.vibrate(15); } catch (e) {} }
function dropTarget(x, y) {
  const col = document.elementsFromPoint(x, y).find(el => el.classList && el.classList.contains('bd-scol'));
  if (!col) return null;
  const len = (fromSql(DR.b.end_utc) - fromSql(DR.b.start_utc)) / 6e4, rect = col.getBoundingClientRect();
  let m = S.grid.lo + Math.round((y - DR.off - rect.top) / PPM / 15) * 15;
  m = Math.max(S.grid.lo, Math.min(S.grid.hi - len, m));
  return { col, staff: col.dataset.staff, m };
}
document.addEventListener('pointermove', e => {
  if (!DR) return;
  const dist = Math.hypot(e.clientX - DR.x0, e.clientY - DR.y0);
  if (!DR.started) { if (DR.touch) { if (dist > 8) { clearTimeout(DR.timer); DR = null; } return; } if (dist < 5) return; startDrag(); }
  e.preventDefault();
  const tg = dropTarget(e.clientX, e.clientY); if (!tg) return;
  if (DR.card.parentElement !== tg.col) tg.col.appendChild(DR.card);
  DR.card.style.top = (tg.m - S.grid.lo) * PPM + 'px';
  const len = (fromSql(DR.b.end_utc) - fromSql(DR.b.start_utc)) / 6e4;
  DR.card.querySelector('.bd-ev-t').textContent = `${tLabel(tg.m)} – ${tLabel(tg.m + len)}`;
  DR.target = tg;
}, { passive: false });
function endDrag(cancel) {
  if (!DR) return; clearTimeout(DR.timer);
  const d = DR; DR = null;
  if (!d.started) return;
  DR_END = Date.now(); d.card.classList.remove('is-drag');
  const a = fromSql(d.b.start_utc), m0 = a.getHours() * 60 + a.getMinutes();
  if (cancel || !d.target || (d.target.staff === d.b.staff_id && d.target.m === m0)) { d.home.appendChild(d.card); d.card.style.top = d.top0; render(); return; }
  moveBooking(d.b, d.target.staff, d.target.m);
}
document.addEventListener('pointerup', () => endDrag(false));
document.addEventListener('pointercancel', () => endDrag(true));
document.addEventListener('keydown', e => { if (e.key === 'Escape' && DR) endDrag(true); });
// Tap a card for details; tap an empty time to book it
document.addEventListener('click', e => {
  if (!S.grid || Date.now() - DR_END < 300) return;
  const card = e.target.closest('.bd-ev');
  if (card) { closeSlotMenu(); return showDetail(S.grid.bk.get(card.dataset.bk)); }
  if (e.target.closest('.bd-slotmenu') || e.target.closest('.bd-blk')) return;
  const col = e.target.closest('.bd-scol'); if (!col || e.target.closest('.bd-off.is-break')) { closeSlotMenu(); return; }
  const rect = col.getBoundingClientRect(), m = S.grid.lo + Math.floor((e.clientY - rect.top) / PPM / 15) * 15;
  openSlotMenu(col, col.dataset.staff, m);
});
function closeSlotMenu() { document.querySelectorAll('.bd-slotmenu').forEach(x => x.remove()); S.slot = null; }
function openSlotMenu(col, staff, m) {
  closeSlotMenu(); S.slot = { staff, m };
  const t = WSL.t, len = [30, 60, 120];
  col.insertAdjacentHTML('beforeend', `<div class="bd-slotmenu" style="top:${(m - S.grid.lo) * PPM}px" role="dialog">
    <div class="bd-sm-h">${tLabel(m)} · ${esc((resById(staff) || {}).name || '')}</div>
    <button type="button" class="bd-sm-p" data-act="slot-new">+ ${t.newHere}</button>
    <div class="bd-sm-l">${t.blockFor}</div>
    <input class="bd-sm-in" id="slot-reason" placeholder="${t.blockReasonPh}" maxlength="60">
    <div class="bd-sm-row">${len.map(n => `<button type="button" data-act="slot-block" data-len="${n}">${n < 60 ? n + ' min' : n / 60 + ' h'}</button>`).join('')}<button type="button" data-act="slot-block" data-len="rest">${t.blockRest}</button></div>
  </div>`);
}
document.addEventListener('click', async e => {
  const el = e.target.closest('[data-act]'); if (!el) return;
  const a = el.dataset.act, t = WSL.t;
  if (a === 'slot-new' && S.slot) {
    const { staff, m } = S.slot, link = S.data.serviceStaff.find(l => l.staff_id === staff && wsData(curWs()).services.some(s => s.id === l.service_id));
    const day = new Date(S.grid.day + 'T00:00:00');
    S.nb = { svc: link ? link.service_id : (wsData(curWs()).services[0] || {}).id, res: staff, date: S.grid.day, time: sqlDate(new Date(day.getFullYear(), day.getMonth(), day.getDate(), 0, m)) };
    S.view = 'new'; render(); return;
  }
  if (a === 'slot-block' && S.slot) {
    const { staff, m } = S.slot, day = new Date(S.grid.day + 'T00:00:00'), h = S.data.hours.find(x => x.staff_id === staff && x.dow === day.getDay());
    const end = el.dataset.len === 'rest' ? Math.max(m + 15, h ? h.close_min : S.grid.hi) : m + +el.dataset.len;
    const at = x => new Date(day.getFullYear(), day.getMonth(), day.getDate(), 0, x);
    const r = await api('/api/admin/blocks', { method: 'POST', body: JSON.stringify({ staff_id: staff, start_utc: sqlDate(at(m)), end_utc: sqlDate(at(end)), reason: val('slot-reason') || t.blocked2 }) });
    toast(r.ok ? t.blocked2 : T.failed, !r.ok); S.quiet = true; render(); return;
  }
  if (a === 'copy-link') {
    const r = await api('/api/admin/bookings/link?id=' + encodeURIComponent(el.dataset.id));
    if (!r.ok) return toast(T.failed, true);
    const box = el.closest('s-box') || document.getElementById('bd-detail');
    if (box && !box.querySelector('.bd-link-out')) box.insertAdjacentHTML('beforeend', `<input class="bd-link-out" readonly value="${esc(r.url)}" aria-label="${t.copyLink}" onclick="this.select()">`);
    try { await navigator.clipboard.writeText(r.url); toast(t.linkCopied); } catch (err) { const i = box && box.querySelector('.bd-link-out'); if (i) { i.focus(); i.select(); } }
  }
});
document.addEventListener('click', e => {
  const td = e.target.closest('td.bd-occ'); if (!td) return;
  if (td.dataset.bk && S.bkMap) return showDetail(S.bkMap.get(td.dataset.bk));
  if (td.dataset.res) {
    const link = S.data.serviceStaff.find(l => l.staff_id === td.dataset.res && wsData(curWs()).services.some(s => s.id === l.service_id));
    S.nb = { svc: link ? link.service_id : (wsData(curWs()).services[0] || {}).id, res: td.dataset.res, date: td.dataset.date };
    S.view = 'new'; render();
  }
});
document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('bd-ev') && S.grid) { e.preventDefault(); showDetail(S.grid.bk.get(e.target.dataset.bk)); } });
// Pre-select the tapped time in "New appointment"
const _loadSlots = loadSlots;
loadSlots = async function () {
  await _loadSlots();
  const sel = document.getElementById('nb-time');
  if (S.nb && S.nb.time && sel && [...sel.querySelectorAll('s-option')].some(o => o.getAttribute('value') === S.nb.time)) sel.value = S.nb.time;
};

// --- Vehicles and equipment: pick-ups, returns and live fleet status
async function rentToday(w, v) {
  const t0 = dStart(new Date()), now = new Date(), d = wsData(w);
  const [list, blocks] = await Promise.all([wsBookings(w, addD(t0, -60), addD(t0, 120)), api('/api/admin/blocks')]);
  const L = list.filter(b => live(b) && b.status !== 'solicitud');
  const pick = L.filter(b => sameDay(fromSql(b.start_utc), now)), ret = L.filter(b => sameDay(fromSql(b.end_utc), now));
  const status = fleetStatus(d.staff, L, (blocks.blocks || []), now);
  const out = status.filter(s => s.state === 'out').length, avail = status.filter(s => s.state === 'free').length;
  const reqs = list.filter(b => b.status === 'solicitud');
  v.innerHTML = `<s-stack gap="base">
    ${kpis([kpi(WSL.k.pickups, pick.length), kpi(WSL.k.returns, ret.length), kpi(WSL.k.outNow, out), kpi(WSL.k.availNow, `${avail}/${d.staff.length}`)])}
    ${reqs.length ? `<s-section heading="${WSL.t.requests}">${wsTable(w, reqs)}</s-section>` : ''}
    <s-grid gridTemplateColumns="repeat(auto-fit, minmax(320px, 1fr))" gap="base">
      <s-section heading="${WSL.t.pickupsT}">${miniList(pick, b => fT(fromSql(b.start_utc)), { s: 'en_servicio', label: WSL.t.pickedUp, done: ['en_servicio', 'completada', 'cancelada', 'no_show'] })}</s-section>
      <s-section heading="${WSL.t.returnsT}">${miniList(ret, b => fT(fromSql(b.end_utc)), { s: 'completada', label: WSL.t.returned, done: ['completada', 'cancelada', 'no_show'] })}</s-section></s-grid>
    <s-section heading="${w === 'equipment' ? WSL.t.invT : WSL.t.fleetT}">${statusTable(w, status)}</s-section></s-stack>`;
}
function miniList(list, timeOf, act) {
  if (!list.length) return `<s-paragraph color="subdued">${WSL.t.noneToday}</s-paragraph>`;
  return `<s-stack gap="small-200">${list.map(b => `<s-box padding="small-200" border="base" borderRadius="base"><s-stack direction="inline" gap="base" alignItems="center" justifyContent="space-between">
    <s-stack gap="none"><s-text type="strong">${timeOf(b)} · ${esc(b.staff_name)}</s-text><s-text color="subdued">${esc(b.customer_name)}${b.customer_phone ? ' · ' + esc(b.customer_phone) : ''}</s-text></s-stack>
    ${act && !act.done.includes(b.status) ? `<s-button variant="primary" data-act="set-status" data-id="${b.id}" data-s="${act.s}">${act.label}</s-button>` : statusSelect(b)}</s-stack></s-box>`).join('')}</s-stack>`;
}
function fleetStatus(res, L, blocks, now) {
  return res.map(r => {
    const mine = L.filter(b => b.staff_id === r.id);
    const cur = mine.find(b => fromSql(b.start_utc) <= now && fromSql(b.end_utc) > now);
    const blk = blocks.find(b => (!b.staff_id || b.staff_id === r.id) && fromSql(b.start_utc) <= now && fromSql(b.end_utc) > now);
    const nxt = mine.filter(b => fromSql(b.start_utc) > now).sort((a, b) => a.start_utc < b.start_utc ? -1 : 1)[0];
    return { r, cur, blk, nxt, state: cur ? 'out' : blk ? 'blocked' : 'free' };
  });
}
function statusTable(w, rows) {
  if (!rows.length) return `<s-paragraph color="subdued">${T.res.empty}</s-paragraph>`;
  const c = WSL.cols[w] || WSL.cols.appt, t = WSL.t;
  return `<s-table><s-table-header-row><s-table-header listSlot="primary">${c.res}</s-table-header><s-table-header listSlot="inline">${WSL.status}</s-table-header><s-table-header listSlot="secondary">${WSL.next}</s-table-header><s-table-header>${WSL.rates}</s-table-header><s-table-header></s-table-header></s-table-header-row>
    <s-table-body>${rows.map(({ r, cur, blk, nxt, state }) => {
      const det = details(r);
      const sub = w === 'stays' || w === 'longterm' ? t.beds(det.bedrooms, det.guests) : w === 'venues' ? (det.guests ? t.capacity(det.guests) : '') : w === 'vehicles' ? [det.plate, det.seats ? det.seats + ' 👤' : ''].filter(Boolean).join(' · ') : (r.role || '');
      const until = cur ? (w === 'stays' || w === 'longterm' ? fD(fromSql(cur.end_utc)) : fDT(fromSql(cur.end_utc))) : '';
      const st = state === 'out' ? `<s-badge tone="info">${w === 'stays' ? t.booked(until) : w === 'longterm' ? t.leased(until) : t.rented(until)}</s-badge>`
        : state === 'blocked' ? `<s-badge tone="warning">${t.blocked}${blk.reason ? ' · ' + esc(blk.reason) : ''}</s-badge>` : `<s-badge tone="success">${t.available}</s-badge>`;
      const sync = r.ical_import_url ? `<s-badge tone="${String(r.ical_status || '').startsWith('error') ? 'critical' : 'success'}">${String(r.ical_status || '').startsWith('error') ? t.syncErr : t.synced}</s-badge>` : '';
      return `<s-table-row><s-table-cell><s-stack gap="none"><s-text type="strong">${esc(r.name)}</s-text>${sub ? `<s-text color="subdued">${esc(sub)}</s-text>` : ''}</s-stack></s-table-cell>
        <s-table-cell><s-stack direction="inline" gap="small-100">${st}${sync}</s-stack></s-table-cell>
        <s-table-cell>${nxt ? `${fD(fromSql(nxt.start_utc))} · ${esc(nxt.customer_name)}` : `<s-text color="subdued">${t.noNext}</s-text>`}</s-table-cell>
        <s-table-cell>${ratesFor(r)}</s-table-cell><s-table-cell>${resActions(r)}</s-table-cell></s-table-row>`;
    }).join('')}</s-table-body></s-table>`;
}

// --- Short-term stays: arrivals, departures, occupancy
async function staysToday(w, v) {
  const t0 = dStart(new Date()), now = new Date(), d = wsData(w);
  const list = await wsBookings(w, addD(t0, -90), addD(t0, 60));
  const L = list.filter(b => live(b) && b.status !== 'solicitud');
  const ins = L.filter(b => sameDay(fromSql(b.start_utc), now)), outs = L.filter(b => sameDay(fromSql(b.end_utc), now));
  const nights = d.staff.length * 30, end = addD(t0, 30);
  let used = 0; L.forEach(b => { for (let x = dStart(fromSql(b.start_utc)); x < dStart(fromSql(b.end_utc)); x = addD(x, 1)) if (x >= t0 && x < end) used++; });
  const m0 = new Date(now.getFullYear(), now.getMonth(), 1), m1 = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  const rev = L.filter(b => fromSql(b.start_utc) >= m0 && fromSql(b.start_utc) < m1).reduce((t, b) => t + b.price_cents, 0);
  const reqs = list.filter(b => b.status === 'solicitud');
  v.innerHTML = `<s-stack gap="base">
    ${kpis([kpi(WSL.k.checkins, ins.length), kpi(WSL.k.checkouts, outs.length), kpi(WSL.k.occ, nights ? Math.round(used / nights * 100) + '%' : '—'), kpi(WSL.k.revMonth, money(rev))])}
    ${reqs.length ? `<s-section heading="${WSL.t.requests}">${wsTable(w, reqs)}</s-section>` : ''}
    <s-grid gridTemplateColumns="repeat(auto-fit, minmax(320px, 1fr))" gap="base">
      <s-section heading="${WSL.t.arrivals}">${miniList(ins, b => fT(fromSql(b.start_utc)), { s: 'en_servicio', label: WSL.t.checkIn, done: ['llego', 'en_servicio', 'completada', 'cancelada', 'no_show'] })}</s-section>
      <s-section heading="${WSL.t.departures}">${miniList(outs, b => fT(fromSql(b.end_utc)), { s: 'completada', label: WSL.t.checkOut, done: ['completada', 'cancelada', 'no_show'] })}</s-section></s-grid>
    <s-section heading="${WSL.t.occT}">${await occGrid(w, t0, 14, L)}</s-section></s-stack>`;
}
async function occupancyView(w, v) {
  const from = S.occ ? new Date(S.occ + 'T00:00:00') : dStart(new Date());
  const list = (await wsBookings(w, addD(from, -60), addD(from, 31))).filter(live);
  v.innerHTML = `<s-section><s-stack gap="base">${nav('occ', `${fD(from)} – ${fD(addD(from, 27))}`)}${await occGrid(w, from, 28, list, true)}</s-stack></s-section>`;
}
async function occGrid(w, from, days, list, withBlocks = true) {
  const props = wsData(w).staff;
  if (!props.length) return `<s-paragraph color="subdued">${WSL.t.noProps}</s-paragraph>`;
  const blocks = withBlocks ? ((await api('/api/admin/blocks')).blocks || []) : [];
  const ds = Array.from({ length: days }, (_, i) => addD(from, i)), today = ymd(new Date());
  S.bkMap = new Map(list.map(b => [b.id, b])); S.grid = null;
  const head = ds.map(x => `<th class="${ymd(x) === today ? 'is-today' : ''}${[0, 6].includes(x.getDay()) ? ' is-we' : ''}"><span>${x.toLocaleDateString(T.loc, { weekday: 'narrow' })}</span>${x.getDate()}</th>`).join('');
  const rows = props.map(p => {
    let prev = null;
    const cells = ds.map(x => {
      const key = ymd(x);
      const b = list.find(b => b.staff_id === p.id && ymd(fromSql(b.start_utc)) <= key && key < ymd(fromSql(b.end_utc)));
      const bl = !b && blocks.find(k => (!k.staff_id || k.staff_id === p.id) && fromSql(k.start_utc) < addD(x, 1) && fromSql(k.end_utc) > addD(x, 0.5));
      const id = b ? b.id : bl ? 'bl' + bl.id : null, first = id && id !== prev; prev = id;
      if (b) return `<td class="bd-occ ${b.status === 'solicitud' ? 'is-req' : 'is-bk'}${first ? ' is-first' : ''}" data-bk="${b.id}" title="${esc(b.customer_name)} · ${whenFor(w, b)}">${first ? esc(String(b.customer_name).split(' ')[0]) : ''}</td>`;
      if (bl) return `<td class="bd-occ is-bl${first ? ' is-first' : ''}" title="${esc(bl.reason || (bl.source === 'ical' ? WSL.t.ical : WSL.t.blocked))}">${first ? (bl.source === 'ical' ? 'iCal' : '×') : ''}</td>`;
      return `<td class="bd-occ is-free${key === today ? ' is-today' : ''}" data-res="${p.id}" data-date="${key}"></td>`;
    }).join('');
    return `<tr><th class="bd-occ-name">${esc(p.name)}</th>${cells}</tr>`;
  }).join('');
  return `<div class="bd-occ-wrap"><table class="bd-occ-t"><thead><tr><th class="bd-occ-name"></th>${head}</tr></thead><tbody>${rows}</tbody></table></div>
    <div class="bd-legend"><span>${WSL.t.tapCell}</span><span><i class="is-bk"></i>${T.status.confirmada}</span><span><i class="is-req"></i>${T.status.solicitud}</span><span><i class="is-bl"></i>${WSL.t.blocked}</span></div><div id="bd-detail"></div>`;
}

// --- Long term: requests and leases
async function requestsView(w, v) {
  const t0 = dStart(new Date());
  const [list, leases] = await Promise.all([wsBookings(w, addD(t0, -60), addD(t0, 730)), wsBookings(w, addD(t0, -800), addD(t0, 730))]);
  const reqs = list.filter(b => b.status === 'solicitud'), now = new Date(), d = wsData(w);
  const act = leases.filter(b => live(b) && b.status !== 'solicitud' && fromSql(b.end_utc) > now && fromSql(b.start_utc) <= now);
  const occ = new Set(act.map(b => b.staff_id)).size, roll = act.reduce((t, b) => t + Math.round(b.price_cents / (b.units || 1)), 0);
  v.innerHTML = `<s-stack gap="base">${kpis([kpi(WSL.k.pending, reqs.length), kpi(WSL.k.leasesActive, act.length), kpi(WSL.k.occupied, `${occ}/${d.staff.length}`), kpi(WSL.k.rentRoll, money(roll))])}
    <s-section heading="${WSL.t.requests}">${reqs.length ? `<s-stack gap="base">${reqs.map(b => { const a = fromSql(b.start_utc), z = fromSql(b.end_utc), t = WSL.t; return `<s-box padding="base" border="base" borderRadius="base"><s-stack gap="small-200">
      <s-stack direction="inline" justifyContent="space-between" alignItems="center" gap="base"><s-stack gap="none"><s-text type="strong">${esc(b.customer_name)} · ${esc(b.staff_name)}</s-text><s-text color="subdued">${esc([b.customer_phone, b.customer_email].filter(Boolean).join(' · '))}</s-text></s-stack>${actionCell(b)}</s-stack>
      <s-grid gridTemplateColumns="repeat(auto-fit, minmax(130px, 1fr))" gap="small-200">
        <s-stack gap="none"><s-text color="subdued">${t.moveIn}</s-text><s-text type="strong">${a.toLocaleDateString(T.loc, { month: 'short', day: 'numeric', year: 'numeric' })}</s-text></s-stack>
        <s-stack gap="none"><s-text color="subdued">${t.moveOut}</s-text><s-text type="strong">${z.toLocaleDateString(T.loc, { month: 'short', day: 'numeric', year: 'numeric' })}</s-text></s-stack>
        <s-stack gap="none"><s-text color="subdued">${t.months}</s-text><s-text type="strong">${b.units || 1}</s-text></s-stack>
        <s-stack gap="none"><s-text color="subdued">${t.monthly}</s-text><s-text type="strong">${money(Math.round(b.price_cents / (b.units || 1)))}</s-text></s-stack>
        <s-stack gap="none"><s-text color="subdued">${WSL.total}</s-text><s-text type="strong">${money(b.price_cents)}</s-text></s-stack></s-grid>
      ${b.notes ? `<s-text color="subdued">${t.notes}: ${esc(b.notes)}</s-text>` : ''}</s-stack></s-box>`; }).join('')}</s-stack>` : `<s-paragraph color="subdued">${WSL.t.reqEmpty}</s-paragraph>`}</s-section></s-stack>`;
}
async function leasesView(w, v) {
  const t0 = dStart(new Date()), now = new Date();
  const list = (await wsBookings(w, addD(t0, -800), addD(t0, 730))).filter(b => live(b) && b.status !== 'solicitud' && fromSql(b.end_utc) > now);
  const t = WSL.t, soon = list.filter(b => fromSql(b.start_utc) <= now && (fromSql(b.end_utc) - now) / 864e5 <= 60);
  v.innerHTML = (soon.length ? `<s-section heading="${t.endingSoon}"><s-stack gap="small-200">${soon.map(b => `<s-box padding="small-200" border="base" borderRadius="base"><s-stack direction="inline" justifyContent="space-between" alignItems="center" gap="base">
    <s-stack gap="none"><s-text type="strong">${esc(b.customer_name)} · ${esc(b.staff_name)}</s-text><s-text color="subdued">${t.moveOut}: ${fromSql(b.end_utc).toLocaleDateString(T.loc, { month: 'short', day: 'numeric', year: 'numeric' })}</s-text></s-stack>
    <s-badge tone="warning">${t.endsIn(Math.max(0, Math.ceil((fromSql(b.end_utc) - now) / 864e5)))}</s-badge></s-stack></s-box>`).join('')}</s-stack></s-section>` : '') + `<s-section heading="${t.leasesT}">${list.length ? `<s-table><s-table-header-row><s-table-header listSlot="primary">${WSL.cols.longterm.who}</s-table-header><s-table-header>${WSL.cols.longterm.res}</s-table-header><s-table-header listSlot="secondary">${t.moveIn}</s-table-header><s-table-header>${t.moveOut}</s-table-header><s-table-header format="numeric">${t.months}</s-table-header><s-table-header format="currency">${t.monthly}</s-table-header><s-table-header listSlot="inline">${WSL.status}</s-table-header></s-table-header-row><s-table-body>
    ${list.map(b => `<s-table-row><s-table-cell><s-stack gap="none"><s-text type="strong">${esc(b.customer_name)}</s-text><s-text color="subdued">${esc(b.customer_phone || b.customer_email || '')}</s-text></s-stack></s-table-cell><s-table-cell>${esc(b.staff_name)}</s-table-cell>
      <s-table-cell>${fromSql(b.start_utc).toLocaleDateString(T.loc, { month: 'short', day: 'numeric', year: 'numeric' })}</s-table-cell><s-table-cell>${fromSql(b.end_utc).toLocaleDateString(T.loc, { month: 'short', day: 'numeric', year: 'numeric' })}</s-table-cell>
      <s-table-cell>${b.units || 1}</s-table-cell><s-table-cell>${money(Math.round(b.price_cents / (b.units || 1)))}${t.perMonth}</s-table-cell><s-table-cell>${statusSelect(b)}</s-table-cell></s-table-row>`).join('')}
    </s-table-body></s-table>` : `<s-paragraph color="subdued">${t.leasesEmpty}</s-paragraph>`}</s-section>`;
}

// --- Venues: today and week agenda
async function venuesToday(w, v) {
  const t0 = dStart(new Date());
  const [today, week, month] = await Promise.all([wsBookings(w, t0, addD(t0, 1)), wsBookings(w, t0, addD(t0, 8)), wsBookings(w, new Date(t0.getFullYear(), t0.getMonth(), 1), new Date(t0.getFullYear(), t0.getMonth() + 1, 1))]);
  const reqs = (await wsBookings(w, addD(t0, -30), addD(t0, 365))).filter(b => b.status === 'solicitud');
  const L = today.filter(b => live(b) && b.status !== 'solicitud');
  v.innerHTML = `<s-stack gap="base">${kpis([kpi(WSL.k.eventsToday, L.length), kpi(WSL.k.pending, reqs.length), kpi(WSL.k.week, week.filter(b => live(b) && b.status !== 'solicitud').length), kpi(WSL.k.revMonth, money(month.filter(b => live(b) && b.status !== 'solicitud').reduce((t, b) => t + b.price_cents, 0)))])}
    ${reqs.length ? `<s-section heading="${WSL.t.requests}">${wsTable(w, reqs)}</s-section>` : ''}
    <s-section heading="${WSL.t.eventsT}">${miniList(L, b => `${fT(fromSql(b.start_utc))}–${fT(fromSql(b.end_utc))}`)}</s-section></s-stack>`;
}
async function weekView(w, v) {
  const from = S.wk ? new Date(S.wk + 'T00:00:00') : dStart(new Date());
  const list = (await wsBookings(w, from, addD(from, 7))).filter(live);
  const today = ymd(new Date());
  v.innerHTML = `<s-section><s-stack gap="base">${nav('wk', `${fD(from)} – ${fD(addD(from, 6))}`)}<div class="bd-cols bd-week">${Array.from({ length: 7 }, (_, i) => addD(from, i)).map(x => {
    const evs = list.filter(b => sameDay(fromSql(b.start_utc), x));
    return `<div class="bd-col${ymd(x) === today ? ' is-today' : ''}"><div class="bd-col-h"><s-text type="strong">${x.toLocaleDateString(T.loc, { weekday: 'short', day: 'numeric' })}</s-text><s-badge>${evs.length}</s-badge></div>
      ${evs.length ? evs.map(b => `<div class="bd-card${b.status === 'solicitud' ? ' is-req' : ''}"><div class="bd-card-t">${fT(fromSql(b.start_utc))}–${fT(fromSql(b.end_utc))}</div><s-text type="strong">${esc(b.staff_name)}</s-text><s-text color="subdued">${esc(b.customer_name)} · ${money(b.price_cents)}</s-text>${badge(b)}</div>`).join('') : `<p class="bd-empty">${WSL.t.noEvents}</p>`}</div>`;
  }).join('')}</div></s-stack></s-section>`;
}

// --- Lists, resources, clients, blocked dates (shared, worded per business)
async function listView(w, v) {
  const r = S.range || (S.range = { from: ymd(new Date()), to: ymd(addD(new Date(), 30)) });
  const list = await wsBookings(w, new Date(r.from + 'T00:00:00'), addD(new Date(r.to + 'T00:00:00'), 1));
  v.innerHTML = `<s-section><s-stack gap="base">
    <s-stack direction="inline" gap="base" alignItems="end"><s-date-field id="rf" label="${WSL.from}" value="${r.from}"></s-date-field><s-date-field id="rt" label="${WSL.to}" value="${r.to}"></s-date-field><s-button data-act="range">${WSL.apply}</s-button></s-stack>
    ${wsTable(w, list)}</s-stack></s-section>`;
}
async function resourcesView(w, v) {
  const d = wsData(w), e = S.edit, t0 = dStart(new Date()), now = new Date();
  let body;
  if (w === 'appt') {
    const today = await wsBookings(w, t0, addD(t0, 1));
    body = d.staff.length ? `<s-table><s-table-header-row><s-table-header listSlot="primary">${T.cols.name}</s-table-header><s-table-header listSlot="secondary">${WSL.t.schedSub}</s-table-header><s-table-header listSlot="inline">${WSL.today}</s-table-header><s-table-header></s-table-header></s-table-header-row><s-table-body>
      ${d.staff.map(p => { const hs = S.data.hours.filter(h => h.staff_id === p.id).sort((a, b) => a.dow - b.dow); return `<s-table-row><s-table-cell><s-stack gap="none"><s-text type="strong">${esc(p.name)}</s-text>${p.role ? `<s-text color="subdued">${esc(p.role)}</s-text>` : ''}</s-stack></s-table-cell>
        <s-table-cell>${hs.length ? hs.map(h => T.dow[h.dow].slice(0, 3)).join(', ') + ` · ${tLabel(hs[0].open_min)}–${tLabel(hs[0].close_min)}` : T.none}</s-table-cell>
        <s-table-cell><s-badge>${today.filter(b => b.staff_id === p.id && live(b)).length}</s-badge></s-table-cell><s-table-cell>${resActions(p)}</s-table-cell></s-table-row>`; }).join('')}
      </s-table-body></s-table>` : `<s-paragraph color="subdued">${T.res.empty}</s-paragraph>`;
  } else {
    const back = w === 'longterm' ? -800 : -90;
    const [list, blocks] = await Promise.all([wsBookings(w, addD(t0, back), addD(t0, w === 'longterm' ? 730 : 120)), api('/api/admin/blocks')]);
    body = statusTable(w, fleetStatus(d.staff, list.filter(b => live(b) && b.status !== 'solicitud'), blocks.blocks || [], now));
  }
  v.innerHTML = `<s-stack gap="base">${e ? withWs(w, () => resourceForm(e.item)) : ''}
    <s-section heading="${mLabel(w, 'resources')}"><s-stack gap="base"><s-stack direction="inline"><s-button data-act="edit-res">${WSL.addRes[w]}</s-button></s-stack>${body}</s-stack></s-section></s-stack>`;
  if (e) syncResForm();
}
async function clientsView(w, v) {
  const t0 = dStart(new Date()), now = new Date();
  const list = (await wsBookings(w, addD(t0, -365), addD(t0, 90))).filter(b => b.status !== 'cancelada');
  const map = new Map();
  list.forEach(b => {
    const key = (b.customer_email || b.customer_phone || b.customer_name || '').toLowerCase();
    const c = map.get(key) || { name: b.customer_name, phone: b.customer_phone, email: b.customer_email, visits: 0, spent: 0, last: null, next: null };
    const a = fromSql(b.start_utc);
    if (a <= now) { if (b.status !== 'no_show' && b.status !== 'solicitud') { c.visits++; c.spent += b.price_cents; } if (!c.last || a > c.last) c.last = a; }
    else if (b.status !== 'no_show' && (!c.next || a < c.next)) c.next = a;
    map.set(key, c);
  });
  const rows = [...map.values()].sort((a, b) => (b.last || 0) - (a.last || 0)), t = WSL.t;
  v.innerHTML = `<s-section heading="${mLabel(w, 'clients')} (${rows.length})"><s-stack gap="base">
    ${rows.length ? `<s-search-field id="cl-q" label="${t.search}" labelAccessibilityVisibility="exclusive" placeholder="${t.search}"></s-search-field>
    <s-table><s-table-header-row><s-table-header listSlot="primary">${WSL.cols.appt.who}</s-table-header><s-table-header listSlot="secondary">${t.contact}</s-table-header><s-table-header format="numeric">${t.visits}</s-table-header><s-table-header>${t.lastVisit}</s-table-header><s-table-header listSlot="inline">${t.nextVisit}</s-table-header><s-table-header format="currency">${t.spent}</s-table-header></s-table-header-row><s-table-body>
    ${rows.map(c => `<s-table-row data-q="${esc((c.name + ' ' + (c.phone || '') + ' ' + (c.email || '')).toLowerCase())}"><s-table-cell><s-text type="strong">${esc(c.name)}</s-text></s-table-cell><s-table-cell>${esc([c.phone, c.email].filter(Boolean).join(' · '))}</s-table-cell>
      <s-table-cell>${c.visits}</s-table-cell><s-table-cell>${c.last ? fD(c.last) : T.none}</s-table-cell><s-table-cell>${c.next ? `<s-badge tone="info">${fD(c.next)}</s-badge>` : T.none}</s-table-cell><s-table-cell>${money(c.spent)}</s-table-cell></s-table-row>`).join('')}
    </s-table-body></s-table>` : `<s-paragraph color="subdued">${t.clientsEmpty}</s-paragraph>`}</s-stack></s-section>`;
}
async function offView(w, v) {
  const d = wsData(w), ids = new Set(d.staff.map(r => r.id)), t = WSL.t, today = ymd(new Date());
  const list = ((await api('/api/admin/blocks')).blocks || []).filter(b => !b.staff_id || ids.has(b.staff_id));
  v.innerHTML = `<s-stack gap="base"><s-section heading="${t.offAdd}"><s-stack gap="base">
      <s-grid gridTemplateColumns="repeat(auto-fit, minmax(180px, 1fr))" gap="base">
        <s-select id="ob-who" label="${t.who}"><s-option value="">${t.allRes}</s-option>${d.staff.map(s => `<s-option value="${s.id}">${esc(s.name)}</s-option>`).join('')}</s-select>
        <s-date-field id="ob-from" label="${WSL.from}" value="${today}"></s-date-field><s-date-field id="ob-to" label="${WSL.to}" value="${today}"></s-date-field>
        <s-text-field id="ob-reason" label="${t.reason}" placeholder="${T.off.reasonPh}"></s-text-field>
      </s-grid><s-stack direction="inline"><s-button variant="primary" data-act="add-block">${t.offAdd}</s-button></s-stack></s-stack></s-section>
    <s-section heading="${mLabel(w, 'off')}">${list.length ? `<s-table><s-table-header-row><s-table-header listSlot="primary">${t.who}</s-table-header><s-table-header>${WSL.from}</s-table-header><s-table-header>${WSL.to}</s-table-header><s-table-header listSlot="secondary">${t.reason}</s-table-header><s-table-header></s-table-header></s-table-header-row><s-table-body>
      ${list.map(b => `<s-table-row><s-table-cell>${esc(b.staff_name || t.allRes)}</s-table-cell><s-table-cell>${fromSql(b.start_utc).toLocaleDateString(T.loc)}</s-table-cell><s-table-cell>${new Date(fromSql(b.end_utc) - 1).toLocaleDateString(T.loc)}</s-table-cell>
        <s-table-cell>${esc(b.reason || (b.source === 'ical' ? t.ical : ''))}</s-table-cell><s-table-cell>${b.source === 'ical' ? `<s-badge>iCal</s-badge>` : `<s-button variant="tertiary" tone="critical" data-act="del-block" data-id="${b.id}">${WSL.del}</s-button>`}</s-table-cell></s-table-row>`).join('')}
      </s-table-body></s-table>` : `<s-paragraph color="subdued">${t.offEmpty}</s-paragraph>`}</s-section></s-stack>`;
}

// ---------- choose the one business (first time, or to change it) ----------
function chooseBusiness(canCancel) {
  S.view = 'choose'; S.edit = null;
  $('#tabs').innerHTML = ''; $('#pa').hidden = true; $('#pa').style.display = 'none';
  const pg = $('#page'); if (pg) pg.setAttribute('heading', 'BookDock');
  const cur = bizType(), groups = {};
  for (const k of ORDER) (groups[GROUP[k]] = groups[GROUP[k]] || []).push(k);
  $('#view').innerHTML = `<s-section heading="${WSL.chooseTitle}"><s-stack gap="large">
    <s-paragraph color="subdued">${WSL.chooseText}</s-paragraph>
    ${canCancel ? `<s-banner tone="warning">${WSL.changeWarn}</s-banner>` : ''}
    ${Object.entries(groups).map(([g, ks]) => `<s-stack gap="small-200"><s-text type="strong">${WZ.groups[g]}</s-text>
      <s-grid gridTemplateColumns="repeat(auto-fill, minmax(230px, 1fr))" gap="base">
      ${ks.map(k => `<s-clickable data-act="biz-pick" data-k="${k}" border="base" borderRadius="base" padding="base" background="${k === cur ? 'subdued' : 'base'}">
        <s-stack direction="inline" gap="small-200" alignItems="start"><span class="bd-radio${k === cur ? ' is-on' : ''}" aria-hidden="true"></span>
        <s-stack gap="none"><s-text type="strong">${WZ.types[k][0]}</s-text><s-text color="subdued">${WZ.types[k][1]}</s-text></s-stack></s-stack></s-clickable>`).join('')}
      </s-grid></s-stack>`).join('')}
    ${canCancel ? `<s-stack direction="inline"><s-button data-act="biz-cancel">${WSL.cancel}</s-button></s-stack>` : ''}</s-stack></s-section>`;
}
async function pickBusiness(k) {
  const bt = WS_APPT.includes(k) ? 'appointments' : ['vehicles', 'equipment'].includes(k) ? 'rentals' : ['stays', 'longterm'].includes(k) ? 'stays' : 'venues';
  const r = await api('/api/admin/settings', { method: 'POST', body: JSON.stringify({ business_types: [k], business_type: bt, onboarded: true }) });
  if (!r.ok) return toast(T.failed, true);
  S.data.shop = { ...(S.data.shop || {}), business_types: JSON.stringify([k]), business_type: bt, onboarded: 1 };
  S.ws = null; S.day = S.occ = S.wk = null; S.range = null;
  const w = curWs(), d = wsData(w);
  if (!d.staff.length && !d.services.length) {   // nothing for this business yet: guided setup only for it
    startWizard(true); S.wiz.types = [k]; S.wiz.i = 1; renderWizard(); return;
  }
  S.view = WS_MENU[w][0]; toast(T.saved); render();
}

// ---------- events for the new screens ----------
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]'); if (!el) return;
  const a = el.dataset.act;
  const shift = (key, days) => { S.lastMove = null; const base = S[key] ? new Date(S[key] + 'T00:00:00') : dStart(new Date()); S[key] = days === 0 ? null : ymd(addD(base, days)); render(); };
  if (a === 'undo-move') { const m = S.lastMove; S.lastMove = null; if (m) moveBooking(m.b, m.staff, m.minute, true); return; }
  if (a === 'biz-pick') return pickBusiness(el.dataset.k);
  if (a === 'biz-change') return chooseBusiness(true);
  if (a === 'biz-cancel') { S.view = WS_MENU[curWs()][0]; return render(); }
  if (a === 'ws') { S.ws = el.dataset.k; try { localStorage.setItem('bd-ws:' + S.shop, S.ws); } catch (err) {} S.view = WS_MENU[S.ws][0]; S.edit = null; S.nb = null; window.scrollTo(0, 0); return render(); }
  if (a === 'day-prev') return shift('day', -1); if (a === 'day-next') return shift('day', 1); if (a === 'day-today') return shift('day', 0);
  if (a === 'occ-prev') return shift('occ', -14); if (a === 'occ-next') return shift('occ', 14); if (a === 'occ-today') return shift('occ', 0);
  if (a === 'wk-prev') return shift('wk', -7); if (a === 'wk-next') return shift('wk', 7); if (a === 'wk-today') return shift('wk', 0);
});
document.addEventListener('input', e => {
  if (e.target.id !== 'cl-q') return;
  const q = String(e.target.value || '').toLowerCase().trim();
  document.querySelectorAll('s-table-row[data-q]').forEach(r => { r.hidden = q && !r.dataset.q.includes(q); });
});

// Remember which business a new property belongs to (stays or long term) so it shows in the right place
const _saveRes = saveRes;
saveRes = async function (id) {
  const w = curWs();
  if (w === 'longterm' && !id && val('rs-kind') === 'property') {
    const name = val('rs-name'); if (!name) return toast(T.failed, true);
    const days = [0, 1, 2, 3, 4, 5, 6].filter(x => checked('rs-on-' + x)).map(dow => ({ dow, open_min: num('rs-o-' + dow), close_min: num('rs-c-' + dow) }));
    const r = await api('/api/admin/staff', { method: 'POST', body: JSON.stringify({ name, kind: 'property', details: { bedrooms: num('rs-bedrooms'), guests: num('rs-guests'), address: val('rs-address'), ws: 'longterm' }, hours: days }) });
    if (!r.ok) return toast(r.error === 'plan_limit' ? T.res.limit : T.failed, true);
    toast(T.saved); S.edit = null; return load();
  }
  return _saveRes(id);
};

// Styles for the switcher, schedule columns and occupancy calendar (mobile first)
document.head.insertAdjacentHTML('beforeend', `<style>
  .bd-ws{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;padding:2px 2px 10px;margin-bottom:6px;border-bottom:1px solid #e3e3e3}
  .bd-ws::-webkit-scrollbar{display:none}
  .bd-ws-btn{flex:0 0 auto;font:inherit;font-size:13px;font-weight:600;padding:8px 14px;border-radius:999px;border:1px solid #d4d4d4;background:#fff;color:#303030;cursor:pointer;white-space:nowrap}
  .bd-ws-btn:hover{background:#f3f3f3}
  .bd-ws-btn[aria-selected=true]{background:#0A0A0A;border-color:#0A0A0A;color:#fff}
  .bd-ws-btn:focus-visible{outline:2px solid #12A386;outline-offset:2px}
  .bd-menu{display:flex;gap:4px;align-items:center;overflow-x:auto;scrollbar-width:none;padding-bottom:12px}
  .bd-menu::-webkit-scrollbar{display:none}
  .bd-menu>*{flex:0 0 auto}
  .bd-cols{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:12px}
  .bd-col{background:#f7f7f7;border-radius:12px;padding:10px;min-height:120px}
  .bd-col.is-today{box-shadow:inset 0 0 0 2px #12A386}
  .bd-col-h{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px}
  .bd-card{background:#fff;border:1px solid #e3e3e3;border-left:4px solid #12A386;border-radius:10px;padding:8px 10px;margin-bottom:8px;display:flex;flex-direction:column;gap:4px}
  .bd-card.is-now{border-left-color:#0A0A0A;box-shadow:0 1px 4px rgba(0,0,0,.12)}
  .bd-card.is-req{border-left-color:#E8A317}
  .bd-card.is-dead{opacity:.55;border-left-color:#bbb}
  .bd-card-t{font-size:12px;font-weight:700;color:#12A386;font-variant-numeric:tabular-nums}
  .bd-empty{margin:8px 2px;color:#8a8a8a;font-size:13px}
  .bd-occ-wrap{overflow-x:auto;-webkit-overflow-scrolling:touch;border:1px solid #e3e3e3;border-radius:10px}
  .bd-occ-t{border-collapse:collapse;width:100%;min-width:640px;font-size:12px}
  .bd-occ-t th{font-weight:600;color:#616161;padding:6px 2px;text-align:center;min-width:30px;border-bottom:1px solid #e3e3e3}
  .bd-occ-t th span{display:block;font-size:10px;font-weight:500;opacity:.7}
  .bd-occ-t th.is-today{color:#12A386}.bd-occ-t th.is-we{background:#fafafa}
  .bd-occ-name{position:sticky;left:0;background:#fff;text-align:left!important;padding:6px 10px!important;min-width:130px;max-width:170px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;z-index:1;border-right:1px solid #e3e3e3}
  tbody .bd-occ-name{font-weight:600;color:#303030}
  .bd-occ{height:34px;border-bottom:1px solid #f0f0f0;border-left:1px solid #f5f5f5;padding:0 4px;white-space:nowrap;overflow:visible;font-weight:600;color:#fff;font-size:11px}
  .bd-occ.is-today{background:rgba(82,217,188,.12)}
  .bd-occ.is-bk{background:#12A386}.bd-occ.is-req{background:#E8A317}.bd-occ.is-bl{background:#c9c9c9;color:#555}
  .bd-occ.is-first{border-top-left-radius:8px;border-bottom-left-radius:8px}
  .bd-legend{display:flex;gap:14px;flex-wrap:wrap;margin-top:8px;font-size:12px;color:#616161}
  .bd-legend i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:5px;vertical-align:-1px}
  .bd-legend .is-bk{background:#12A386}.bd-legend .is-req{background:#E8A317}.bd-legend .is-bl{background:#c9c9c9}
  .bd-sched{max-height:720px;overflow:auto;border:1px solid #e3e3e3;border-radius:12px;background:#fff;-webkit-overflow-scrolling:touch}
  .bd-sched-head,.bd-sched-body{display:grid;grid-template-columns:70px repeat(var(--cols),minmax(150px,1fr));min-width:calc(70px + var(--cols) * 150px)}
  .bd-sched-head{position:sticky;top:0;z-index:5;background:#fff;border-bottom:1px solid #e3e3e3}
  .bd-sh{padding:8px 10px;border-left:1px solid #eee;display:flex;flex-direction:column;gap:1px;min-width:0}
  .bd-sh b{font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.bd-sh span{font-size:12px;color:#616161}
  .bd-sched-body{position:relative}
  .bd-tcol{position:sticky;left:0;z-index:4;background:#fff;border-right:1px solid #eee}
  .bd-tl{position:absolute;right:6px;transform:translateY(-50%);font-size:10.5px;color:#8a8a8a;white-space:nowrap;font-variant-numeric:tabular-nums}
  .bd-tl:first-child{transform:none}
  .bd-scol{position:relative;border-left:1px solid #eee;cursor:copy;background-image:repeating-linear-gradient(to bottom,#ececec 0 1px,transparent 1px var(--hr)),repeating-linear-gradient(to bottom,#f6f6f6 0 1px,transparent 1px var(--q))}
  .bd-off{position:absolute;left:0;right:0;background:repeating-linear-gradient(135deg,#f3f3f3 0 6px,#fafafa 6px 12px);pointer-events:none;font-size:11px;color:#8a8a8a;display:flex;align-items:center;justify-content:center}
  .bd-off.is-break{pointer-events:auto;cursor:default}
  .bd-ev{position:absolute;left:4px;right:4px;z-index:2;background:#E9FBF6;border:1px solid #9FE8D6;border-left:4px solid #12A386;border-radius:8px;padding:3px 7px;overflow:hidden;cursor:grab;display:flex;flex-direction:column;font-size:12px;line-height:1.25;touch-action:none;user-select:none;-webkit-user-select:none;transition:box-shadow .12s}
  .bd-ev:hover{box-shadow:0 2px 8px rgba(0,0,0,.12)}
  .bd-ev b{font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .bd-ev-t{font-weight:700;color:#0d7a64;font-size:11px;font-variant-numeric:tabular-nums;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .bd-ev-s{color:#4a4a4a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .bd-ev.st-llego,.bd-ev.st-en_servicio,.bd-ev.is-now{background:#0A0A0A;border-color:#0A0A0A;color:#fff}.bd-ev.st-llego .bd-ev-t,.bd-ev.st-en_servicio .bd-ev-t,.bd-ev.is-now .bd-ev-t{color:#52D9BC}.bd-ev.st-llego .bd-ev-s,.bd-ev.st-en_servicio .bd-ev-s,.bd-ev.is-now .bd-ev-s{color:#ddd}
  .bd-ev.st-completada{background:#f4f4f4;border-color:#ddd;border-left-color:#8a8a8a}.bd-ev.st-completada .bd-ev-t{color:#616161}
  .bd-ev.st-pendiente_deposito{background:#FFF6E5;border-color:#F5D08A;border-left-color:#E8A317}.bd-ev.st-pendiente_deposito .bd-ev-t{color:#9a6a00}
  .bd-ev.is-dead{opacity:.45;text-decoration:line-through;cursor:default}
  .bd-ev.is-sel{outline:2px solid #12A386;outline-offset:1px}
  .bd-ev.is-drag{z-index:10;cursor:grabbing;box-shadow:0 10px 24px rgba(0,0,0,.25);transform:scale(1.03);opacity:.95;transition:none}
  .bd-ev:focus-visible{outline:2px solid #12A386;outline-offset:2px}
  .bd-now{position:absolute;left:70px;right:0;height:0;border-top:2px solid #E5484D;z-index:3;pointer-events:none}
  .bd-now span{position:absolute;left:-66px;top:-9px;background:#E5484D;color:#fff;font-size:10px;font-weight:700;padding:1px 4px;border-radius:4px}
  #bd-detail:empty{display:none}
  .bd-blk{position:absolute;left:4px;right:4px;z-index:2;background:repeating-linear-gradient(135deg,#e7e7e7 0 6px,#f1f1f1 6px 12px);border:1px dashed #b5b5b5;border-radius:8px;font-size:11.5px;color:#4a4a4a;display:flex;align-items:flex-start;justify-content:space-between;padding:3px 4px 3px 8px;overflow:hidden;cursor:default}
  .bd-blk span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:600}
  .bd-blk-x{border:0;background:#fff;border-radius:6px;width:20px;height:20px;line-height:18px;font-size:15px;color:#616161;cursor:pointer;flex:0 0 auto;padding:0}
  .bd-blk-x:hover{color:#B42318}
  .bd-slotmenu{position:absolute;left:6px;right:6px;z-index:20;background:#fff;border:1px solid #d9d9d9;border-radius:12px;box-shadow:0 12px 28px rgba(0,0,0,.18);padding:10px;display:flex;flex-direction:column;gap:6px;min-width:190px;cursor:default}
  .bd-sm-h{font-size:12px;font-weight:700;color:#616161}
  .bd-sm-l{font-size:11px;font-weight:700;color:#8a8a8a;text-transform:uppercase;letter-spacing:.05em;margin-top:4px}
  .bd-slotmenu button{font:inherit;font-size:13px;font-weight:600;border:1px solid #d4d4d4;background:#fff;border-radius:8px;padding:7px 8px;cursor:pointer;color:#303030}
  .bd-slotmenu button:hover{background:#f4f4f4}
  .bd-slotmenu .bd-sm-p{background:#12A386;border-color:#12A386;color:#fff}
  .bd-sm-row{display:grid;grid-template-columns:repeat(2,1fr);gap:6px}
  .bd-sm-in{font:inherit;font-size:13px;border:1px solid #d4d4d4;border-radius:8px;padding:7px 8px;width:100%;box-sizing:border-box}
  .bd-link-out{width:100%;box-sizing:border-box;margin-top:8px;font:inherit;font-size:12px;padding:8px 10px;border:1px solid #d4d4d4;border-radius:8px;background:#f7f7f7;color:#303030}
  .bd-occ.is-free{cursor:copy}.bd-occ.is-free:hover{background:rgba(82,217,188,.18)}.bd-occ[data-bk]{cursor:pointer}
  .bd-undo{display:flex;align-items:center;justify-content:space-between;gap:12px;background:#0A0A0A;color:#fff;border-radius:10px;padding:8px 8px 8px 14px;font-size:13px}
  .bd-undo button{font:inherit;font-weight:700;color:#52D9BC;background:transparent;border:1px solid #52D9BC;border-radius:8px;padding:6px 12px;cursor:pointer}
  .bd-radio{flex:0 0 auto;width:18px;height:18px;border-radius:50%;border:2px solid #8a8a8a;margin-top:2px;box-sizing:border-box;background:#fff}
  .bd-radio.is-on{border:6px solid #0A0A0A}
  @media (max-width:600px){.bd-cols{grid-template-columns:1fr}.bd-kpi{font-size:20px}.bd-sched-head,.bd-sched-body{grid-template-columns:54px repeat(var(--cols),minmax(140px,1fr));min-width:calc(54px + var(--cols) * 140px)}.bd-now{left:54px}.bd-now span{left:-52px}.bd-tl{font-size:9.5px;right:4px}.bd-sched{max-height:70vh}}
</style>`);

// ---------- Mobile smoothness (v9) ----------
// 1) Short cache for bookings so switching tabs doesn't refetch the same data. Any write clears it.
(function () {
  const C = new Map(), TTL = 30000;
  const _api = api;
  api = async function (path, opts = {}) {
    if (opts.method && opts.method !== 'GET') C.clear();
    return _api(path, opts);
  };
  const _bookings = bookings;
  bookings = async function (from, to) {
    const k = sqlDate(from) + '|' + sqlDate(to), hit = C.get(k);
    if (hit && Date.now() - hit.t < TTL) return hit.p.then(l => l.map(b => ({ ...b })));
    const p = _bookings(from, to).catch(e => { C.delete(k); throw e; });
    C.set(k, { t: Date.now(), p });
    return p.then(l => l.map(b => ({ ...b })));
  };
  // Refresh in the background when the merchant comes back to the app
  document.addEventListener('visibilitychange', () => { if (!document.hidden) C.clear(); });
})();

// 2) No blank flash: keep the current screen until the new one is ready. Spinner only if it takes > 350 ms.
(function () {
  const _r = render;
  render = async function () {
    const v = $('#view'), had = !!(v && v.firstElementChild) && !S.quiet;
    let timer = null;
    if (had) {
      v.style.minHeight = v.offsetHeight + 'px'; v.classList.add('bd-busy'); S.quiet = true;
      timer = setTimeout(() => { if (v.classList.contains('bd-busy')) loadingView(); }, 350);
    }
    try { return await _r(); }
    finally {
      clearTimeout(timer);
      v.classList.remove('bd-busy');
      requestAnimationFrame(() => { v.style.minHeight = ''; });
    }
  };
})();

// 3) Tabs on top that always fit: the ones that fit stay visible, the rest go to "More". The open tab is always shown.
(function () {
  const MORE = LANG === 'es' ? 'Más' : 'More';
  const _rt = renderTabs;
  const ICO_P = {
    home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    today: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    list: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    bookings: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    timeline: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M9 4v16M15 4v16"/>',
    occupancy: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M9 4v16M15 4v16"/>',
    week: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M9 4v16M15 4v16"/>',
    offers: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
    resources: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 20a6 6 0 0 0-3-5.2"/>',
    clients: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    off: '<circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/>',
    calendars: '<path d="M4 12a8 8 0 0 1 14-5.3L20 9M20 4v5h-5M20 12a8 8 0 0 1-14 5.3L4 15M4 20v-5h5"/>',
    settings: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
    requests: '<path d="M3 13l3-8h12l3 8v6H3zM3 13h5l1 3h6l1-3h5"/>',
    leases: '<path d="M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h7"/>'
  };
  const ico = k => ICO_P[k] ? `<svg class="bd-ico" width="15" height="15" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${ICO_P[k]}</svg>` : '';
  renderTabs = function () {
    _rt();
    const host = $('#tabs');
    if (!host.querySelector('.bd-menu')) return;
    const w = curWs();
    host.innerHTML = `<div class="bd-tabs" role="tablist" aria-label="BookDock">${WS_MENU[w].map(k => `<button type="button" role="tab" class="bd-tab" data-act="tab" data-k="${k}" aria-selected="${S.view === k}">${ico(k)}<span>${esc(mLabel(w, k))}</span></button>`).join('')}<div class="bd-more" hidden><button type="button" class="bd-tab bd-more-btn" data-more aria-haspopup="menu" aria-expanded="false">${MORE}<svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><path d="M2 3.5l3 3 3-3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button><div class="bd-more-menu" role="menu" hidden></div></div><button type="button" class="bd-tab bd-lang" data-lang aria-label="Language · Idioma" title="Language · Idioma"><span class="${LANG === 'en' ? 'on' : ''}">EN</span><span class="${LANG === 'es' ? 'on' : ''}">ES</span></button></div>`;
    fitTabs();
  };
  function fitTabs() {
    const bar = document.querySelector('#tabs .bd-tabs'); if (!bar) return;
    const tabs = [...bar.querySelectorAll('.bd-tab[data-k]')], more = bar.querySelector('.bd-more'), btn = more.querySelector('.bd-more-btn'), menu = more.querySelector('.bd-more-menu');
    tabs.forEach(t => { t.hidden = false; }); more.hidden = true; menu.hidden = true; menu.innerHTML = ''; btn.setAttribute('aria-expanded', 'false');
    const edge = () => bar.getBoundingClientRect().right - 4;
    const fits = () => [...bar.children].filter(c => !c.hidden).every(c => c.getBoundingClientRect().right <= edge() + 0.5);
    if (fits()) return;
    more.hidden = false;
    const active = tabs.find(t => t.getAttribute('aria-selected') === 'true'), out = [];
    for (let i = tabs.length - 1; i >= 0 && !fits(); i--) { if (tabs[i] === active) continue; tabs[i].hidden = true; out.unshift(tabs[i]); }
    menu.innerHTML = out.map(t => `<button type="button" role="menuitem" class="bd-more-item" data-act="tab" data-k="${t.dataset.k}">${t.innerHTML}</button>`).join('');
  }
  let raf = 0;
  const refit = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(fitTabs); };
  window.addEventListener('resize', refit);
  if (window.ResizeObserver) new ResizeObserver(refit).observe(document.documentElement);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(refit);
  const close = () => document.querySelectorAll('#tabs .bd-more-menu').forEach(m => { m.hidden = true; const b = m.previousElementSibling; if (b) b.setAttribute('aria-expanded', 'false'); });
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-more]');
    if (b) { const m = b.nextElementSibling, open = m.hidden; close(); m.hidden = !open; b.setAttribute('aria-expanded', String(open)); if (open) { const f = m.querySelector('button'); if (f) f.focus(); } return; }
    if (!e.target.closest('.bd-more-menu')) close();
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  // EN / ES switch, remembered on this device. The whole panel reloads in the new language.
  document.addEventListener('click', e => {
    if (!e.target.closest('[data-lang]')) return;
    try { localStorage.setItem('bd-lang', LANG === 'es' ? 'en' : 'es'); } catch (err) {}
    const u = new URL(location.href); u.searchParams.delete('lang'); location.replace(u.toString());
  });
})();

// 4) Customer notifications, free: each business sends from its OWN email (app password), and can always
//    message customers from its own phone (WhatsApp, text or email) with one tap. wa.me links are free: no WhatsApp Business API. BookDock never sends from a shared account.
(function () {
  const es = LANG === 'es';
  const P = [
    ['gmail', 'Gmail / Google Workspace', 'https://myaccount.google.com/apppasswords', es ? 'Activa la verificación en 2 pasos y crea una contraseña de aplicación.' : 'Turn on 2-Step Verification and create an app password.'],
    ['yahoo', 'Yahoo', 'https://login.yahoo.com/account/security', es ? 'En Seguridad, genera una contraseña de aplicación.' : 'In Security, generate an app password.'],
    ['icloud', 'iCloud', 'https://account.apple.com', es ? 'En Inicio de sesión y seguridad › Contraseñas de apps.' : 'In Sign-In and Security › App-Specific Passwords.'],
    ['zoho', 'Zoho Mail', 'https://accounts.zoho.com/home#security/app_password', es ? 'Crea una contraseña de aplicación en Seguridad.' : 'Create an app password in Security.'],
    ['godaddy', 'GoDaddy (Microsoft 365 no)', '', es ? 'Usa la contraseña de tu buzón de GoDaddy.' : 'Use your GoDaddy mailbox password.'],
    ['outlook', 'Outlook / Hotmail', 'https://account.microsoft.com/security', es ? 'Crea una contraseña de aplicación. Algunas cuentas de Microsoft ya no lo permiten.' : 'Create an app password. Some Microsoft accounts no longer allow it.'],
    ['custom', es ? 'Otro (servidor SMTP)' : 'Other (SMTP server)', '', es ? 'Pide a tu proveedor el servidor SMTP y el puerto (465 o 587).' : 'Ask your provider for the SMTP server and port (465 or 587).']
  ];
  const L = es ? {
    h: 'Avisos a tus clientes', intro: 'Las confirmaciones y los recordatorios salen desde tu propio email, gratis. Las respuestas de tus clientes te llegan a ti.',
    on: 'Enviando desde', bad: 'La contraseña de tu email dejó de funcionar. Vuelve a conectarlo para que salgan los avisos.',
    prov: 'Tu email es de', email: 'Tu email', pass: 'Contraseña de aplicación', passHelp: 'No es tu contraseña normal. Se guarda cifrada.', how: 'Cómo crearla',
    host: 'Servidor SMTP', port: 'Puerto', connect: 'Conectar y enviar prueba', change: 'Cambiar', off: 'Desconectar', testing: 'Probando…',
    ok: 'Conectado. Te enviamos un email de prueba.', offDone: 'Email desconectado.',
    err: { auth: 'El email o la contraseña de aplicación no es correcta.', connect: 'No pudimos conectar con el servidor de email.', smtp: 'El servidor de email rechazó el envío.', input: 'Revisa el email y la contraseña.', server: 'Revisa el servidor y el puerto.', nokey: 'El envío de emails todavía no está activo en BookDock.' },
    none: 'Sin email conectado tus clientes no reciben avisos automáticos, pero puedes escribirles desde cada reserva por WhatsApp, texto o email.'
  } : {
    h: 'Customer notifications', intro: 'Confirmations and reminders are sent from your own email, for free. Customer replies come to you.',
    on: 'Sending from', bad: 'Your email password stopped working. Reconnect it so notifications go out.',
    prov: 'Your email is with', email: 'Your email', pass: 'App password', passHelp: 'Not your normal password. Stored encrypted.', how: 'How to create it',
    host: 'SMTP server', port: 'Port', connect: 'Connect and send a test', change: 'Change', off: 'Disconnect', testing: 'Testing…',
    ok: 'Connected. We sent you a test email.', offDone: 'Email disconnected.',
    err: { auth: 'The email or app password is not correct.', connect: "We couldn't reach the email server.", smtp: 'The email server refused to send.', input: 'Check the email and password.', server: 'Check the server and port.', nokey: 'Email sending is not active in BookDock yet.' },
    none: 'Without a connected email your customers get no automatic notifications, but you can message them from each booking by WhatsApp, text or email.'
  };
  let editing = false;
  const sh = () => (S.data && S.data.shop) || {};
  function section() {
    const s = sh(), cur = P.find(x => x[0] === (s.smtp_provider || 'gmail')) || P[0];
    if (s.smtp_email && !editing) return `<s-section heading="${L.h}" id="bd-notify"><s-stack gap="base">
      ${s.smtp_status === 'auth' ? `<s-banner tone="critical">${L.bad}</s-banner>` : ''}
      <s-stack direction="inline" gap="small-200" alignItems="center"><s-badge tone="${s.smtp_status === 'auth' ? 'critical' : 'success'}">${s.smtp_status === 'auth' ? '!' : '✓'}</s-badge><s-text>${L.on} <b>${esc(s.smtp_email)}</b></s-text></s-stack>
      <s-paragraph color="subdued">${L.intro}</s-paragraph>
      <s-stack direction="inline" gap="small-200"><s-button data-act="nt-edit">${L.change}</s-button><s-button tone="critical" variant="tertiary" data-act="nt-off">${L.off}</s-button></s-stack></s-stack></s-section>`;
    return `<s-section heading="${L.h}" id="bd-notify"><s-stack gap="base">
      <s-paragraph color="subdued">${L.intro}</s-paragraph>
      <s-select id="nt-prov" label="${L.prov}">${P.map(x => `<s-option value="${x[0]}" ${x[0] === cur[0] ? 'selected' : ''}>${esc(x[1])}</s-option>`).join('')}</s-select>
      <div id="nt-help">${help(cur[0])}</div>
      <div id="nt-srv" ${cur[0] === 'custom' ? '' : 'hidden'}><s-stack direction="inline" gap="base"><s-text-field id="nt-host" label="${L.host}" placeholder="smtp.example.com"></s-text-field><s-select id="nt-port" label="${L.port}"><s-option value="465">465</s-option><s-option value="587">587</s-option></s-select></s-stack></div>
      <s-email-field id="nt-email" label="${L.email}" value="${esc(s.smtp_email || '')}"></s-email-field>
      <s-password-field id="nt-pass" label="${L.pass}" details="${L.passHelp}" autocomplete="off"></s-password-field>
      <div id="nt-msg"></div>
      <s-stack direction="inline" gap="small-200"><s-button variant="primary" data-act="nt-connect">${L.connect}</s-button></s-stack>
      ${s.smtp_email ? '' : `<s-paragraph color="subdued">${L.none}</s-paragraph>`}</s-stack></s-section>`;
  }
  function help(k) {
    const x = P.find(y => y[0] === k) || P[0];
    return `<s-text color="subdued">${esc(x[3])}${x[2] ? ` <s-link href="${x[2]}" target="_blank">${L.how}</s-link>` : ''}</s-text>`;
  }
  function inject() {
    const v = $('#view'); if (!v) return;
    const old = document.getElementById('bd-notify');
    if (old) { old.outerHTML = section(); return; }
    const stack = v.querySelector('s-stack'); if (!stack) return;
    if (stack.firstElementChild) stack.firstElementChild.insertAdjacentHTML('afterend', section()); else stack.insertAdjacentHTML('afterbegin', section());
  }
  const _r = render;
  render = async function () { const out = await _r(); if (S.view === 'settings') inject(); else editing = false; return out; };
  const val = id => { const el = document.getElementById(id); return el ? String(el.value || '').trim() : ''; };
  document.addEventListener('change', e => {
    if (e.target.id !== 'nt-prov') return;
    const k = e.target.value; document.getElementById('nt-help').innerHTML = help(k);
    document.getElementById('nt-srv').hidden = k !== 'custom';
  });
  document.addEventListener('click', async e => {
    const el = e.target.closest('[data-act^="nt-"]'); if (!el) return;
    const a = el.dataset.act;
    if (a === 'nt-edit') { editing = true; return inject(); }
    if (a === 'nt-off') {
      const r = await api('/api/admin/email', { method: 'DELETE' });
      if (r.ok) Object.assign(sh(), { smtp_email: null, smtp_provider: null, smtp_status: null });
      toast(r.ok ? L.offDone : T.failed, !r.ok); editing = false; return inject();
    }
    if (a === 'nt-connect') {
      const msg = document.getElementById('nt-msg'), body = { provider: val('nt-prov') || 'gmail', email: val('nt-email'), password: val('nt-pass') };
      if (body.provider === 'custom') { body.host = val('nt-host'); body.port = +(val('nt-port') || 465); }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email) || !body.password) { msg.innerHTML = `<s-banner tone="critical">${L.err.input}</s-banner>`; return; }
      el.setAttribute('loading', ''); el.setAttribute('disabled', ''); msg.innerHTML = `<s-text color="subdued">${L.testing}</s-text>`;
      const r = await api('/api/admin/email', { method: 'POST', body: JSON.stringify(body) });
      el.removeAttribute('loading'); el.removeAttribute('disabled');
      if (!r.ok) { msg.innerHTML = `<s-banner tone="critical">${L.err[r.error] || T.failed}</s-banner>`; return; }
      Object.assign(sh(), { smtp_email: r.email, smtp_provider: body.provider, smtp_status: 'ok' });
      editing = false; toast(L.ok); inject();
    }
  });

  // One-tap messages from the business's phone, in every booking detail.
  const M = es ? { wa: 'WhatsApp', sms: 'Texto', mail: 'Email', title: 'Escribirle', word: { appt: 'cita' }, other: 'reserva',
    text: (n, biz, word, svc, when, link) => `Hola ${n}, te escribimos de ${biz}. Tu ${word} de ${svc} es el ${when}.${link ? ` Para confirmar, cambiar o cancelar: ${link}` : ''}` }
    : { wa: 'WhatsApp', sms: 'Text', mail: 'Email', title: 'Message', word: { appt: 'appointment' }, other: 'booking',
    text: (n, biz, word, svc, when, link) => `Hi ${n}, this is ${biz}. Your ${word} for ${svc} is on ${when}.${link ? ` To confirm, change or cancel: ${link}` : ''}` };
  const digits = p => { let d = String(p || '').replace(/\D/g, ''); if (d.length === 10) d = '1' + d; return d.length >= 11 ? d : ''; };
  const _sd = showDetail;
  showDetail = function (b) {
    _sd(b);
    const el = document.getElementById('bd-detail'); if (!el || !b) return;
    const box = el.querySelector('s-stack'); if (!box) return;
    const ph = digits(b.customer_phone), em = b.customer_email;
    if (!ph && !em) return;
    box.insertAdjacentHTML('beforeend', `<s-stack direction="inline" gap="small-200" alignItems="center" id="bd-msg-${b.id}"><s-text color="subdued">${M.title}:</s-text>
      ${ph ? `<s-button data-msg="wa" disabled>${M.wa}</s-button><s-button data-msg="sms" disabled>${M.sms}</s-button>` : ''}${em ? `<s-button data-msg="mail" disabled>${M.mail}</s-button>` : ''}</s-stack>`);
    const row = document.getElementById('bd-msg-' + b.id);
    const fill = link => {
      const a = fromSql(b.start_utc), biz = sh().name || bizName() || 'BookDock', word = M.word[curWs()] || M.other;
      const t = M.text(b.customer_name || '', biz, word, b.service_name || '', `${fD(a)}, ${fT(a)}`, link);
      const set = (k, href) => { const x = row.querySelector(`[data-msg="${k}"]`); if (x) { x.setAttribute('href', href); x.setAttribute('target', '_blank'); x.removeAttribute('disabled'); } };
      if (ph) { set('wa', `https://wa.me/${ph}?text=${encodeURIComponent(t)}`); set('sms', `sms:+${ph}?&body=${encodeURIComponent(t)}`); }
      if (em) set('mail', `mailto:${encodeURIComponent(em)}?subject=${encodeURIComponent(biz)}&body=${encodeURIComponent(t)}`);
    };
    api('/api/admin/bookings/link?id=' + encodeURIComponent(b.id)).then(r => fill(r && r.ok ? r.url : '')).catch(() => fill(''));
  };
})();

// 5) Home: first tab for every business. Greeting, numbers, what's next, quick actions and a setup checklist.
(function () {
  const es = LANG === 'es';
  const H = es ? {
    tab: 'Inicio', morning: 'Buenos días', afternoon: 'Buenas tardes', evening: 'Buenas noches',
    kToday: { appt: 'Citas hoy', other: 'Reservas hoy' }, kWeek: 'Próximos 7 días', kMonth: 'Ingresos del mes', kReq: 'Solicitudes por revisar', kConf: 'Confirmadas por el cliente',
    next: 'Lo próximo', nextEmpty: 'No hay reservas próximas. Cuando tus clientes reserven en tu tienda, salen aquí.', seeAll: 'Ver todas',
    quick: 'Accesos rápidos', store: 'Abrir mi tienda', notify: 'Avisos a clientes', cal: 'Calendarios',
    setup: 'Deja tu cuenta lista', of: (a, b) => `${a} de ${b} listos`, go: 'Hacer',
    steps: { offers: 'Añade tus servicios o tarifas', resources: 'Añade tu equipo o tus recursos', block: 'Pon las reservas en tu tienda', email: 'Conecta tu email para los avisos (gratis)', calendars: 'Conecta tu calendario' },
    done: 'Listo', today: 'hoy', tomorrow: 'mañana'
  } : {
    tab: 'Home', morning: 'Good morning', afternoon: 'Good afternoon', evening: 'Good evening',
    kToday: { appt: 'Appointments today', other: 'Bookings today' }, kWeek: 'Next 7 days', kMonth: 'Revenue this month', kReq: 'Requests to review', kConf: 'Confirmed by clients',
    next: 'Coming up', nextEmpty: 'No upcoming bookings. When customers book on your store, they show up here.', seeAll: 'See all',
    quick: 'Quick actions', store: 'Open my store', notify: 'Customer notifications', cal: 'Calendars',
    setup: 'Get your account ready', of: (a, b) => `${a} of ${b} done`, go: 'Do it',
    steps: { offers: 'Add your services or rates', resources: 'Add your team or resources', block: 'Show bookings on your store', email: 'Connect your email for notifications (free)', calendars: 'Connect your calendar' },
    done: 'Done', today: 'today', tomorrow: 'tomorrow'
  };
  // Home first in every business menu
  Object.keys(WS_MENU).forEach(w => { if (!WS_MENU[w].includes('home')) WS_MENU[w].unshift('home'); });
  WSL.menu.common.home = H.tab;
  if (T.tabs) T.tabs.home = H.tab;

  const storeUrl = () => 'https://' + S.shop;
  const editorUrl = () => `https://admin.shopify.com/store/${S.shop.replace('.myshopify.com', '')}/themes/current/editor?template=index&addAppBlockId=${CLIENT_ID}/booking&target=newAppsSection`;
  const blockKey = () => 'bd-block:' + S.shop;
  const blockDone = () => { try { return localStorage.getItem(blockKey()) === '1'; } catch (e) { return false; } };

  VIEWS.home = async (w, v) => {
    const d = wsData(w), sh = S.data.shop || {}, now = new Date(), t0 = dStart(now);
    const m0 = new Date(now.getFullYear(), now.getMonth(), 1), m1 = new Date(now.getFullYear(), now.getMonth() + 1, 1);
    const [upc, month] = await Promise.all([wsBookings(w, t0, addD(t0, 60)), wsBookings(w, m0, m1)]);
    const L = upc.filter(live), soon = L.filter(b => fromSql(b.end_utc) >= now).sort((a, b) => fromSql(a.start_utc) - fromSql(b.start_utc));
    const todayN = L.filter(b => { const a = fromSql(b.start_utc); return a >= t0 && a < addD(t0, 1); }).length;
    const weekN = L.filter(b => { const a = fromSql(b.start_utc); return a >= t0 && a < addD(t0, 7) && b.status !== 'solicitud'; }).length;
    const reqN = L.filter(b => b.status === 'solicitud').length;
    const confN = L.filter(b => b.confirmed_at && fromSql(b.start_utc) >= now).length;
    const rev = month.filter(b => live(b) && b.status !== 'solicitud').reduce((s, b) => s + (b.price_cents || 0), 0);
    const hr = now.getHours(), hi = hr < 12 ? H.morning : hr < 18 ? H.afternoon : H.evening;
    const name = sh.name || bizName() || 'BookDock';
    const dayLabel = a => { const x = dStart(a); return x.getTime() === t0.getTime() ? H.today : x.getTime() === addD(t0, 1).getTime() ? H.tomorrow : fD(a); };
    const listTab = WS_MENU[w].includes('list') ? 'list' : WS_MENU[w].includes('requests') ? 'requests' : WS_MENU[w][1];

    const steps = [
      ['offers', d.services.length > 0, `data-act="tab" data-k="offers"`],
      ['resources', d.staff.length > 0, `data-act="tab" data-k="resources"`],
      ['block', blockDone() || L.length > 0, `data-act="home-block" href="${editorUrl()}" target="_top"`],
      ['email', !!sh.smtp_email, `data-act="tab" data-k="settings"`],
      ['calendars', d.staff.some(r => r.ical_import_url), `data-act="tab" data-k="calendars"`]
    ];
    const doneN = steps.filter(x => x[1]).length;

    v.innerHTML = `<s-stack gap="base">
      <s-section><s-stack gap="small-200"><s-heading>${esc(hi)}, ${esc(name)}</s-heading>
        <s-text color="subdued">${now.toLocaleDateString(T.loc, { weekday: 'long', month: 'long', day: 'numeric' })} · ${esc(bizName())}</s-text></s-stack></s-section>
      ${kpis([kpi(H.kToday[w] || H.kToday.other, todayN), kpi(H.kWeek, weekN), kpi(H.kMonth, money(rev)), reqN ? kpi(H.kReq, reqN) : kpi(H.kConf, confN)])}
      ${doneN < steps.length ? `<s-section heading="${H.setup}"><s-stack gap="small-200">
        <div class="bd-prog" role="progressbar" aria-valuemin="0" aria-valuemax="${steps.length}" aria-valuenow="${doneN}"><i style="width:${Math.round(doneN / steps.length * 100)}%"></i></div>
        <s-text color="subdued">${H.of(doneN, steps.length)}</s-text>
        ${steps.map(([k, ok, act]) => `<div class="bd-step${ok ? ' is-done' : ''}"><span class="bd-check" aria-hidden="true">${ok ? '✓' : ''}</span><span class="bd-step-t">${H.steps[k]}</span>${ok ? `<s-text color="subdued">${H.done}</s-text>` : `<s-button ${act}>${H.go}</s-button>`}</div>`).join('')}
      </s-stack></s-section>` : ''}
      <s-section heading="${H.next}"><s-stack gap="small-200">
        ${soon.length ? soon.slice(0, 6).map(b => { const a = fromSql(b.start_utc); return `<button type="button" class="bd-up" data-act="tab" data-k="${listTab}">
          <span class="bd-up-when"><b>${esc(dayLabel(a))}</b><span>${fT(a)}</span></span>
          <span class="bd-up-main"><b>${esc(b.customer_name || '')}</b><span>${esc(b.service_name || '')}${b.staff_name ? ' · ' + esc(b.staff_name) : ''}</span></span>
          ${b.status === 'solicitud' ? '<span class="bd-up-tag is-req">!</span>' : b.confirmed_at ? '<span class="bd-up-tag">✓</span>' : ''}</button>`; }).join('')
          : `<s-paragraph color="subdued">${H.nextEmpty}</s-paragraph>`}
        ${soon.length ? `<s-stack direction="inline"><s-button variant="tertiary" data-act="tab" data-k="${listTab}">${H.seeAll}</s-button></s-stack>` : ''}
      </s-stack></s-section>
      <s-section heading="${H.quick}"><s-stack direction="inline" gap="small-200">
        <s-button variant="primary" icon="plus" data-act="new-booking">${esc(WSL.pa[w] || T.newBooking)}</s-button>
        <s-button icon="store" href="${storeUrl()}" target="_blank">${H.store}</s-button>
        <s-button icon="email" data-act="tab" data-k="settings">${H.notify}</s-button>
        <s-button icon="calendar" data-act="tab" data-k="calendars">${H.cal}</s-button>
      </s-stack></s-section>
    </s-stack>`;
  };
  document.addEventListener('click', e => { if (e.target.closest('[data-act="home-block"]')) { try { localStorage.setItem(blockKey(), '1'); } catch (err) {} } });
})();

// 6) Payments in every booking: what is paid and what is due, plus a Shopify payment link (online)
//    that BookDock can email from the merchant's own store, or that they share by WhatsApp / text.
(function () {
  const es = LANG === 'es';
  const P = es ? {
    paid: 'Pagada', partly: (p, d) => `Pagó ${p} · falta ${d}`, due: d => `Por cobrar ${d}`,
    link: 'Crear link de pago', send: 'Enviar link por email', sending: 'Creando…', copy: 'Copiar', wa: 'WhatsApp', sms: 'Texto',
    made: 'Link de pago listo. El cliente paga en línea y la reserva se marca pagada sola.', sent: 'Shopify le envió el link por email desde tu tienda.', copied: 'Link copiado',
    msg: (n, biz, l) => `Hola ${n}, aquí tienes el link para pagar tu reserva en ${biz}: ${l}`,
    err: { token: 'Vuelve a abrir BookDock e inténtalo otra vez.', permission: 'Tu usuario no tiene permiso para crear pedidos preliminares (draft orders) en Shopify.', email: 'Este cliente no tiene un email válido.', amount: 'No hay nada por cobrar.', shopify: 'Shopify no pudo crear el link. Si acabas de actualizar BookDock, acepta los permisos nuevos y prueba otra vez.' },
    pos: 'En la caja, cóbralo desde el botón de BookDock en el POS.'
  } : {
    paid: 'Paid', partly: (p, d) => `Paid ${p} · ${d} left`, due: d => `${d} to collect`,
    link: 'Create payment link', send: 'Email payment link', sending: 'Creating…', copy: 'Copy', wa: 'WhatsApp', sms: 'Text',
    made: 'Payment link ready. The customer pays online and the booking is marked paid automatically.', sent: 'Shopify emailed the link from your store.', copied: 'Link copied',
    msg: (n, biz, l) => `Hi ${n}, here is the link to pay for your booking at ${biz}: ${l}`,
    err: { token: 'Reopen BookDock and try again.', permission: "Your user can't create draft orders in Shopify.", email: "This customer doesn't have a valid email.", amount: 'There is nothing to collect.', shopify: "Shopify couldn't create the link. If you just updated BookDock, approve the new permissions and try again." },
    pos: 'At the counter, charge it from the BookDock tile in POS.'
  };
  const digits = p => { let d = String(p || '').replace(/\D/g, ''); if (d.length === 10) d = '1' + d; return d.length >= 11 ? d : ''; };
  const _sd = showDetail;
  showDetail = function (b) {
    _sd(b);
    const el = document.getElementById('bd-detail'); if (!el || !b) return;
    const box = el.querySelector('s-stack'); if (!box || !b.price_cents) return;
    const paid = b.paid_cents || 0, due = Math.max(0, b.price_cents - paid);
    box.insertAdjacentHTML('beforeend', `<div class="bd-pay" id="bd-pay-${b.id}">
      <s-stack direction="inline" gap="small-200" alignItems="center"><s-badge tone="${due ? (paid ? 'info' : 'warning') : 'success'}">${due ? (paid ? P.partly(money(paid), money(due)) : P.due(money(due))) : '✓ ' + P.paid}</s-badge></s-stack>
      ${due ? `<s-stack direction="inline" gap="small-200"><s-button icon="link" data-pay="make" data-id="${b.id}">${P.link}</s-button>${b.customer_email ? `<s-button icon="email" data-pay="send" data-id="${b.id}">${P.send}</s-button>` : ''}</s-stack>
      <div class="bd-pay-out"></div><s-text color="subdued">${P.pos}</s-text>` : ''}</div>`);
    el._bk = b;
  };
  document.addEventListener('click', async e => {
    const btn = e.target.closest('[data-pay]'); if (!btn) return;
    const wrap = btn.closest('.bd-pay'), out = wrap && wrap.querySelector('.bd-pay-out'), b = (document.getElementById('bd-detail') || {})._bk;
    if (!out || !b) return;
    if (btn.dataset.pay === 'copy') { try { await navigator.clipboard.writeText(btn.dataset.url); toast(P.copied); } catch (err) { const i = out.querySelector('input'); if (i) { i.focus(); i.select(); } } return; }
    const send = btn.dataset.pay === 'send';
    wrap.querySelectorAll('[data-pay]').forEach(x => x.setAttribute('disabled', ''));
    out.innerHTML = `<s-text color="subdued">${P.sending}</s-text>`;
    const r = await api('/api/admin/pay', { method: 'POST', body: JSON.stringify({ id: b.id, kind: 'balance', send }) });
    wrap.querySelectorAll('[data-pay]').forEach(x => x.removeAttribute('disabled'));
    if (!r.ok) { out.innerHTML = `<s-banner tone="critical">${P.err[r.error] || P.err.shopify}</s-banner>`; return; }
    const biz = (S.data && S.data.shop && S.data.shop.name) || bizName() || 'BookDock', t = P.msg(b.customer_name || '', biz, r.url), ph = digits(b.customer_phone);
    out.innerHTML = `<s-stack gap="small-200"><s-banner tone="success">${r.sent ? P.sent : P.made}</s-banner>
      <input class="bd-link-out" readonly value="${esc(r.url)}" onclick="this.select()">
      <s-stack direction="inline" gap="small-200"><s-button data-pay="copy" data-url="${esc(r.url)}">${P.copy}</s-button>
      ${ph ? `<s-button href="https://wa.me/${ph}?text=${encodeURIComponent(t)}" target="_blank">${P.wa}</s-button><s-button href="sms:+${ph}?&body=${encodeURIComponent(t)}" target="_blank">${P.sms}</s-button>` : ''}</s-stack></s-stack>`;
  });
})();

document.head.insertAdjacentHTML('beforeend', `<style>
  html,body{background:#F1F1F1}
  body{-webkit-tap-highlight-color:transparent;overscroll-behavior-y:none}
  #view{transition:opacity .15s ease}
  #view.bd-busy{opacity:.55;pointer-events:none}
  html,body{overflow-x:clip;max-width:100%}
  #tabs{position:sticky;top:0;z-index:30;background:#F1F1F1;padding-top:6px;min-width:0;max-width:100%}
  #tabs .bd-menu{max-width:100%;min-width:0}
  #view{min-width:0;max-width:100%}
  #tabs{padding-bottom:10px}
  .bd-tabs{display:flex;flex-wrap:nowrap;align-items:center;gap:2px;padding:4px;background:#fff;border:1px solid #e3e3e3;border-radius:12px;box-shadow:0 1px 0 rgba(0,0,0,.04)}
  .bd-tab{flex:0 0 auto;display:inline-flex;align-items:center;gap:5px;font:inherit;font-size:13px;font-weight:600;line-height:1;min-height:36px;padding:0 12px;border:0;border-radius:8px;background:transparent;color:#4a4a4a;cursor:pointer;white-space:nowrap;-webkit-user-select:none;user-select:none;transition:background .12s,color .12s}
  .bd-tab:hover{background:#f1f1f1;color:#0A0A0A}
  .bd-ico{flex:0 0 auto;opacity:.85}.bd-tab[aria-selected=true] .bd-ico{opacity:1;color:#52D9BC}.bd-more-item{display:flex;align-items:center;gap:8px}
  .bd-tab[aria-selected=true]{background:#0A0A0A;color:#fff}
  .bd-tab:focus-visible,.bd-more-item:focus-visible{outline:2px solid #12A386;outline-offset:1px}
  .bd-more{position:relative;margin-left:auto;flex:0 0 auto}
  .bd-more-btn[aria-expanded=true]{background:#f1f1f1;color:#0A0A0A}
  .bd-more-btn svg{transition:transform .15s}.bd-more-btn[aria-expanded=true] svg{transform:rotate(180deg)}
  .bd-more-menu{position:absolute;right:0;top:calc(100% + 8px);z-index:40;min-width:190px;background:#fff;border:1px solid #e3e3e3;border-radius:12px;box-shadow:0 12px 32px rgba(0,0,0,.16);padding:6px;display:flex;flex-direction:column;gap:2px}
  .bd-more-menu[hidden]{display:none}
  .bd-more-item{font:inherit;font-size:14px;font-weight:600;text-align:left;padding:11px 12px;border:0;border-radius:8px;background:transparent;color:#303030;cursor:pointer}
  .bd-more-item:hover{background:#f1f1f1}
  .bd-lang{gap:0;padding:0 4px;margin-left:4px;font-size:12px}
  .bd-lang span{padding:5px 7px;border-radius:6px;color:#8a8a8a}
  .bd-lang span.on{background:#0A0A0A;color:#fff}
  .bd-lang:hover{background:transparent}
  .bd-prog{height:8px;border-radius:99px;background:#ececec;overflow:hidden}
  .bd-prog i{display:block;height:100%;background:linear-gradient(90deg,#5BE3C4,#12A386);border-radius:99px;transition:width .3s}
  .bd-step{display:flex;align-items:center;gap:10px;padding:8px 0;border-top:1px solid #f0f0f0}
  .bd-check{flex:0 0 22px;height:22px;border-radius:50%;border:2px solid #c9c9c9;display:inline-flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;color:#fff;box-sizing:border-box}
  .bd-step.is-done .bd-check{background:#12A386;border-color:#12A386}
  .bd-step-t{flex:1;font-size:14px;color:#303030}
  .bd-step.is-done .bd-step-t{color:#8a8a8a;text-decoration:line-through}
  .bd-up{display:flex;align-items:center;gap:12px;width:100%;text-align:left;font:inherit;background:#fff;border:1px solid #e3e3e3;border-left:4px solid #12A386;border-radius:10px;padding:10px 12px;cursor:pointer;color:#303030}
  .bd-up:hover{background:#fafafa}
  .bd-up-when{flex:0 0 74px;display:flex;flex-direction:column;font-size:12px;color:#616161;font-variant-numeric:tabular-nums}
  .bd-up-when b{font-size:13px;color:#0A0A0A;text-transform:capitalize}
  .bd-up-main{flex:1;min-width:0;display:flex;flex-direction:column}
  .bd-up-main b,.bd-up-main span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .bd-up-main span{font-size:12px;color:#616161}
  .bd-up-tag{flex:0 0 auto;width:22px;height:22px;border-radius:50%;background:#E9FBF6;color:#0d7a64;font-weight:700;font-size:12px;display:inline-flex;align-items:center;justify-content:center}
  .bd-up-tag.is-req{background:#FFF6E5;color:#9a6a00}
  .bd-pay{display:flex;flex-direction:column;gap:8px;padding-top:8px;border-top:1px solid #f0f0f0;margin-top:2px}
  .bd-col{background:#fff;border:1px solid #e3e3e3}
  .bd-occ-wrap,.bd-sched{background:#fff}
  @media (max-width:600px){
    .bd-tab .bd-ico{display:none}.bd-tab{padding:0 9px;font-size:12.5px}.bd-tabs{gap:0}.bd-lang{margin-left:2px}.bd-lang span{padding:5px 6px}
    .bd-occ-name{min-width:96px;max-width:118px;padding:6px 8px!important;font-size:11.5px}
    .bd-occ-t{min-width:560px}
    .bd-occ-t th{min-width:26px}
    .bd-kpi{font-size:19px}
  }
  @media (prefers-reduced-motion:reduce){#view{transition:none}}
</style>`);
