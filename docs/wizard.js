// BookDock · setup wizard (pick business types, then a guided sequence for each) and calendars.
// English first, Spanish second. Uses globals from app.js (T, LANG, S, api, $, esc, toast, timeOpts, val, num, checked, load, render, CLIENT_ID).

const WZ = {
  en: {
    title: 'Set up BookDock', step: (a, b) => `Step ${a} of ${b}`, next: 'Continue', back: 'Back', finish: 'Finish setup', skip: 'Skip for now', addRow: 'Add another', remove: 'Remove', saving: 'Setting up your business…', done: 'All set!',
    pickTitle: 'What kind of business do you have?', pickText: 'Choose one. BookDock sets up your dashboard, words and booking page only for that business.',
    groups: { appt: 'Appointments', rent: 'Rentals', stay: 'Stays', venue: 'Venues' },
    types: {
      barber: ['Barbershop', 'Haircuts, fades and beard trims'], salon: ['Hair salon', 'Cuts, color, blowouts and treatments'], nails: ['Nail salon', 'Manicures, pedicures, gel and acrylics'], spa: ['Spa & wellness', 'Massages, facials, waxing and lashes'],
      vehicles: ['Cars & vehicles', 'Cars, jetskis, boats, golf carts, motorcycles'], equipment: ['Equipment & gear', 'Bikes, kayaks, tools, party rentals'],
      stays: ['Short-term stays', 'Houses, apartments and rooms by the night'], longterm: ['Long-term rentals', 'Homes and spaces by the month, with requests'], venues: ['Venues & restaurants', 'Event spaces, studios, tables and courts']
    },
    pickOne: 'Choose your type of business to continue.',
    team: { title: 'Your team and hours', text: 'Add the people who take appointments. Each one gets their own calendar and booking link.', name: 'Name', role: 'Role', days: 'Open days', open: 'Opens', close: 'Closes', lunch: 'Break', lunchFrom: 'Break from', lunchTo: 'Break until', none: 'No break' },
    svc: { title: t => `Services for your ${t}`, text: 'We suggested popular services. Keep the ones you offer and adjust the price and length.', name: 'Service', dur: 'Minutes', price: 'Price ($)', use: 'Offer', who: 'Done by' },
    veh: { title: 'Your vehicles', text: 'Add each car, jetski, boat or cart you rent. Customers only see the dates and times that are free.', name: 'Name', kind: 'Type', price: 'Price ($)', unit: 'Charge', pick: 'Pick-up time', ret: 'Return time', dep: 'Deposit (%)', kinds: { car: 'Car', suv: 'SUV / Jeep', jetski: 'Jetski', boat: 'Boat', golf: 'Golf cart', moto: 'Motorcycle / scooter', other: 'Other' } },
    eq: { title: 'Your equipment', text: 'Add the gear you rent, like bikes, kayaks, paddle boards, tools or party items.', name: 'Item', qty: 'How many', price: 'Price ($)', unit: 'Charge' },
    stay: { title: 'Your short-term stays', text: 'Add each house, apartment or room. Connect Airbnb, VRBO or Booking.com so dates never overlap.', name: 'Property', bedrooms: 'Bedrooms', guests: 'Max guests', price: 'Price per night ($)', minN: 'Minimum nights', checkin: 'Check-in', checkout: 'Check-out', clean: 'Cleaning between guests (hours)', ical: 'Airbnb / VRBO / Booking.com calendar link (optional)', icalPh: 'https://www.airbnb.com/calendar/ical/….ics' },
    long: { title: 'Your long-term rentals', text: 'Add homes or spaces rented by the month. Guests send a request and you approve it.', name: 'Property', bedrooms: 'Bedrooms', price: 'Price per month ($)', minM: 'Minimum months', maxM: 'Maximum months' },
    venue: { title: 'Your venues and tables', text: 'Add event spaces, studios, courts or tables. Use price 0 for free reservations.', name: 'Space or table', cap: 'Capacity', price: 'Price per hour ($)', minH: 'Minimum hours', req: 'Approve each request' },
    unitOpts: { hour: 'Per hour', day: 'Per day' },
    end: { title: 'Last step: calendars and your store', text: 'Your business is ready. Two things make BookDock work like magic:', cal: 'Connect your calendars', calText: 'See every booking in Google, Outlook or Apple Calendar, and block times from Airbnb, VRBO or Booking.com. Included on every plan.', store: 'Add the booking block to your store', storeText: 'Opens your theme editor with the BookDock block ready to place.', goCal: 'Open Calendars', goStore: 'Add to my store', goDash: 'Go to my dashboard' },
    rerun: 'Your business', rerunText: 'BookDock is set up for this type of business. Your dashboard and booking page only show what this business needs.'
  },
  es: {
    title: 'Configura BookDock', step: (a, b) => `Paso ${a} de ${b}`, next: 'Continuar', back: 'Atrás', finish: 'Terminar', skip: 'Saltar por ahora', addRow: 'Añadir otro', remove: 'Quitar', saving: 'Configurando tu negocio…', done: '¡Listo!',
    pickTitle: '¿Qué tipo de negocio tienes?', pickText: 'Escoge uno. BookDock prepara tu panel, las palabras y tu página de reservas solo para ese negocio.',
    groups: { appt: 'Citas', rent: 'Alquileres', stay: 'Estadías', venue: 'Espacios' },
    types: {
      barber: ['Barbería', 'Cortes, fades y barba'], salon: ['Salón de belleza', 'Cortes, color, blower y tratamientos'], nails: ['Salón de uñas', 'Manicura, pedicura, gel y acrílico'], spa: ['Spa y bienestar', 'Masajes, faciales, depilación y pestañas'],
      vehicles: ['Autos y vehículos', 'Autos, jetskis, botes, carritos de golf, motoras'], equipment: ['Equipos', 'Bicicletas, kayaks, herramientas, alquiler para fiestas'],
      stays: ['Alquiler a corto plazo', 'Casas, apartamentos y cuartos por noche'], longterm: ['Alquiler a largo plazo', 'Casas y espacios por mes, con solicitud'], venues: ['Locales y restaurantes', 'Salones de eventos, estudios, mesas y canchas']
    },
    pickOne: 'Escoge tu tipo de negocio para continuar.',
    team: { title: 'Tu equipo y horario', text: 'Añade a las personas que atienden citas. Cada una tiene su propio calendario y enlace de reservas.', name: 'Nombre', role: 'Rol', days: 'Días abiertos', open: 'Abre', close: 'Cierra', lunch: 'Descanso', lunchFrom: 'Descanso desde', lunchTo: 'Descanso hasta', none: 'Sin descanso' },
    svc: { title: t => `Servicios de tu ${t.toLowerCase()}`, text: 'Te sugerimos los servicios más comunes. Deja los que ofreces y ajusta el precio y la duración.', name: 'Servicio', dur: 'Minutos', price: 'Precio ($)', use: 'Ofrecer', who: 'Lo hace' },
    veh: { title: 'Tus vehículos', text: 'Añade cada auto, jetski, bote o carrito que alquilas. El cliente solo ve las fechas y horas libres.', name: 'Nombre', kind: 'Tipo', price: 'Precio ($)', unit: 'Cobro', pick: 'Hora de recogido', ret: 'Hora de entrega', dep: 'Depósito (%)', kinds: { car: 'Auto', suv: 'SUV / Jeep', jetski: 'Jetski', boat: 'Bote', golf: 'Carrito de golf', moto: 'Motora / scooter', other: 'Otro' } },
    eq: { title: 'Tus equipos', text: 'Añade lo que alquilas: bicicletas, kayaks, paddle boards, herramientas o artículos para fiestas.', name: 'Artículo', qty: 'Cuántos', price: 'Precio ($)', unit: 'Cobro' },
    stay: { title: 'Tus alquileres a corto plazo', text: 'Añade cada casa, apartamento o cuarto. Conecta Airbnb, VRBO o Booking.com para que las fechas nunca choquen.', name: 'Propiedad', bedrooms: 'Cuartos', guests: 'Máximo de huéspedes', price: 'Precio por noche ($)', minN: 'Mínimo de noches', checkin: 'Llegada', checkout: 'Salida', clean: 'Limpieza entre huéspedes (horas)', ical: 'Enlace del calendario de Airbnb / VRBO / Booking.com (opcional)', icalPh: 'https://www.airbnb.com/calendar/ical/….ics' },
    long: { title: 'Tus alquileres a largo plazo', text: 'Añade casas o espacios que alquilas por mes. El cliente envía una solicitud y tú apruebas.', name: 'Propiedad', bedrooms: 'Cuartos', price: 'Precio por mes ($)', minM: 'Mínimo de meses', maxM: 'Máximo de meses' },
    venue: { title: 'Tus locales y mesas', text: 'Añade salones de eventos, estudios, canchas o mesas. Usa precio 0 para reservas gratis.', name: 'Espacio o mesa', cap: 'Capacidad', price: 'Precio por hora ($)', minH: 'Mínimo de horas', req: 'Aprobar cada solicitud' },
    unitOpts: { hour: 'Por hora', day: 'Por día' },
    end: { title: 'Último paso: calendarios y tu tienda', text: 'Tu negocio está listo. Dos cosas hacen que BookDock funcione de maravilla:', cal: 'Conecta tus calendarios', calText: 'Mira cada reserva en Google, Outlook o Apple Calendar, y bloquea horas desde Airbnb, VRBO o Booking.com. Incluido en todos los planes.', store: 'Añade el bloque de reservas a tu tienda', storeText: 'Abre tu editor de temas con el bloque de BookDock listo para colocar.', goCal: 'Abrir Calendarios', goStore: 'Añadir a mi tienda', goDash: 'Ir a mi panel' },
    rerun: 'Tu negocio', rerunText: 'BookDock está preparado para este tipo de negocio. Tu panel y tu página de reservas solo muestran lo que este negocio necesita.'
  }
}[LANG];

const ES = LANG === 'es';
const SUGGEST = {
  barber: [[ES ? 'Corte clásico' : 'Classic haircut', 30, 25], [ES ? 'Corte y barba' : 'Haircut & beard trim', 45, 35], [ES ? 'Fade / desvanecido' : 'Skin fade', 45, 30], [ES ? 'Arreglo de barba' : 'Beard trim', 20, 15], [ES ? 'Corte de niño' : 'Kids haircut', 30, 18], [ES ? 'Diseño / líneas' : 'Hair design', 15, 10]],
  salon: [[ES ? 'Corte de dama' : "Women's haircut", 45, 45], [ES ? 'Blower' : 'Blowout', 45, 40], [ES ? 'Tinte completo' : 'Full color', 90, 85], [ES ? 'Highlights / mechas' : 'Highlights', 120, 120], [ES ? 'Keratina' : 'Keratin treatment', 150, 180], [ES ? 'Peinado para evento' : 'Event styling', 60, 65]],
  nails: [[ES ? 'Manicura' : 'Manicure', 30, 25], [ES ? 'Pedicura' : 'Pedicure', 45, 35], [ES ? 'Manicura en gel' : 'Gel manicure', 45, 40], [ES ? 'Acrílico set completo' : 'Acrylic full set', 75, 55], [ES ? 'Relleno de acrílico' : 'Acrylic fill', 60, 40], [ES ? 'Diseño de uñas' : 'Nail art', 15, 10]],
  spa: [[ES ? 'Masaje relajante 60 min' : 'Relaxing massage 60 min', 60, 80], [ES ? 'Masaje de tejido profundo' : 'Deep tissue massage', 60, 95], [ES ? 'Facial' : 'Facial', 60, 70], [ES ? 'Depilación de cejas' : 'Brow wax', 15, 15], [ES ? 'Extensiones de pestañas' : 'Lash extensions', 90, 120], [ES ? 'Masaje en pareja' : 'Couples massage', 60, 160]]
};
const ROLES = { barber: ES ? 'Barbero' : 'Barber', salon: ES ? 'Estilista' : 'Stylist', nails: ES ? 'Técnica de uñas' : 'Nail tech', spa: ES ? 'Terapeuta' : 'Therapist' };
const APPT = ['barber', 'salon', 'nails', 'spa'];
const ORDER = ['barber', 'salon', 'nails', 'spa', 'vehicles', 'equipment', 'stays', 'longterm', 'venues'];
const GROUP = { barber: 'appt', salon: 'appt', nails: 'appt', spa: 'appt', vehicles: 'rent', equipment: 'rent', stays: 'stay', longterm: 'stay', venues: 'venue' };

// ---------- flow ----------
function startWizard(again) {
  S.wiz = { i: 0, types: [], again: !!again, data: {} };
  S.view = 'wizard';
  $('#tabs').innerHTML = ''; $('#pa').hidden = true; $('#pa').style.display = 'none';
  renderWizard();
}
function wizSteps() {
  const t = S.wiz.types, steps = ['pick'];
  if (t.some(x => APPT.includes(x))) steps.push('team');
  for (const x of ORDER) if (t.includes(x)) steps.push(APPT.includes(x) ? 'svc:' + x : x);
  steps.push('end');
  return steps;
}
function head(n, total, title, text) {
  return `<s-stack gap="small-200"><s-text color="subdued">${WZ.step(n, total)}</s-text><s-heading>${title}</s-heading>${text ? `<s-paragraph color="subdued">${text}</s-paragraph>` : ''}</s-stack>`;
}
function navBtns(isLast) {
  return `<s-stack direction="inline" gap="small-200">${S.wiz.i > 0 ? `<s-button data-act="wz-back">${WZ.back}</s-button>` : (S.wiz.again ? `<s-button data-act="wz-cancel">${T.cancel}</s-button>` : '')}
    <s-button variant="primary" data-act="wz-next">${isLast ? WZ.finish : WZ.next}</s-button></s-stack>`;
}
const rows = (key, def) => (S.wiz.data[key] || (S.wiz.data[key] = def));

function renderWizard() {
  const steps = wizSteps(), step = steps[S.wiz.i], n = S.wiz.i + 1, total = steps.length;
  const isLastData = S.wiz.i === steps.length - 2;
  let h = '';
  if (step === 'pick') {
    const groups = {};
    for (const k of ORDER) (groups[GROUP[k]] = groups[GROUP[k]] || []).push(k);
    h = `${head(n, Math.max(total, 3), WZ.pickTitle, WZ.pickText)}
      ${Object.entries(groups).map(([g, ks]) => `<s-stack gap="small-200"><s-text type="strong">${WZ.groups[g]}</s-text>
        <s-grid gridTemplateColumns="repeat(auto-fill, minmax(230px, 1fr))" gap="base">
        ${ks.map(k => `<s-clickable data-act="wz-type" data-k="${k}" border="base" borderRadius="base" padding="base" background="${S.wiz.types.includes(k) ? 'subdued' : 'base'}">
          <s-stack direction="inline" gap="small-200" alignItems="start"><span class="bd-radio${S.wiz.types.includes(k) ? ' is-on' : ''}" aria-hidden="true"></span>
          <s-stack gap="none"><s-text type="strong">${WZ.types[k][0]}</s-text><s-text color="subdued">${WZ.types[k][1]}</s-text></s-stack></s-stack></s-clickable>`).join('')}
        </s-grid></s-stack>`).join('')}
      ${navBtns(false)}`;
  }
  if (step === 'team') {
    const first = S.wiz.types.find(x => APPT.includes(x));
    const team = rows('team', [{ name: '', role: ROLES[first] }]);
    const hrs = rows('hours', { days: [1, 2, 3, 4, 5, 6], open: 540, close: 1140, bs: null, be: null });
    h = `${head(n, total, WZ.team.title, WZ.team.text)}
      <s-stack gap="small-200">${team.map((r, i) => `<s-grid gridTemplateColumns="repeat(auto-fit, minmax(140px, 1fr))" gap="base" alignItems="end">
        <s-text-field id="wz-tn-${i}" label="${WZ.team.name}" value="${esc(r.name)}" placeholder="${ES ? 'ej. Carlos' : 'e.g. Carlos'}"></s-text-field>
        <s-text-field id="wz-tr-${i}" label="${WZ.team.role}" value="${esc(r.role || '')}"></s-text-field>
        ${team.length > 1 ? `<s-button variant="tertiary" tone="critical" data-act="wz-rm" data-key="team" data-i="${i}">${WZ.remove}</s-button>` : '<span></span>'}</s-grid>`).join('')}
        <s-stack direction="inline"><s-button data-act="wz-add" data-key="team">${WZ.addRow}</s-button></s-stack></s-stack>
      <s-stack gap="small-200"><s-text type="strong">${WZ.team.days}</s-text><s-stack direction="inline" gap="base">
        ${[1, 2, 3, 4, 5, 6, 0].map(d => `<s-checkbox id="wz-d-${d}" label="${T.dow[d].slice(0, 3)}" ${hrs.days.includes(d) ? 'checked' : ''}></s-checkbox>`).join('')}</s-stack></s-stack>
      <s-grid gridTemplateColumns="repeat(auto-fit, minmax(160px, 1fr))" gap="base">
        <s-select id="wz-open" label="${WZ.team.open}">${timeOpts(hrs.open)}</s-select>
        <s-select id="wz-close" label="${WZ.team.close}">${timeOpts(hrs.close, 15, 1441)}</s-select>
        <s-select id="wz-bs" label="${WZ.team.lunchFrom}"><s-option value="">${WZ.team.none}</s-option>${timeOpts(hrs.bs ?? -1)}</s-select>
        <s-select id="wz-be" label="${WZ.team.lunchTo}"><s-option value="">${WZ.team.none}</s-option>${timeOpts(hrs.be ?? -1)}</s-select>
      </s-grid>${navBtns(isLastData)}`;
  }
  if (step && step.startsWith('svc:')) {
    const k = step.slice(4);
    const list = rows('svc_' + k, SUGGEST[k].map(([name, dur, price], i) => ({ name, dur, price, use: i < 4 })));
    h = `${head(n, total, WZ.svc.title(WZ.types[k][0]), WZ.svc.text)}
      <s-stack gap="small-200">${list.map((r, i) => `<s-grid gridTemplateColumns="repeat(auto-fit, minmax(140px, 1fr))" gap="base" alignItems="end">
        <s-checkbox id="wz-su-${i}" label="${WZ.svc.use}" ${r.use ? 'checked' : ''}></s-checkbox>
        <s-text-field id="wz-sn-${i}" label="${WZ.svc.name}" value="${esc(r.name)}"></s-text-field>
        <s-number-field id="wz-sd-${i}" label="${WZ.svc.dur}" min="5" step="5" value="${r.dur}"></s-number-field>
        <s-number-field id="wz-sp-${i}" label="${WZ.svc.price}" min="0" step="0.01" value="${r.price}"></s-number-field>
        <s-button variant="tertiary" tone="critical" data-act="wz-rm" data-key="svc_${k}" data-i="${i}">${WZ.remove}</s-button></s-grid>`).join('')}
        <s-stack direction="inline"><s-button data-act="wz-add" data-key="svc_${k}">${WZ.addRow}</s-button></s-stack></s-stack>${navBtns(isLastData)}`;
  }
  if (step === 'vehicles') {
    const list = rows('vehicles', [{ name: '', kind: 'suv', price: 89, unit: 'day' }]);
    const v = rows('veh_opts', { pick: 600, ret: 600, dep: 20 });
    h = `${head(n, total, WZ.veh.title, WZ.veh.text)}
      <s-stack gap="small-200">${list.map((r, i) => `<s-grid gridTemplateColumns="repeat(auto-fit, minmax(140px, 1fr))" gap="base" alignItems="end">
        <s-text-field id="wz-vn-${i}" label="${WZ.veh.name}" value="${esc(r.name)}" placeholder="${ES ? 'ej. Jeep Wrangler 2025' : 'e.g. Jeep Wrangler 2025'}"></s-text-field>
        <s-select id="wz-vk-${i}" label="${WZ.veh.kind}">${Object.entries(WZ.veh.kinds).map(([kk, l]) => `<s-option value="${kk}" ${kk === r.kind ? 'selected' : ''}>${l}</s-option>`).join('')}</s-select>
        <s-number-field id="wz-vp-${i}" label="${WZ.veh.price}" min="0" step="0.01" value="${r.price}"></s-number-field>
        <s-select id="wz-vu-${i}" label="${WZ.veh.unit}">${Object.entries(WZ.unitOpts).map(([kk, l]) => `<s-option value="${kk}" ${kk === r.unit ? 'selected' : ''}>${l}</s-option>`).join('')}</s-select>
        ${list.length > 1 ? `<s-button variant="tertiary" tone="critical" data-act="wz-rm" data-key="vehicles" data-i="${i}">${WZ.remove}</s-button>` : '<span></span>'}</s-grid>`).join('')}
        <s-stack direction="inline"><s-button data-act="wz-add" data-key="vehicles">${WZ.addRow}</s-button></s-stack></s-stack>
      <s-grid gridTemplateColumns="repeat(auto-fit, minmax(180px, 1fr))" gap="base">
        <s-select id="wz-vpick" label="${WZ.veh.pick}">${timeOpts(v.pick)}</s-select><s-select id="wz-vret" label="${WZ.veh.ret}">${timeOpts(v.ret)}</s-select>
        <s-number-field id="wz-vdep" label="${WZ.veh.dep}" min="0" max="100" step="5" value="${v.dep}"></s-number-field></s-grid>${navBtns(isLastData)}`;
  }
  if (step === 'equipment') {
    const list = rows('equipment', [{ name: '', qty: 1, price: 25, unit: 'hour' }]);
    h = `${head(n, total, WZ.eq.title, WZ.eq.text)}
      <s-stack gap="small-200">${list.map((r, i) => `<s-grid gridTemplateColumns="repeat(auto-fit, minmax(140px, 1fr))" gap="base" alignItems="end">
        <s-text-field id="wz-en-${i}" label="${WZ.eq.name}" value="${esc(r.name)}" placeholder="${ES ? 'ej. Kayak doble' : 'e.g. Double kayak'}"></s-text-field>
        <s-number-field id="wz-eq-${i}" label="${WZ.eq.qty}" min="1" max="50" value="${r.qty}"></s-number-field>
        <s-number-field id="wz-ep-${i}" label="${WZ.eq.price}" min="0" step="0.01" value="${r.price}"></s-number-field>
        <s-select id="wz-eu-${i}" label="${WZ.eq.unit}">${Object.entries(WZ.unitOpts).map(([kk, l]) => `<s-option value="${kk}" ${kk === r.unit ? 'selected' : ''}>${l}</s-option>`).join('')}</s-select>
        ${list.length > 1 ? `<s-button variant="tertiary" tone="critical" data-act="wz-rm" data-key="equipment" data-i="${i}">${WZ.remove}</s-button>` : '<span></span>'}</s-grid>`).join('')}
        <s-stack direction="inline"><s-button data-act="wz-add" data-key="equipment">${WZ.addRow}</s-button></s-stack></s-stack>${navBtns(isLastData)}`;
  }
  if (step === 'stays') {
    const list = rows('stays', [{ name: '', bedrooms: 2, guests: 4, price: 150, ical: '' }]);
    const o = rows('stay_opts', { minN: 2, checkin: 900, checkout: 660, clean: 2 });
    h = `${head(n, total, WZ.stay.title, WZ.stay.text)}
      <s-stack gap="base">${list.map((r, i) => `<s-box padding="base" border="base" borderRadius="base"><s-stack gap="small-200">
        <s-grid gridTemplateColumns="repeat(auto-fit, minmax(140px, 1fr))" gap="base" alignItems="end">
        <s-text-field id="wz-yn-${i}" label="${WZ.stay.name}" value="${esc(r.name)}" placeholder="${ES ? 'ej. Casa de playa en Rincón' : 'e.g. Rincón beach house'}"></s-text-field>
        <s-number-field id="wz-yb-${i}" label="${WZ.stay.bedrooms}" min="0" value="${r.bedrooms}"></s-number-field>
        <s-number-field id="wz-yg-${i}" label="${WZ.stay.guests}" min="1" value="${r.guests}"></s-number-field>
        <s-number-field id="wz-yp-${i}" label="${WZ.stay.price}" min="0" step="0.01" value="${r.price}"></s-number-field>
        ${list.length > 1 ? `<s-button variant="tertiary" tone="critical" data-act="wz-rm" data-key="stays" data-i="${i}">${WZ.remove}</s-button>` : '<span></span>'}</s-grid>
        <s-text-field id="wz-yi-${i}" label="${WZ.stay.ical}" placeholder="${WZ.stay.icalPh}" value="${esc(r.ical || '')}"></s-text-field></s-stack></s-box>`).join('')}
        <s-stack direction="inline"><s-button data-act="wz-add" data-key="stays">${WZ.addRow}</s-button></s-stack></s-stack>
      <s-grid gridTemplateColumns="repeat(auto-fit, minmax(170px, 1fr))" gap="base">
        <s-number-field id="wz-ymin" label="${WZ.stay.minN}" min="1" value="${o.minN}"></s-number-field>
        <s-select id="wz-yin" label="${WZ.stay.checkin}">${timeOpts(o.checkin)}</s-select><s-select id="wz-yout" label="${WZ.stay.checkout}">${timeOpts(o.checkout)}</s-select>
        <s-number-field id="wz-ycl" label="${WZ.stay.clean}" min="0" max="24" value="${o.clean}"></s-number-field></s-grid>${navBtns(isLastData)}`;
  }
  if (step === 'longterm') {
    const list = rows('longterm', [{ name: '', bedrooms: 2, price: 1200 }]);
    const o = rows('long_opts', { minM: 6, maxM: 24 });
    h = `${head(n, total, WZ.long.title, WZ.long.text)}
      <s-stack gap="small-200">${list.map((r, i) => `<s-grid gridTemplateColumns="repeat(auto-fit, minmax(140px, 1fr))" gap="base" alignItems="end">
        <s-text-field id="wz-ln-${i}" label="${WZ.long.name}" value="${esc(r.name)}" placeholder="${ES ? 'ej. Apartamento en Condado' : 'e.g. Condado apartment'}"></s-text-field>
        <s-number-field id="wz-lb-${i}" label="${WZ.long.bedrooms}" min="0" value="${r.bedrooms}"></s-number-field>
        <s-number-field id="wz-lp-${i}" label="${WZ.long.price}" min="0" step="0.01" value="${r.price}"></s-number-field>
        ${list.length > 1 ? `<s-button variant="tertiary" tone="critical" data-act="wz-rm" data-key="longterm" data-i="${i}">${WZ.remove}</s-button>` : '<span></span>'}</s-grid>`).join('')}
        <s-stack direction="inline"><s-button data-act="wz-add" data-key="longterm">${WZ.addRow}</s-button></s-stack></s-stack>
      <s-grid gridTemplateColumns="repeat(auto-fit, minmax(170px, 1fr))" gap="base">
        <s-number-field id="wz-lmin" label="${WZ.long.minM}" min="1" value="${o.minM}"></s-number-field><s-number-field id="wz-lmax" label="${WZ.long.maxM}" min="1" value="${o.maxM}"></s-number-field></s-grid>${navBtns(isLastData)}`;
  }
  if (step === 'venues') {
    const list = rows('venues', [{ name: '', cap: 50, price: 75, minH: 2 }]);
    const o = rows('venue_opts', { req: true });
    h = `${head(n, total, WZ.venue.title, WZ.venue.text)}
      <s-stack gap="small-200">${list.map((r, i) => `<s-grid gridTemplateColumns="repeat(auto-fit, minmax(140px, 1fr))" gap="base" alignItems="end">
        <s-text-field id="wz-gn-${i}" label="${WZ.venue.name}" value="${esc(r.name)}" placeholder="${ES ? 'ej. Salón de eventos, Mesa 4' : 'e.g. Event hall, Table 4'}"></s-text-field>
        <s-number-field id="wz-gc-${i}" label="${WZ.venue.cap}" min="1" value="${r.cap}"></s-number-field>
        <s-number-field id="wz-gp-${i}" label="${WZ.venue.price}" min="0" step="0.01" value="${r.price}"></s-number-field>
        <s-number-field id="wz-gm-${i}" label="${WZ.venue.minH}" min="1" max="24" value="${r.minH}"></s-number-field>
        ${list.length > 1 ? `<s-button variant="tertiary" tone="critical" data-act="wz-rm" data-key="venues" data-i="${i}">${WZ.remove}</s-button>` : '<span></span>'}</s-grid>`).join('')}
        <s-stack direction="inline"><s-button data-act="wz-add" data-key="venues">${WZ.addRow}</s-button></s-stack></s-stack>
      <s-checkbox id="wz-greq" label="${WZ.venue.req}" ${o.req ? 'checked' : ''}></s-checkbox>${navBtns(isLastData)}`;
  }
  if (step === 'end') {
    const store = S.shop.replace('.myshopify.com', '');
    const editor = `https://admin.shopify.com/store/${store}/themes/current/editor?template=index&addAppBlockId=${CLIENT_ID}/booking&target=newAppsSection`;
    h = `${head(n, total, WZ.end.title, WZ.end.text)}
      <s-grid gridTemplateColumns="repeat(auto-fit, minmax(280px, 1fr))" gap="base">
        <s-box padding="base" border="base" borderRadius="base"><s-stack gap="small-200"><s-text type="strong">1. ${WZ.end.cal}</s-text><s-text color="subdued">${WZ.end.calText}</s-text><s-stack direction="inline"><s-button data-act="wz-go" data-k="calendars">${WZ.end.goCal}</s-button></s-stack></s-stack></s-box>
        <s-box padding="base" border="base" borderRadius="base"><s-stack gap="small-200"><s-text type="strong">2. ${WZ.end.store}</s-text><s-text color="subdued">${WZ.end.storeText}</s-text><s-stack direction="inline"><s-button variant="primary" href="${editor}" target="_top">${WZ.end.goStore}</s-button></s-stack></s-stack></s-box>
      </s-grid><s-stack direction="inline"><s-button variant="tertiary" data-act="wz-go" data-k="home">${WZ.end.goDash}</s-button></s-stack>`;
  }
  $('#view').innerHTML = `<s-section heading="${WZ.title}"><s-stack gap="large">${h}</s-stack></s-section>`;
}

// Read the current step's fields into S.wiz.data (so Back/Add keep what was typed)
function wizCollect() {
  const step = wizSteps()[S.wiz.i], d = S.wiz.data;
  if (step === 'team') {
    d.team = d.team.map((r, i) => ({ name: val('wz-tn-' + i), role: val('wz-tr-' + i) }));
    d.hours = { days: [0, 1, 2, 3, 4, 5, 6].filter(x => checked('wz-d-' + x)), open: num('wz-open'), close: num('wz-close'), bs: num('wz-bs'), be: num('wz-be') };
  }
  if (step && step.startsWith('svc:')) { const k = 'svc_' + step.slice(4); d[k] = d[k].map((r, i) => ({ use: checked('wz-su-' + i), name: val('wz-sn-' + i), dur: num('wz-sd-' + i), price: num('wz-sp-' + i) })); }
  if (step === 'vehicles') { d.vehicles = d.vehicles.map((r, i) => ({ name: val('wz-vn-' + i), kind: val('wz-vk-' + i), price: num('wz-vp-' + i), unit: val('wz-vu-' + i) })); d.veh_opts = { pick: num('wz-vpick'), ret: num('wz-vret'), dep: num('wz-vdep') || 0 }; }
  if (step === 'equipment') d.equipment = d.equipment.map((r, i) => ({ name: val('wz-en-' + i), qty: num('wz-eq-' + i) || 1, price: num('wz-ep-' + i), unit: val('wz-eu-' + i) }));
  if (step === 'stays') { d.stays = d.stays.map((r, i) => ({ name: val('wz-yn-' + i), bedrooms: num('wz-yb-' + i), guests: num('wz-yg-' + i), price: num('wz-yp-' + i), ical: val('wz-yi-' + i) })); d.stay_opts = { minN: num('wz-ymin') || 1, checkin: num('wz-yin'), checkout: num('wz-yout'), clean: num('wz-ycl') || 0 }; }
  if (step === 'longterm') { d.longterm = d.longterm.map((r, i) => ({ name: val('wz-ln-' + i), bedrooms: num('wz-lb-' + i), price: num('wz-lp-' + i) })); d.long_opts = { minM: num('wz-lmin') || 1, maxM: num('wz-lmax') }; }
  if (step === 'venues') { d.venues = d.venues.map((r, i) => ({ name: val('wz-gn-' + i), cap: num('wz-gc-' + i), price: num('wz-gp-' + i), minH: num('wz-gm-' + i) || 1 })); d.venue_opts = { req: checked('wz-greq') }; }
}

const BLANK = { team: () => ({ name: '', role: '' }), vehicles: () => ({ name: '', kind: 'car', price: 69, unit: 'day' }), equipment: () => ({ name: '', qty: 1, price: 25, unit: 'hour' }), stays: () => ({ name: '', bedrooms: 2, guests: 4, price: 150, ical: '' }), longterm: () => ({ name: '', bedrooms: 2, price: 1200 }), venues: () => ({ name: '', cap: 20, price: 50, minH: 1 }) };

// Create everything at the end of the wizard
async function wizFinish() {
  const d = S.wiz.data, t = S.wiz.types, fail = [];
  $('#view').innerHTML = `<s-section heading="${WZ.title}"><s-stack direction="inline" gap="small-200" alignItems="center"><s-spinner></s-spinner><s-text>${WZ.saving}</s-text></s-stack></s-section>`;
  const post = async (path, body) => { const r = await api(path, { method: 'POST', body: JSON.stringify(body) }); if (!r.ok) fail.push(r.error || 'error'); return r; };
  const hrsAll = days => [0, 1, 2, 3, 4, 5, 6].map(dow => ({ dow, open_min: 480, close_min: 1200 })).filter(h => !days || days.includes(h.dow));
  // Appointments: team + services per type
  if (t.some(x => APPT.includes(x))) {
    const h = d.hours, brk = h.bs != null && h.be != null && h.be > h.bs;
    const hours = h.days.map(dow => ({ dow, open_min: h.open, close_min: h.close, break_start: brk ? h.bs : null, break_end: brk ? h.be : null }));
    const ids = [];
    for (const m of d.team.filter(m => m.name)) { const r = await post('/api/admin/staff', { name: m.name, role: m.role, kind: 'person', hours }); if (r.ok) ids.push(r.id); }
    for (const k of APPT.filter(x => t.includes(x))) for (const s of (d['svc_' + k] || []).filter(s => s.use && s.name)) await post('/api/admin/services', { name: s.name, category: WZ.types[k][0], pricing_unit: 'fixed', duration_min: s.dur || 30, price_cents: Math.round((s.price || 0) * 100), buffer_min: 5, staff: ids });
  }
  if (t.includes('vehicles')) {
    const o = d.veh_opts;
    for (const v of d.vehicles.filter(v => v.name)) {
      const r = await post('/api/admin/staff', { name: v.name, kind: 'vehicle', role: WZ.veh.kinds[v.kind], hours: hrsAll() });
      if (r.ok) await post('/api/admin/services', { name: v.name + ' · ' + WZ.unitOpts[v.unit].toLowerCase(), category: WZ.types.vehicles[0], pricing_unit: v.unit, duration_min: 60, min_units: 1, max_units: v.unit === 'day' ? 30 : 8, price_cents: Math.round((v.price || 0) * 100), start_min: v.unit === 'day' ? o.pick : null, end_min: v.unit === 'day' ? o.ret : null, deposit_pct: o.dep, staff: [r.id] });
    }
  }
  if (t.includes('equipment')) for (const e of d.equipment.filter(e => e.name)) {
    const ids = [];
    for (let i = 1; i <= Math.min(e.qty || 1, 20); i++) { const r = await post('/api/admin/staff', { name: e.qty > 1 ? `${e.name} #${i}` : e.name, kind: 'equipment', hours: hrsAll() }); if (r.ok) ids.push(r.id); }
    if (ids.length) await post('/api/admin/services', { name: e.name + ' · ' + WZ.unitOpts[e.unit].toLowerCase(), category: WZ.types.equipment[0], pricing_unit: e.unit, duration_min: 60, min_units: 1, max_units: e.unit === 'day' ? 14 : 8, price_cents: Math.round((e.price || 0) * 100), start_min: e.unit === 'day' ? 540 : null, end_min: e.unit === 'day' ? 540 : null, staff: ids });
  }
  if (t.includes('stays')) {
    const o = d.stay_opts;
    for (const p of d.stays.filter(p => p.name)) {
      const r = await post('/api/admin/staff', { name: p.name, kind: 'property', details: { bedrooms: p.bedrooms, guests: p.guests } });
      if (r.ok) {
        await post('/api/admin/services', { name: p.name + (ES ? ' · por noche' : ' · nightly'), category: WZ.types.stays[0], pricing_unit: 'night', duration_min: 60, min_units: o.minN, max_units: 60, price_cents: Math.round((p.price || 0) * 100), start_min: o.checkin, end_min: o.checkout, buffer_min: Math.round((o.clean || 0) * 60), staff: [r.id] });
        if (p.ical) await api('/api/admin/calendars', { method: 'POST', body: JSON.stringify({ staff_id: r.id, import_url: p.ical }) });
      }
    }
  }
  if (t.includes('longterm')) {
    const o = d.long_opts;
    for (const p of d.longterm.filter(p => p.name)) {
      const r = await post('/api/admin/staff', { name: p.name, kind: 'property', details: { bedrooms: p.bedrooms } });
      if (r.ok) await post('/api/admin/services', { name: p.name + (ES ? ' · por mes' : ' · monthly'), category: WZ.types.longterm[0], pricing_unit: 'month', duration_min: 60, min_units: o.minM, max_units: o.maxM, mode: 'request', price_cents: Math.round((p.price || 0) * 100), start_min: 900, end_min: 660, staff: [r.id] });
    }
  }
  if (t.includes('venues')) {
    const o = d.venue_opts;
    for (const v of d.venues.filter(v => v.name)) {
      const r = await post('/api/admin/staff', { name: v.name, kind: 'space', details: { guests: v.cap }, hours: hrsAll() });
      if (r.ok) await post('/api/admin/services', { name: v.name + (ES ? ' · por hora' : ' · hourly'), category: WZ.types.venues[0], pricing_unit: 'hour', duration_min: 60 * (v.minH || 1), min_units: v.minH || 1, max_units: 12, mode: o.req ? 'request' : 'instant', price_cents: Math.round((v.price || 0) * 100), staff: [r.id] });
    }
  }
  await api('/api/admin/settings', { method: 'POST', body: JSON.stringify({ business_types: [t[0]], business_type: APPT.includes(t[0]) ? 'appointments' : (['vehicles', 'equipment'].includes(t[0]) ? 'rentals' : (['stays', 'longterm'].includes(t[0]) ? 'stays' : 'venues')), onboarded: true }) });
  if (fail.includes('plan_limit')) toast(T.res.limit, true); else toast(WZ.done);
  S.data = await api('/api/admin/data');
  S.wiz.i = wizSteps().length - 1; renderWizard();
}

async function wizardClick(el) {
  const act = el.dataset.act;
  if (!act || !act.startsWith('wz-')) return false;
  if (act === 'wz-type') {
    S.wiz.types = [el.dataset.k]; S.wiz.data = {};
    renderWizard(); return true;
  }
  if (act === 'wz-add') { wizCollect(); const key = el.dataset.key; (S.wiz.data[key] = S.wiz.data[key] || []).push(key.startsWith('svc_') ? { name: '', dur: 30, price: 0, use: true } : BLANK[key]()); renderWizard(); return true; }
  if (act === 'wz-rm') { wizCollect(); S.wiz.data[el.dataset.key].splice(+el.dataset.i, 1); renderWizard(); return true; }
  if (act === 'wz-back') { wizCollect(); S.wiz.i = Math.max(0, S.wiz.i - 1); renderWizard(); return true; }
  if (act === 'wz-cancel') { S.view = 'settings'; await load(); return true; }
  if (act === 'wz-next') {
    const steps = wizSteps();
    if (steps[S.wiz.i] === 'pick' && !S.wiz.types.length) { toast(WZ.pickOne, true); return true; }
    wizCollect();
    if (S.wiz.i === steps.length - 2) { await wizFinish(); return true; }
    S.wiz.i++; renderWizard(); window.scrollTo(0, 0); return true;
  }
  if (act === 'wz-go') { S.wiz = null; S.view = el.dataset.k; $('#pa').hidden = false; $('#pa').style.display = ''; await load(); return true; }
  return false;
}

// ---------- calendars ----------
const CAL = {
  en: { title: 'Calendars', exportTitle: 'See your bookings in your calendar', exportText: 'Subscribe once and every new booking shows up automatically. Works with Google Calendar, Outlook and Apple Calendar on any device.', all: 'All bookings', google: 'Add to Google', outlook: 'Add to Outlook', apple: 'Add to Apple', copy: 'Copy link', copied: 'Link copied', importTitle: 'Block times from other calendars', importText: 'Paste a private calendar link and BookDock blocks those times so nobody can double book. It refreshes every 30 minutes.', importHelp: 'Where to find the link: Google Calendar › Settings › your calendar › Secret address in iCal format · Outlook › Settings › Shared calendars › Publish › ICS · iCloud › Share calendar › Public calendar · Airbnb › Calendar › Availability › Export calendar · VRBO › Calendar › Import/Export › Export · Booking.com › Calendar › Sync calendars › Export.', link: 'Calendar link (.ics)', save: 'Save & sync', synced: n => `Synced · ${n} busy times blocked`, error: 'Could not read that link. Check that it is a private iCal (.ics) link.', never: 'Not connected', rotate: 'Reset link', rotated: 'New private link created. Update it in your calendar app.', who: 'Calendar for', note: 'Keep these links private: anyone with them can see your bookings.' },
  es: { title: 'Calendarios', exportTitle: 'Mira tus reservas en tu calendario', exportText: 'Suscríbete una vez y cada reserva nueva aparece sola. Funciona con Google Calendar, Outlook y Apple Calendar en cualquier dispositivo.', all: 'Todas las reservas', google: 'Añadir a Google', outlook: 'Añadir a Outlook', apple: 'Añadir a Apple', copy: 'Copiar enlace', copied: 'Enlace copiado', importTitle: 'Bloquea horas desde otros calendarios', importText: 'Pega el enlace privado de un calendario y BookDock bloquea esas horas para que nadie reserve encima. Se actualiza cada 30 minutos.', importHelp: 'Dónde encontrar el enlace: Google Calendar › Configuración › tu calendario › Dirección secreta en formato iCal · Outlook › Configuración › Calendarios compartidos › Publicar › ICS · iCloud › Compartir calendario › Calendario público · Airbnb › Calendario › Disponibilidad › Exportar calendario · VRBO › Calendario › Importar/Exportar › Exportar · Booking.com › Calendario › Sincronizar calendarios › Exportar.', link: 'Enlace del calendario (.ics)', save: 'Guardar y sincronizar', synced: n => `Sincronizado · ${n} horas ocupadas bloqueadas`, error: 'No se pudo leer ese enlace. Verifica que sea un enlace iCal (.ics) privado.', never: 'Sin conectar', rotate: 'Cambiar enlace', rotated: 'Se creó un enlace privado nuevo. Actualízalo en tu app de calendario.', who: 'Calendario de', note: 'Mantén estos enlaces privados: quien los tenga puede ver tus reservas.' }
}[LANG];

function calLinks(feed, name) {
  const webcal = feed.replace(/^https:/, 'webcal:');
  return `<s-stack direction="inline" gap="small-200">
    <s-button variant="secondary" href="https://calendar.google.com/calendar/r?cid=${encodeURIComponent(webcal)}" target="_blank">${CAL.google}</s-button>
    <s-button variant="secondary" href="https://outlook.live.com/calendar/0/addfromweb?url=${encodeURIComponent(feed)}&name=${encodeURIComponent(name)}" target="_blank">${CAL.outlook}</s-button>
    <s-button variant="secondary" href="${webcal}" target="_blank">${CAL.apple}</s-button>
    <s-button variant="tertiary" data-act="cal-copy" data-url="${feed}">${CAL.copy}</s-button></s-stack>`;
}
function calStatus(r) {
  if (!r.importUrl) return `<s-badge>${CAL.never}</s-badge>`;
  const s = r.status || '';
  if (s.startsWith('ok:')) return `<s-badge tone="success">${CAL.synced(s.slice(3))}</s-badge>`;
  if (s.startsWith('error')) return `<s-badge tone="critical">${CAL.error}</s-badge>`;
  return `<s-badge tone="info">…</s-badge>`;
}
async function renderCalendars() {
  const v = $('#view');
  v.innerHTML = `<s-section><s-text color="subdued">${T.loading}</s-text></s-section>`;
  const c = await api('/api/admin/calendars');
  if (!c.ok) { v.innerHTML = `<s-section><s-banner tone="critical">${T.failed}</s-banner></s-section>`; return; }
  S.cal = c;
  if (typeof curWs === 'function' && typeof wsData === 'function') { const w = curWs(); if (w && w !== 'all') { const ids = new Set(wsData(w).staff.map(r => r.id)); c.resources = c.resources.filter(r => ids.has(r.id)); } }
  v.innerHTML = `<s-stack gap="base">
    <s-section heading="${CAL.exportTitle}"><s-stack gap="base"><s-paragraph color="subdued">${CAL.exportText}</s-paragraph>
      <s-box padding="base" border="base" borderRadius="base"><s-stack gap="small-200"><s-text type="strong">${CAL.all}</s-text>${calLinks(c.shopFeed, 'BookDock')}</s-stack></s-box>
      ${c.resources.map(r => `<s-box padding="base" border="base" borderRadius="base"><s-stack gap="small-200"><s-stack direction="inline" gap="small-200" alignItems="center"><s-text type="strong">${esc(r.name)}</s-text><s-badge>${T.kinds[r.kind || 'person']}</s-badge></s-stack>${calLinks(r.feed, r.name + ' · BookDock')}</s-stack></s-box>`).join('')}
      <s-text color="subdued">${CAL.note}</s-text></s-stack></s-section>
    <s-section heading="${CAL.importTitle}"><s-stack gap="base"><s-paragraph color="subdued">${CAL.importText}</s-paragraph>
      ${c.resources.map(r => `<s-grid gridTemplateColumns="repeat(auto-fit, minmax(140px, 1fr))" gap="base" alignItems="end">
        <s-stack gap="small-100"><s-text type="strong">${esc(r.name)}</s-text>${calStatus(r)}</s-stack>
        <s-text-field id="cal-${r.id}" label="${CAL.link}" placeholder="https://…/calendar.ics" value="${esc(r.importUrl)}"></s-text-field>
        <s-button data-act="cal-save" data-id="${r.id}">${CAL.save}</s-button></s-grid>`).join('')}
      <s-text color="subdued">${CAL.importHelp}</s-text></s-stack></s-section></s-stack>`;
}
async function calClick(el) {
  const act = el.dataset.act;
  if (act === 'cal-copy') {
    try { await navigator.clipboard.writeText(el.dataset.url); toast(CAL.copied); }
    catch (e) { window.prompt(CAL.copy, el.dataset.url); }
    return true;
  }
  if (act === 'cal-save') {
    el.setAttribute('loading', '');
    const r = await api('/api/admin/calendars', { method: 'POST', body: JSON.stringify({ staff_id: el.dataset.id, import_url: val('cal-' + el.dataset.id) }) });
    toast(r.ok ? (r.removed ? T.removed : CAL.synced(r.events)) : CAL.error, !r.ok);
    renderCalendars(); return true;
  }
  return false;
}
