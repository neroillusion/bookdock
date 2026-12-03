/* BookDock · booking app (mobile-first). EN first, ES second. Loaded on demand by bookdock.js */
(function () {
  var L = {
    en: { svc: 'Choose a service', who: 'Choose who', any: 'Any available', anyD: 'First free spot', when: 'Pick a date', time: 'Pick a time', dates: 'Pick your dates', details: 'Your details', review: 'Review & book', morning: 'Morning', afternoon: 'Afternoon', evening: 'Evening', noDays: 'No availability this month. Try the next one.', noTimes: 'No times left this day. Pick another date.', checkin: 'Check-in', checkout: 'Check-out', start: 'Pick-up', ret: 'Return', pickOut: 'Now pick your check-out date', len: { day: ['day', 'days'], night: ['night', 'nights'], month: ['month', 'months'], hour: ['hour', 'hours'] }, per: { fixed: '', hour: '/hr', day: '/day', night: '/night', month: '/mo' }, min: 'min', minUnits: function (n, u) { return 'Minimum ' + n + ' ' + u; }, total: 'Total', deposit: 'Due today', name: 'Full name', email: 'Email', phone: 'Phone', notes: 'Notes for the business (optional)', cont: 'Continue', book: 'Book', req: 'Send request', pay: 'Pay deposit & book', change: 'Change', busy: 'Not available for those dates. Try others.', months: 'How many months', okT: "You're booked!", okReqT: 'Request sent', okD: 'We saved your booking. Show this at your visit.', okReqD: 'The business will confirm with you soon.', addCal: 'Add to calendar', again: 'Book another', err: 'That time was just taken. Please pick another.', errNet: 'Something went wrong. Try again.', back: 'Back', close: 'Close', with: 'With', loading: 'Loading…', required: 'Please add your name and a valid email.', powered: 'Bookings by BookDock' },
    es: { svc: 'Escoge un servicio', who: 'Escoge con quién', any: 'Cualquiera disponible', anyD: 'El primer turno libre', when: 'Escoge la fecha', time: 'Escoge la hora', dates: 'Escoge tus fechas', details: 'Tus datos', review: 'Revisa y reserva', morning: 'Mañana', afternoon: 'Tarde', evening: 'Noche', noDays: 'No hay disponibilidad este mes. Prueba el próximo.', noTimes: 'No quedan horas este día. Escoge otra fecha.', checkin: 'Llegada', checkout: 'Salida', start: 'Recogido', ret: 'Entrega', pickOut: 'Ahora escoge la fecha de salida', len: { day: ['día', 'días'], night: ['noche', 'noches'], month: ['mes', 'meses'], hour: ['hora', 'horas'] }, per: { fixed: '', hour: '/h', day: '/día', night: '/noche', month: '/mes' }, min: 'min', minUnits: function (n, u) { return 'Mínimo ' + n + ' ' + u; }, total: 'Total', deposit: 'A pagar hoy', name: 'Nombre completo', email: 'Email', phone: 'Teléfono', notes: 'Notas para el negocio (opcional)', cont: 'Continuar', book: 'Reservar', req: 'Enviar solicitud', pay: 'Pagar depósito y reservar', change: 'Cambiar', busy: 'No está disponible esas fechas. Prueba otras.', months: 'Cuántos meses', okT: '¡Reservado!', okReqT: 'Solicitud enviada', okD: 'Guardamos tu reserva. Muéstrala en tu visita.', okReqD: 'El negocio te confirmará pronto.', addCal: 'Añadir al calendario', again: 'Reservar otra', err: 'Esa hora se acaba de ocupar. Escoge otra.', errNet: 'Algo salió mal. Intenta otra vez.', back: 'Atrás', close: 'Cerrar', with: 'Con', loading: 'Cargando…', required: 'Escribe tu nombre y un email válido.', powered: 'Reservas por BookDock' }
  };
  var RANGE = ['day', 'night', 'month'];
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };
  var ymd = function (d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  var parse = function (s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); };
  var addDays = function (s, n) { var d = parse(s); d.setDate(d.getDate() + n); return ymd(d); };
  var diffDays = function (a, b) { return Math.round((parse(b) - parse(a)) / 864e5); };
  var I = {
    back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>', x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    chev: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>', ok: '<svg viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="24"/><path d="M15 27l7 7 15-16"/></svg>'
  };

  function open(root) {
    var lang = (root.dataset.lang || 'en').slice(0, 2), t = L[lang] || L.en;
    var api = root.dataset.api, shop = root.dataset.shop, loc = lang === 'es' ? 'es-PR' : 'en-US';
    var get = function (p, q) { q = q || {}; q.shop = shop; return fetch(api + p + '?' + new URLSearchParams(q)).then(function (r) { return r.json(); }); };
    var st = { step: 'svc', services: [], cat: null, svc: null, staff: 'any', month: null, days: null, date: null, slots: null, slot: null, rangeA: null, rangeB: null, units: 1, quote: null, done: null, busy: false, msg: '' };
    var stack = [];
    var money = function (n) { return '$' + Number(n).toLocaleString(loc, { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
    var plural = function (n, u) { return n + ' ' + t.len[u][n === 1 ? 0 : 1]; };

    // Sheet: full screen on phones, card on larger screens
    var sheet = document.createElement('div');
    sheet.className = 'bd-sheet';
    sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-modal', 'true');
    sheet.style.cssText = root.getAttribute('style') || '';
    sheet.innerHTML = '<div class="bd-panel"><header class="bd-top"><button type="button" class="bd-icon" data-bd="back" aria-label="' + t.back + '">' + I.back + '</button><p class="bd-title" id="bd-t"></p><button type="button" class="bd-icon" data-bd="close" aria-label="' + t.close + '">' + I.x + '</button></header><div class="bd-progress"><i></i></div><main class="bd-main" tabindex="-1"></main><footer class="bd-foot"></footer></div>';
    sheet.setAttribute('aria-labelledby', 'bd-t');
    document.body.appendChild(sheet);
    var main = sheet.querySelector('.bd-main'), foot = sheet.querySelector('.bd-foot'), title = sheet.querySelector('.bd-title'), bar = sheet.querySelector('.bd-progress i');
    var lastFocus = document.activeElement;
    document.documentElement.classList.add('bd-lock');
    requestAnimationFrame(function () { sheet.classList.add('is-open'); });

    function close() {
      sheet.classList.remove('is-open'); document.documentElement.classList.remove('bd-lock');
      setTimeout(function () { sheet.remove(); if (lastFocus) lastFocus.focus(); }, 220);
      document.removeEventListener('keydown', onKey);
    }
    function onKey(e) { if (e.key === 'Escape') close(); }
    document.addEventListener('keydown', onKey);

    var svc = function () { return st.services.find(function (x) { return x.id === st.svc; }); };
    var isRange = function () { var s = svc(); return s && RANGE.indexOf(s.unit) >= 0; };
    function go(step) { stack.push(st.step); st.step = step; st.msg = ''; render(); main.scrollTop = 0; main.focus({ preventScroll: true }); }
    function back() { if (!stack.length) return close(); st.step = stack.pop(); st.msg = ''; render(); }

    function steps() { var s = svc(); var n = ['svc']; if (s && s.staff.length > 1) n.push('who'); n.push('when', 'details'); return n; }

    function svcMeta(x) { return RANGE.indexOf(x.unit) >= 0 || x.unit === 'hour' ? (x.min > 1 ? t.minUnits(x.min, t.len[x.unit][1]) : '') : x.duration + ' ' + t.min; }
    function viewSvc() {
      var cats = []; st.services.forEach(function (x) { var c = x.category || ''; if (cats.indexOf(c) < 0) cats.push(c); });
      var list = st.services.filter(function (x) { return !st.cat || (x.category || '') === st.cat; });
      var h = '';
      if (cats.length > 1) h += '<div class="bd-tabs" role="tablist">' + ['', ].concat(cats).map(function (c, i) { var on = (st.cat || '') === c; return '<button type="button" role="tab" class="bd-tab" aria-selected="' + on + '" data-bd="cat" data-v="' + esc(c) + '">' + esc(i === 0 ? (lang === 'es' ? 'Todo' : 'All') : c) + '</button>'; }).join('') + '</div>';
      h += '<ul class="bd-list">' + list.map(function (x) {
        return '<li><button type="button" class="bd-row" data-bd="svc" data-v="' + x.id + '"><span class="bd-row-main"><b>' + esc(x.name) + '</b><small>' + esc(svcMeta(x)) + (x.desc ? ' · ' + esc(x.desc) : '') + '</small></span><span class="bd-price">' + money(x.price) + '<small>' + (t.per[x.unit] || '') + '</small></span>' + I.chev + '</button></li>';
      }).join('') + '</ul>';
      return h;
    }
    function initials(n) { return String(n).split(/\s+/).map(function (w) { return w[0]; }).slice(0, 2).join('').toUpperCase(); }
    function viewWho() {
      var s = svc();
      return '<ul class="bd-list">' + [{ id: 'any', name: t.any, d: t.anyD }].concat(s.staff).map(function (x) {
        return '<li><button type="button" class="bd-row" data-bd="who" data-v="' + x.id + '" aria-pressed="' + (st.staff === x.id) + '"><span class="bd-av' + (x.id === 'any' ? ' is-any' : '') + '">' + (x.id === 'any' ? '★' : esc(initials(x.name))) + '</span><span class="bd-row-main"><b>' + esc(x.name) + '</b>' + (x.d ? '<small>' + esc(x.d) + '</small>' : '') + '</span>' + I.chev + '</button></li>';
      }).join('') + '</ul>';
    }
    function calendar() {
      var m = parse(st.month + '-01'), y = m.getFullYear(), mo = m.getMonth();
      var first = (new Date(y, mo, 1).getDay() + 6) % 7, last = new Date(y, mo + 1, 0).getDate();
      var today = ymd(new Date()), thisMonth = today.slice(0, 7);
      var wd = []; for (var i = 0; i < 7; i++) wd.push(new Date(2024, 0, 1 + i).toLocaleDateString(loc, { weekday: 'narrow' }));
      var h = '<div class="bd-cal"><div class="bd-cal-head"><button type="button" class="bd-icon" data-bd="mprev" aria-label="prev"' + (st.month <= thisMonth ? ' disabled' : '') + '>' + I.back + '</button><b>' + m.toLocaleDateString(loc, { month: 'long', year: 'numeric' }) + '</b><button type="button" class="bd-icon bd-flip" data-bd="mnext" aria-label="next">' + I.back + '</button></div><div class="bd-grid">';
      h += wd.map(function (d) { return '<span class="bd-wd">' + d + '</span>'; }).join('');
      for (i = 0; i < first; i++) h += '<span></span>';
      var R = isRange(), a = st.rangeA, b = st.rangeB;
      for (var d = 1; d <= last; d++) {
        var date = st.month + '-' + pad(d), av = st.days && st.days.indexOf(date) >= 0;
        if (R && a && !b && date > a) av = date >= addDays(a, svc().min || 1);   // any later date can be the check-out (validated by quote)
        var cls = 'bd-day', sel = false;
        if (!R && st.date === date) { cls += ' is-sel'; sel = true; }
        if (R && a && date === a) { cls += ' is-a'; sel = true; }
        if (R && b && date === b) { cls += ' is-b'; sel = true; }
        if (R && a && b && date > a && date < b) cls += ' is-in';
        if (date === today) cls += ' is-today';
        h += '<button type="button" class="' + cls + '" data-bd="day" data-v="' + date + '"' + (av || sel ? '' : ' disabled') + ' aria-pressed="' + sel + '">' + d + '</button>';
      }
      h += '</div>' + (st.days && !st.days.length && !(R && a) ? '<p class="bd-note">' + t.noDays + '</p>' : '') + '</div>';
      return h;
    }
    function viewWhen() {
      var s = svc(), h = '';
      if (st.days === null) return '<div class="bd-skel"></div>';
      if (isRange()) {
        if (s.unit === 'month') {
          h += calendar();
          h += '<div class="bd-step"><span>' + t.months + '</span><div class="bd-stepper"><button type="button" data-bd="units" data-v="-1" aria-label="-">−</button><b>' + st.units + '</b><button type="button" data-bd="units" data-v="1" aria-label="+">+</button></div></div>';
        } else {
          h += '<div class="bd-range"><div' + (!st.rangeA || st.rangeB ? ' class="is-on"' : '') + '><small>' + (s.unit === 'night' ? t.checkin : t.start) + '</small><b>' + (st.rangeA ? fmtD(st.rangeA) : '—') + '</b></div><div' + (st.rangeA && !st.rangeB ? ' class="is-on"' : '') + '><small>' + (s.unit === 'night' ? t.checkout : t.ret) + '</small><b>' + (st.rangeB ? fmtD(st.rangeB) : '—') + '</b></div></div>';
          if (st.rangeA && !st.rangeB) h += '<p class="bd-note">' + t.pickOut + '</p>';
          h += calendar();
        }
        if (st.quote && !st.quote.available) h += '<p class="bd-alert">' + t.busy + '</p>';
      } else {
        h += calendar();
        if (st.date) {
          if (st.slots === null) h += '<div class="bd-skel"></div>';
          else if (!st.slots.length) h += '<p class="bd-note">' + t.noTimes + '</p>';
          else {
            var groups = [[t.morning, []], [t.afternoon, []], [t.evening, []]];
            st.slots.forEach(function (x) { var m = x.m != null ? x.m : 600; groups[m < 720 ? 0 : m < 1020 ? 1 : 2][1].push(x); });
            h += '<div class="bd-times">' + groups.filter(function (g) { return g[1].length; }).map(function (g) {
              return '<p class="bd-label">' + g[0] + '</p><div class="bd-slots">' + g[1].map(function (x) { var v = x.start + '|' + x.staff; return '<button type="button" class="bd-slot" data-bd="slot" data-v="' + v + '" aria-pressed="' + (st.slot === v) + '">' + esc(x.label) + '</button>'; }).join('') + '</div>';
            }).join('') + '</div>';
          }
        }
      }
      return h;
    }
    function fmtD(s, opt) { return parse(s).toLocaleDateString(loc, opt || { weekday: 'short', month: 'short', day: 'numeric' }); }
    function units() { var s = svc(); if (!isRange()) return 1; if (s.unit === 'month') return st.units; return st.rangeA && st.rangeB ? diffDays(st.rangeA, st.rangeB) : 0; }
    function total() { var s = svc(); return s ? (st.quote && st.quote.total ? +st.quote.total : (+s.price) * Math.max(1, units())) : 0; }
    function summary() {
      var s = svc(), who = st.staff === 'any' ? null : s.staff.find(function (x) { return x.id === st.staff; }), when;
      if (isRange()) when = s.unit === 'month' ? fmtD(st.rangeA, { month: 'long', day: 'numeric', year: 'numeric' }) + ' · ' + plural(st.units, s.unit) : fmtD(st.rangeA) + ' → ' + fmtD(st.rangeB) + ' · ' + plural(units(), s.unit);
      else { var p = st.slot.split('|'); when = fmtD(st.date, { weekday: 'long', month: 'long', day: 'numeric' }) + ' · ' + esc((st.slots.find(function (x) { return x.start + '|' + x.staff === st.slot; }) || {}).label || ''); }
      var dep = s.deposit > 0 && s.mode !== 'request' ? total() * s.deposit / 100 : 0;
      return '<div class="bd-sum"><div class="bd-sum-row"><span class="bd-row-main"><b>' + esc(s.name) + '</b><small>' + when + '</small>' + (who ? '<small>' + t.with + ' ' + esc(who.name) + '</small>' : '') + '</span><button type="button" class="bd-link" data-bd="edit">' + t.change + '</button></div>' +
        '<div class="bd-total"><span>' + t.total + '</span><b>' + money(total()) + '</b></div>' + (dep ? '<div class="bd-total is-dep"><span>' + t.deposit + '</span><b>' + money(dep) + '</b></div>' : '') + '</div>';
    }
    function viewDetails() {
      var f = st.form || {};
      return summary() + '<form class="bd-form" novalidate>' +
        '<label><span>' + t.name + '</span><input name="name" autocomplete="name" required value="' + esc(f.name) + '"></label>' +
        '<label><span>' + t.email + '</span><input name="email" type="email" inputmode="email" autocomplete="email" required value="' + esc(f.email) + '"></label>' +
        '<label><span>' + t.phone + '</span><input name="phone" type="tel" inputmode="tel" autocomplete="tel" value="' + esc(f.phone) + '"></label>' +
        '<label><span>' + t.notes + '</span><textarea name="notes" rows="2">' + esc(f.notes) + '</textarea></label></form>' + (st.msg ? '<p class="bd-alert" role="alert">' + st.msg + '</p>' : '');
    }
    function viewDone() {
      var d = st.done;
      return '<div class="bd-done">' + I.ok + '<h3>' + (d.request ? (st.words && /plic/.test(st.words[6]) ? st.words[6] : t.okReqT) : (st.words ? st.words[6] : t.okT)) + '</h3><p>' + (d.request ? t.okReqD : t.okD) + '</p>' + d.sum +
        (d.ics ? '<a class="bd-btn is-ghost" download="booking.ics" href="' + d.ics + '">' + t.addCal + '</a>' : '') + '<button type="button" class="bd-link" data-bd="again">' + t.again + '</button></div>';
    }

    function render() {
      var s = svc(), all = steps(), idx = all.indexOf(st.step);
      var wd = st.words;
      var titles = { svc: wd ? wd[3] : t.svc, who: wd ? wd[4] : t.who, when: isRange() ? t.dates : t.when, details: t.review, done: '' };
      title.textContent = titles[st.step] || '';
      bar.style.width = st.step === 'done' ? '100%' : (Math.max(1, idx + 1) / all.length * 100) + '%';
      sheet.querySelector('[data-bd="back"]').style.visibility = st.step === 'svc' || st.step === 'done' ? 'hidden' : 'visible';
      main.innerHTML = st.step === 'svc' ? viewSvc() : st.step === 'who' ? viewWho() : st.step === 'when' ? viewWhen() : st.step === 'details' ? viewDetails() : viewDone();
      // Sticky footer: running total + main action
      var ready = st.step === 'when' && (isRange() ? (s.unit === 'month' ? st.rangeA && st.quote && st.quote.available : st.rangeA && st.rangeB && st.quote && st.quote.available) : st.slot);
      var cta = st.step === 'details' ? (s.mode === 'request' ? (st.words && /plic/.test(st.words[5]) ? st.words[5] : t.req) : (s.deposit > 0 ? t.pay : (st.words ? st.words[5] : t.book))) : t.cont;
      if (st.step === 'when' || st.step === 'details') {
        foot.innerHTML = '<div class="bd-foot-sum"><small>' + esc(s.name) + '</small><b>' + money(total()) + (isRange() && units() ? ' <small>· ' + plural(units(), s.unit) + '</small>' : '') + '</b></div><button type="button" class="bd-btn" data-bd="next"' + (st.step === 'when' && !ready || st.busy ? ' disabled' : '') + '>' + (st.busy ? t.loading : cta) + '</button>';
        foot.hidden = false;
      } else if (st.step === 'svc') { foot.innerHTML = root.querySelector('.bookdock__badge') ? '<p class="bd-powered">' + t.powered + '</p>' : ''; foot.hidden = !foot.innerHTML; }
      else { foot.innerHTML = ''; foot.hidden = true; }
    }

    function loadDays() {
      st.days = null; render();
      get('/api/public/days', { service: st.svc, staff: st.staff, month: st.month }).then(function (r) { st.days = r.days || []; render(); }).catch(function () { st.days = []; render(); });
    }
    function loadSlots() {
      st.slots = null; st.slot = null; render();
      get('/api/public/availability', { service: st.svc, staff: st.staff, date: st.date }).then(function (r) { st.slots = r.slots || []; render(); var el = main.querySelector('.bd-times'); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); });
    }
    function quote() {
      var s = svc(); st.quote = null; render();
      if (!st.rangeA || !(s.unit === 'month' || st.rangeB)) return;
      get('/api/public/quote', { service: s.id, staff: st.staff, date: st.rangeA, units: units() }).then(function (r) { st.quote = r.ok ? r : { available: false }; render(); });
    }
    function toWhen() { st.month = ymd(new Date()).slice(0, 7); st.date = st.slot = st.slots = st.rangeA = st.rangeB = st.quote = null; st.units = Math.max(1, svc().min || 1); go('when'); loadDays(); }

    function ics(d) {
      var f = function (s) { return s.replace(/[-: ]/g, '').slice(0, 15) + 'Z'; };
      var body = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//BookDock//EN', 'BEGIN:VEVENT', 'UID:' + d.id + '@getbookdock.com', 'DTSTAMP:' + f(new Date().toISOString().replace('T', ' ')), 'DTSTART:' + f(d.start), 'DTEND:' + f(d.end), 'SUMMARY:' + d.title.replace(/[,;]/g, ' '), 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
      return 'data:text/calendar;charset=utf-8,' + encodeURIComponent(body);
    }
    function submit() {
      var s = svc(), form = main.querySelector('.bd-form'), v = function (n) { return form.elements[n].value.trim(); };
      st.form = { name: v('name'), email: v('email'), phone: v('phone'), notes: v('notes') };
      if (!st.form.name || !/.+@.+\..+/.test(st.form.email)) { st.msg = t.required; render(); return; }
      var payload = { shop: shop, service: s.id, name: st.form.name, email: st.form.email, phone: st.form.phone, notes: st.form.notes }, start, end;
      if (isRange()) { payload.date = st.rangeA; payload.units = units(); payload.staff = st.staff === 'any' ? st.quote && st.quote.staff : st.staff; start = st.quote && st.quote.start; end = st.quote && st.quote.end; }
      else { var p = st.slot.split('|'); payload.start = p[0]; payload.staff = p[1]; start = p[0]; var e = new Date(p[0].replace(' ', 'T') + 'Z'); e.setUTCMinutes(e.getUTCMinutes() + (s.duration || 60)); end = e.toISOString().slice(0, 19).replace('T', ' '); }
      st.busy = true; render();
      var sumHtml = summary();
      fetch(api + '/api/public/bookings', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) }).then(function (r) { return r.json(); }).then(function (r) {
        st.busy = false;
        if (r.checkoutUrl) { location.href = r.checkoutUrl; return; }
        if (!r.ok) { st.msg = r.error === 'taken' ? t.err : t.errNet; render(); return; }
        st.done = { request: !!r.request, sum: sumHtml.replace(/<button[^>]*data-bd="edit"[^>]*>[^<]*<\/button>/, ''), ics: start && end ? ics({ id: r.id, start: start, end: end, title: s.name }) : null };
        stack = []; st.step = 'done'; render();
      }).catch(function () { st.busy = false; st.msg = t.errNet; render(); });
    }

    sheet.addEventListener('click', function (e) {
      if (e.target === sheet) return close();
      var b = e.target.closest('[data-bd]'); if (!b || b.disabled) return;
      var a = b.dataset.bd, v = b.dataset.v, s = svc();
      if (a === 'close') return close();
      if (a === 'back') return back();
      if (a === 'cat') { st.cat = v || null; return render(); }
      if (a === 'svc') { st.svc = v; st.staff = 'any'; var x = svc(); return x.staff.length > 1 ? go('who') : toWhen(); }
      if (a === 'who') { st.staff = v; return toWhen(); }
      if (a === 'mprev' || a === 'mnext') { var m = parse(st.month + '-01'); m.setMonth(m.getMonth() + (a === 'mnext' ? 1 : -1)); st.month = ymd(m).slice(0, 7); return loadDays(); }
      if (a === 'day') {
        if (!isRange()) { st.date = v; return loadSlots(); }
        if (s.unit === 'month') { st.rangeA = v; return quote(); }
        if (!st.rangeA || st.rangeB || v <= st.rangeA) { st.rangeA = v; st.rangeB = null; st.quote = null; return render(); }
        st.rangeB = v; return quote();
      }
      if (a === 'units') { st.units = Math.min(s.max || 24, Math.max(s.min || 1, st.units + (+v))); return quote(); }
      if (a === 'slot') { st.slot = v; render(); return; }
      if (a === 'next') { if (st.step === 'when') return go('details'); if (st.step === 'details') return submit(); }
      if (a === 'edit') { stack = ['svc']; st.step = 'when'; return render(); }
      if (a === 'again') { stack = []; st.svc = null; st.form = st.form ? { name: st.form.name, email: st.form.email, phone: st.form.phone } : null; st.step = 'svc'; return render(); }
    });

    main.innerHTML = '<div class="bd-skel"></div>'; render();
    (window.BookDockServices ? window.BookDockServices(api, shop) : get('/api/public/services')).then(function (r) { st.services = r.services || []; st.words = window.BookDockWords ? window.BookDockWords(lang, r.business) : null; render(); }).catch(function () { main.innerHTML = '<p class="bd-alert">' + t.errNet + '</p>'; });
  }

  window.BookDock = { open: open };
})();
