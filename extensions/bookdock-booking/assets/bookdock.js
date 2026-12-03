/* BookDock · loader (keeps the theme fast: the booking app loads only when needed) */
(function () {
  // Words for each type of business. EN first, ES second. [title, subtitle, button, pick, who, cta, done]
  var W = {
    en: {
      barber: ['Book your cut', 'Pick your barber, day and time', 'Book appointment', 'Choose a service', 'Choose your barber', 'Book appointment', "You're booked!"],
      salon: ['Book your visit', 'Pick your stylist, day and time', 'Book appointment', 'Choose a service', 'Choose your stylist', 'Book appointment', "You're booked!"],
      nails: ['Book your nails', 'Pick your nail tech, day and time', 'Book appointment', 'Choose a service', 'Choose your nail tech', 'Book appointment', "You're booked!"],
      spa: ['Book your treatment', 'Pick your therapist, day and time', 'Book appointment', 'Choose a treatment', 'Choose your therapist', 'Book appointment', "You're booked!"],
      vehicles: ['Rent a vehicle', 'Choose the vehicle and your dates', 'Rent now', 'Choose a vehicle', 'Choose the vehicle', 'Reserve rental', 'Rental reserved!'],
      equipment: ['Rent equipment', 'Choose what you need and when', 'Rent now', 'Choose what to rent', 'Choose the item', 'Reserve rental', 'Rental reserved!'],
      stays: ['Book your stay', 'Choose your dates and see the total', 'Check availability', 'Choose where to stay', 'Choose the place', 'Reserve stay', 'Stay reserved!'],
      longterm: ['Apply to rent', 'Choose a home and your move-in date', 'Start application', 'Choose a home', 'Choose the home', 'Send application', 'Application sent'],
      venues: ['Reserve a space', 'Choose the space, day and time', 'Check availability', 'Choose a space or table', 'Choose the space', 'Reserve', 'Reserved!']
    },
    es: {
      barber: ['Reserva tu corte', 'Escoge tu barbero, día y hora', 'Reservar cita', 'Escoge un servicio', 'Escoge tu barbero', 'Reservar cita', '¡Cita reservada!'],
      salon: ['Reserva tu cita', 'Escoge tu estilista, día y hora', 'Reservar cita', 'Escoge un servicio', 'Escoge tu estilista', 'Reservar cita', '¡Cita reservada!'],
      nails: ['Reserva tus uñas', 'Escoge tu técnica, día y hora', 'Reservar cita', 'Escoge un servicio', 'Escoge tu técnica de uñas', 'Reservar cita', '¡Cita reservada!'],
      spa: ['Reserva tu tratamiento', 'Escoge tu terapeuta, día y hora', 'Reservar cita', 'Escoge un tratamiento', 'Escoge tu terapeuta', 'Reservar cita', '¡Cita reservada!'],
      vehicles: ['Alquila un vehículo', 'Escoge el vehículo y tus fechas', 'Alquilar ahora', 'Escoge un vehículo', 'Escoge el vehículo', 'Reservar alquiler', '¡Alquiler reservado!'],
      equipment: ['Alquila equipo', 'Escoge lo que necesitas y cuándo', 'Alquilar ahora', 'Escoge qué alquilar', 'Escoge el artículo', 'Reservar alquiler', '¡Alquiler reservado!'],
      stays: ['Reserva tu estadía', 'Escoge tus fechas y mira el total', 'Ver disponibilidad', 'Escoge dónde quedarte', 'Escoge el lugar', 'Reservar estadía', '¡Estadía reservada!'],
      longterm: ['Solicita tu alquiler', 'Escoge la propiedad y la fecha de entrada', 'Empezar solicitud', 'Escoge una propiedad', 'Escoge la propiedad', 'Enviar solicitud', 'Solicitud enviada'],
      venues: ['Reserva un espacio', 'Escoge el espacio, día y hora', 'Ver disponibilidad', 'Escoge un espacio o mesa', 'Escoge el espacio', 'Reservar', '¡Reservado!']
    }
  };
  var cache = {};
  window.BookDockWords = function (lang, biz) { var l = W[lang] || W.en; return biz && l[biz] ? l[biz] : null; };
  window.BookDockServices = function (api, shop) {
    if (!cache[shop]) cache[shop] = fetch(api + '/api/public/services?shop=' + encodeURIComponent(shop)).then(function (r) { return r.json(); });
    return cache[shop];
  };

  var loading = null;
  function load(src) {
    if (window.BookDock) return Promise.resolve(window.BookDock);
    if (loading) return loading;
    loading = new Promise(function (ok, fail) {
      var s = document.createElement('script'); s.src = src; s.async = true;
      s.onload = function () { ok(window.BookDock); }; s.onerror = fail;
      document.head.appendChild(s);
    });
    return loading;
  }
  document.querySelectorAll('.bookdock').forEach(function (root) {
    var btn = root.querySelector('[data-bookdock-start]'), src = root.dataset.app;
    // Texts the merchant left empty are written for their type of business
    var auto = root.querySelectorAll('[data-bd-auto]');
    if (auto.length) window.BookDockServices(root.dataset.api, root.dataset.shop).then(function (r) {
      var w = window.BookDockWords((root.dataset.lang || 'en').slice(0, 2), r && r.business);
      if (!w) return;
      auto.forEach(function (el) { var i = { title: 0, subtitle: 1, button: 2 }[el.dataset.bdAuto]; if (i != null) el.textContent = w[i]; });
    }).catch(function () {});
    if (!btn || !src) return;
    var warm = function () { load(src).catch(function () {}); };
    btn.addEventListener('pointerenter', warm, { once: true });
    btn.addEventListener('touchstart', warm, { once: true, passive: true });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e, o) { if (e[0].isIntersecting) { o.disconnect(); setTimeout(warm, 1500); } }).observe(root);
    btn.addEventListener('click', function () {
      btn.setAttribute('aria-busy', 'true');
      load(src).then(function (B) { btn.removeAttribute('aria-busy'); B.open(root); }).catch(function () { btn.removeAttribute('aria-busy'); });
    });
  });
})();
