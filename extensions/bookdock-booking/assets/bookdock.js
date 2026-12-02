/* BookDock · bloque de reservas (mantener < 10 KB) */
(function () {
  const L = {
    es: { svc: 'Servicio', staff: 'Con quién', any: 'Cualquiera', day: 'Día', time: 'Hora', none: 'No hay horas libres ese día. Prueba otro.', you: 'Tus datos', name: 'Nombre', email: 'Email', phone: 'Teléfono', book: 'Reservar', dep: 'Pagar depósito y reservar', ok: '¡Listo! Te enviamos la confirmación por email.', err: 'No se pudo completar. Intenta otra hora.', load: 'Cargando…' },
    en: { svc: 'Service', staff: 'With', any: 'Anyone', day: 'Day', time: 'Time', none: 'No times left that day. Try another.', you: 'Your details', name: 'Name', email: 'Email', phone: 'Phone', book: 'Book', dep: 'Pay deposit and book', ok: 'Done! We emailed your confirmation.', err: 'Could not complete. Try another time.', load: 'Loading…' }
  };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function init(root) {
    const t = L[(root.dataset.lang || 'es').slice(0, 2)] || L.es;
    const api = root.dataset.api, shop = root.dataset.shop;
    const body = root.querySelector('[data-bookdock-body]');
    const st = { services: [], svc: null, staff: 'any', date: null, slot: null };
    const get = (p, q) => fetch(api + p + '?' + new URLSearchParams({ shop, ...q })).then(r => r.json());

    const chips = (items, key, on) => '<div class="bookdock__chips">' + items.map(i =>
      `<button type="button" class="bookdock__chip" data-k="${key}" data-v="${esc(i.v)}" aria-pressed="${on === i.v}">${esc(i.l)}</button>`).join('') + '</div>';

    function days() {
      const out = [], fmt = new Intl.DateTimeFormat(root.dataset.lang || 'es', { weekday: 'short', day: 'numeric', month: 'short' });
      for (let i = 0; i < 14; i++) { const d = new Date(); d.setDate(d.getDate() + i); out.push({ v: d.toISOString().slice(0, 10), l: fmt.format(d) }); }
      return out;
    }

    async function render() {
      const s = st.services.find(x => x.id === st.svc);
      let h = `<p class="bookdock__label">${t.svc}</p>` + chips(st.services.map(x => ({ v: x.id, l: `${x.name} · ${x.duration} min · $${x.price}` })), 'svc', st.svc);
      if (s) {
        h += `<p class="bookdock__label">${t.staff}</p>` + chips([{ v: 'any', l: t.any }, ...s.staff.map(x => ({ v: x.id, l: x.name }))], 'staff', st.staff);
        h += `<p class="bookdock__label">${t.day}</p>` + chips(days(), 'date', st.date);
      }
      if (s && st.date) {
        const a = await get('/api/public/availability', { service: st.svc, staff: st.staff, date: st.date });
        h += `<p class="bookdock__label">${t.time}</p>` + (a.slots && a.slots.length ? chips(a.slots.map(x => ({ v: x.start + '|' + x.staff, l: x.label })), 'slot', st.slot) : `<p class="bookdock__msg">${t.none}</p>`);
      }
      if (st.slot) {
        h += `<p class="bookdock__label">${t.you}</p>
          <input class="bookdock__input" name="name" placeholder="${t.name}" autocomplete="name" required>
          <input class="bookdock__input" name="email" type="email" placeholder="${t.email}" autocomplete="email" required>
          <input class="bookdock__input" name="phone" type="tel" placeholder="${t.phone}" autocomplete="tel">
          <button type="button" class="bookdock__btn" data-book>${s.deposit > 0 ? t.dep : t.book}</button>`;
      }
      body.innerHTML = h;
    }

    body.addEventListener('click', async e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.k) {
        const k = b.dataset.k, v = b.dataset.v;
        if (k === 'svc') Object.assign(st, { svc: v, staff: 'any', date: null, slot: null });
        if (k === 'staff') Object.assign(st, { staff: v, slot: null });
        if (k === 'date') Object.assign(st, { date: v, slot: null });
        if (k === 'slot') st.slot = v;
        return render();
      }
      if (b.hasAttribute('data-book')) {
        const f = n => body.querySelector(`[name="${n}"]`).value.trim();
        if (!f('name') || !/.+@.+\..+/.test(f('email'))) return;
        b.disabled = true;
        const [start, staff] = st.slot.split('|');
        const r = await fetch(api + '/api/public/bookings', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ shop, service: st.svc, staff, start, name: f('name'), email: f('email'), phone: f('phone') }) }).then(r => r.json()).catch(() => ({}));
        if (r.checkoutUrl) { location.href = r.checkoutUrl; return; }
        body.innerHTML = `<p class="bookdock__msg">${r.ok ? t.ok : t.err}</p>`;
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
