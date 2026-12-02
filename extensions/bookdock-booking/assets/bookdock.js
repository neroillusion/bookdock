/* BookDock · booking block (keep < 10 KB) · EN first, ES second */
(function () {
  const L = {
    en: { svc: 'What would you like to book?', staff: 'With', unit: 'Which one', any: 'Any', day: 'Day', time: 'Time', start: 'Start date', checkin: 'Check-in', len: { day: 'Days', night: 'Nights', month: 'Months' }, per: { fixed: '', hour: '/hr', day: '/day', night: '/night', month: '/mo' }, total: 'Total', free: 'Available', busy: 'Not available for those dates. Try others.', none: 'No times left that day. Try another.', you: 'Your details', name: 'Name', email: 'Email', phone: 'Phone', notes: 'Notes (optional)', book: 'Book', req: 'Send request', dep: 'Pay deposit and book', ok: 'Done! Your booking is confirmed.', okReq: 'Request sent. The business will confirm with you.', err: 'Could not complete. Try another time.', load: 'Loading…', min: 'min' },
    es: { svc: '¿Qué quieres reservar?', staff: 'Con quién', unit: 'Cuál', any: 'Cualquiera', day: 'Día', time: 'Hora', start: 'Fecha de inicio', checkin: 'Llegada', len: { day: 'Días', night: 'Noches', month: 'Meses' }, per: { fixed: '', hour: '/h', day: '/día', night: '/noche', month: '/mes' }, total: 'Total', free: 'Disponible', busy: 'No está disponible esas fechas. Prueba otras.', none: 'No hay horas libres ese día. Prueba otro.', you: 'Tus datos', name: 'Nombre', email: 'Email', phone: 'Teléfono', notes: 'Notas (opcional)', book: 'Reservar', req: 'Enviar solicitud', dep: 'Pagar depósito y reservar', ok: '¡Listo! Tu cita está confirmada.', okReq: 'Solicitud enviada. El negocio te confirmará.', err: 'No se pudo completar. Intenta otra hora.', load: 'Cargando…', min: 'min' }
  };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const RANGE = ['day', 'night', 'month'];

  function init(root) {
    const lang = (root.dataset.lang || 'en').slice(0, 2), t = L[lang] || L.en;
    const api = root.dataset.api, shop = root.dataset.shop;
    const body = root.querySelector('[data-bookdock-body]');
    const st = { services: [], svc: null, staff: 'any', date: null, slot: null, units: 1, quote: null };
    const get = (p, q) => fetch(api + p + '?' + new URLSearchParams({ shop, ...q })).then(r => r.json());
    const chips = (items, key, on) => '<div class="bookdock__chips">' + items.map(i =>
      `<button type="button" class="bookdock__chip" data-k="${key}" data-v="${esc(i.v)}" aria-pressed="${on === i.v}">${esc(i.l)}</button>`).join('') + '</div>';
    const today = () => new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10);

    function days() {
      const out = [], fmt = new Intl.DateTimeFormat(lang, { weekday: 'short', day: 'numeric', month: 'short' });
      for (let i = 0; i < 14; i++) { const d = new Date(); d.setDate(d.getDate() + i); out.push({ v: new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10), l: fmt.format(d) }); }
      return out;
    }
    const label = x => x.name + ' · ' + (RANGE.includes(x.unit) ? '' : (x.unit === 'hour' ? '' : x.duration + ' ' + t.min + ' · ')) + '$' + x.price + (t.per[x.unit] || '');
    const details = () => `<p class="bookdock__label">${t.you}</p>
      <input class="bookdock__input" name="name" placeholder="${t.name}" autocomplete="name" required>
      <input class="bookdock__input" name="email" type="email" placeholder="${t.email}" autocomplete="email" required>
      <input class="bookdock__input" name="phone" type="tel" placeholder="${t.phone}" autocomplete="tel">`;

    async function render() {
      const s = st.services.find(x => x.id === st.svc);
      let h = `<p class="bookdock__label">${t.svc}</p>` + chips(st.services.map(x => ({ v: x.id, l: label(x) })), 'svc', st.svc);
      if (s && s.desc) h += `<p class="bookdock__msg">${esc(s.desc)}</p>`;
      if (s && s.staff.length > 1) {
        const k = s.staff[0].kind === 'person' ? t.staff : t.unit;
        h += `<p class="bookdock__label">${k}</p>` + chips([{ v: 'any', l: t.any }, ...s.staff.map(x => ({ v: x.id, l: x.name }))], 'staff', st.staff);
      }
      if (s && RANGE.includes(s.unit)) {
        const max = s.max || (s.unit === 'month' ? 24 : 60);
        h += `<p class="bookdock__label">${s.unit === 'night' ? t.checkin : t.start}</p>
          <input class="bookdock__input" type="date" name="date" min="${today()}" value="${st.date || ''}">
          <p class="bookdock__label">${t.len[s.unit]}</p>
          <input class="bookdock__input" type="number" name="units" min="${s.min}" max="${max}" value="${Math.max(st.units, s.min)}">`;
        if (st.quote) h += `<p class="bookdock__msg">${st.quote.available ? `${t.free} · ${t.total}: <b>$${st.quote.total}</b>` : t.busy}</p>`;
        if (st.quote && st.quote.available) {
          h += details() + `<textarea class="bookdock__input" name="notes" rows="2" placeholder="${t.notes}"></textarea>
            <button type="button" class="bookdock__btn" data-book>${s.mode === 'request' ? t.req : (s.deposit > 0 ? t.dep : t.book)}</button>`;
        }
      } else if (s) {
        h += `<p class="bookdock__label">${t.day}</p>` + chips(days(), 'date', st.date);
        if (st.date) {
          const a = await get('/api/public/availability', { service: st.svc, staff: st.staff, date: st.date });
          h += `<p class="bookdock__label">${t.time}</p>` + (a.slots && a.slots.length ? chips(a.slots.map(x => ({ v: x.start + '|' + x.staff, l: x.label })), 'slot', st.slot) : `<p class="bookdock__msg">${t.none}</p>`);
        }
        if (st.slot) h += details() + `<button type="button" class="bookdock__btn" data-book>${s.mode === 'request' ? t.req : (s.deposit > 0 ? t.dep : t.book)}</button>`;
      }
      body.innerHTML = h;
    }

    async function quote() {
      const s = st.services.find(x => x.id === st.svc);
      if (!st.date || !st.units) { st.quote = null; return render(); }
      st.quote = await get('/api/public/quote', { service: s.id, staff: st.staff, date: st.date, units: st.units }).catch(() => null);
      if (st.quote && !st.quote.ok) st.quote = { available: false };
      render();
    }

    body.addEventListener('change', e => {
      if (e.target.name === 'date') { st.date = e.target.value; quote(); }
      if (e.target.name === 'units') { st.units = Math.max(1, +e.target.value || 1); quote(); }
    });

    body.addEventListener('click', async e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.k) {
        const k = b.dataset.k, v = b.dataset.v;
        if (k === 'svc') { const s = st.services.find(x => x.id === v); Object.assign(st, { svc: v, staff: 'any', date: null, slot: null, quote: null, units: s ? s.min : 1 }); }
        if (k === 'staff') { Object.assign(st, { staff: v, slot: null }); if (st.date && RANGE.includes((st.services.find(x => x.id === st.svc) || {}).unit)) return quote(); }
        if (k === 'date') Object.assign(st, { date: v, slot: null });
        if (k === 'slot') st.slot = v;
        return render();
      }
      if (b.hasAttribute('data-book')) {
        const f = n => { const el = body.querySelector(`[name="${n}"]`); return el ? el.value.trim() : ''; };
        if (!f('name') || !/.+@.+\..+/.test(f('email'))) return;
        b.disabled = true;
        const s = st.services.find(x => x.id === st.svc);
        const payload = { shop, service: st.svc, name: f('name'), email: f('email'), phone: f('phone'), notes: f('notes') };
        if (RANGE.includes(s.unit)) Object.assign(payload, { date: st.date, units: st.units, staff: st.staff === 'any' ? (st.quote && st.quote.staff) : st.staff });
        else { const [start, staff] = st.slot.split('|'); Object.assign(payload, { start, staff }); }
        const r = await fetch(api + '/api/public/bookings', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) }).then(r => r.json()).catch(() => ({}));
        if (r.checkoutUrl) { location.href = r.checkoutUrl; return; }
        body.innerHTML = `<p class="bookdock__msg">${r.ok ? (r.request ? t.okReq : t.ok) : t.err}</p>`;
        if (!r.ok) setTimeout(render, 2500);
      }
    });

    root.querySelector('[data-bookdock-start]').addEventListener('click', async () => {
      body.innerHTML = `<p class="bookdock__msg">${t.load}</p>`;
      const r = await get('/api/public/services', {}).catch(() => ({ services: [] }));
      st.services = r.services || [];
      render();
    });
  }

  document.querySelectorAll('.bookdock').forEach(init);
})();
