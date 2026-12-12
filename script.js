/* Granito de Mostaza · interacción básica (sin dependencias) */
(function () {
  "use strict";

  /* ---------- Menú móvil ---------- */
  var toggle = document.querySelector(".nav-toggle");
  var links = document.getElementById("menu");
  function closeMenu() {
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Abrir menú");
    links.classList.remove("open");
  }
  toggle.addEventListener("click", function () {
    var open = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", String(!open));
    toggle.setAttribute("aria-label", open ? "Abrir menú" : "Cerrar menú");
    links.classList.toggle("open", !open);
  });
  links.addEventListener("click", function (e) { if (e.target.closest("a")) closeMenu(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeMenu(); });

  /* ---------- Cabecera, enlace activo y botón "arriba" ---------- */
  var header = document.querySelector(".site-header");
  var toTop = document.querySelector(".to-top");
  function onScroll() {
    var y = window.scrollY;
    header.classList.toggle("scrolled", y > 10);
    toTop.classList.toggle("show", y > 600);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  var navAnchors = Array.prototype.slice.call(document.querySelectorAll(".nav-links a"));
  if ("IntersectionObserver" in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navAnchors.forEach(function (a) {
          a.classList.toggle("active", a.getAttribute("href") === "#" + entry.target.id);
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    document.querySelectorAll("main section[id]").forEach(function (s) { observer.observe(s); });
  }

  /* ---------- Pestañas de la carta ----------
     Usa delegación para seguir funcionando si la carta
     se vuelve a generar dentro de #carta-contenido. */
  var carta = document.getElementById("carta");
  function selectTab(tab) {
    var list = tab.closest('[role="tablist"]');
    list.querySelectorAll('[role="tab"]').forEach(function (t) {
      var selected = t === tab;
      t.setAttribute("aria-selected", String(selected));
      t.tabIndex = selected ? 0 : -1;
      var panel = document.getElementById(t.getAttribute("aria-controls"));
      if (panel) panel.hidden = !selected;
    });
  }
  carta.addEventListener("click", function (e) {
    var tab = e.target.closest('[role="tab"]');
    if (tab) selectTab(tab);
  });
  carta.addEventListener("keydown", function (e) {
    var tab = e.target.closest('[role="tab"]');
    if (!tab || (e.key !== "ArrowRight" && e.key !== "ArrowLeft")) return;
    var tabs = Array.prototype.slice.call(tab.parentNode.querySelectorAll('[role="tab"]'));
    var i = tabs.indexOf(tab) + (e.key === "ArrowRight" ? 1 : -1);
    var next = tabs[(i + tabs.length) % tabs.length];
    next.focus();
    selectTab(next);
  });

  /* ---------- Abierto / cerrado ahora ----------
     PROVISIONAL: horario de ejemplo. Día 0 = domingo.
     Formato: [apertura, cierre] en horas decimales (8.5 = 8:30). */
  var HORARIO = {
    0: [9, 14], 1: [8, 20], 2: [8, 20], 3: [8, 20], 4: [8, 20], 5: [8, 20], 6: [9, 14]
  };
  var now = new Date();
  var day = now.getDay();
  var hour = now.getHours() + now.getMinutes() / 60;
  var today = HORARIO[day];
  var status = document.getElementById("open-status");
  if (status) {
    var isOpen = today && hour >= today[0] && hour < today[1];
    status.textContent = isOpen ? "Abierto ahora" : "Cerrado ahora";
    status.className = isOpen ? "open" : "closed";
  }
  document.querySelectorAll(".hours tr[data-days]").forEach(function (row) {
    if (row.getAttribute("data-days").split(",").indexOf(String(day)) !== -1) row.classList.add("today");
  });

  /* ---------- Año del pie ---------- */
  var year = document.getElementById("year");
  if (year) year.textContent = now.getFullYear();
})();
