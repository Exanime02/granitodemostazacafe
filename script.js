(function () {
  "use strict";

  var toggle = document.querySelector(".nav-toggle");
  var links = document.getElementById("menu");
  var sinMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var menuOculto = { opacity: 0, clipPath: "inset(0 0 100% 0)", transform: "translateY(-6px)" };
  var menuVisible = { opacity: 1, clipPath: "inset(0 0 -15% 0)", transform: "none" };
  function openMenu() {
    toggle.setAttribute("aria-expanded", "true");
    toggle.setAttribute("aria-label", "Cerrar menú");
    links.classList.add("open");
    links.animate([menuOculto, menuVisible], { duration: sinMovimiento ? 0 : 300, easing: "ease-out" });
  }
  function closeMenu() {
    if (!links.classList.contains("open") || links.cerrando) return;
    links.cerrando = true;
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Abrir menú");
    links.animate([menuVisible, menuOculto], { duration: sinMovimiento ? 0 : 300, easing: "ease-in" }).onfinish = function () {
      links.classList.remove("open");
      links.cerrando = false;
    };
  }
  toggle.addEventListener("click", function () {
    if (links.classList.contains("open") && !links.cerrando) closeMenu();
    else if (!links.cerrando) openMenu();
  });
  links.addEventListener("click", function (e) { if (e.target.closest("a")) closeMenu(); });
  document.addEventListener("pointerdown", function (e) {
    if (!links.contains(e.target) && !toggle.contains(e.target)) closeMenu();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    closeMenu();
    cerrarIdiomas();
  });

  var header = document.querySelector(".site-header");
  var toTop = document.querySelector(".to-top");
  function onScroll() {
    var y = window.scrollY;
    header.classList.toggle("scrolled", y > 10);
    toTop.classList.toggle("show", y > 600);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  var navAnchors = Array.from(document.querySelectorAll(".nav-links a"));
  var current = "";
  function markActive() {
    var id = window.scrollY < 100 ? "inicio" : current;
    navAnchors.forEach(function (a) {
      a.classList.toggle("active", a.getAttribute("href") === "#" + id);
    });
  }
  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) current = entry.target.id;
    });
    markActive();
  }, { rootMargin: "-45% 0px -50% 0px" });
  window.addEventListener("scroll", markActive, { passive: true });
  document.querySelectorAll("main section[id]").forEach(function (s) { observer.observe(s); });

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
  if (carta) carta.addEventListener("click", function (e) {
    var tab = e.target.closest('[role="tab"]');
    if (tab) selectTab(tab);
  });
  if (carta) carta.addEventListener("keydown", function (e) {
    var tab = e.target.closest('[role="tab"]');
    if (!tab || (e.key !== "ArrowRight" && e.key !== "ArrowLeft")) return;
    var tabs = Array.from(tab.parentNode.querySelectorAll('[role="tab"]'));
    var i = tabs.indexOf(tab) + (e.key === "ArrowRight" ? 1 : -1);
    var next = tabs[(i + tabs.length) % tabs.length];
    next.focus();
    selectTab(next);
  });

  var root = document.documentElement;
  var menuIdioma = document.querySelector(".idioma");
  var carpeta = document.querySelector('script[src*="script.js"]').getAttribute("src").split("script.js")[0];
  var textos = document.querySelectorAll("[data-t]");
  function aplicarIdioma(codigo, traduccion) {
    textos.forEach(function (el) {
      if (el.dataset.es == null) el.dataset.es = el.innerHTML;
      el.innerHTML = traduccion.textos[el.dataset.t] || el.dataset.es;
    });
    root.lang = codigo === "va" ? "ca-valencia" : codigo;
    root.dir = codigo === "ar" ? "rtl" : "ltr";
    menuIdioma.querySelector(".idioma-actual").textContent = codigo === "uk" ? "UA" : codigo.toUpperCase();
    window.cartaTraducida = traduccion.carta;
    document.dispatchEvent(new Event("idioma"));
  }
  var ultimoIdioma = "es";
  function ponerIdioma(codigo) {
    ultimoIdioma = codigo;
    try { localStorage.setItem("gdm-idioma", codigo); } catch (e) {}
    if (codigo === "es") return aplicarIdioma("es", { textos: {}, carta: {} });
    fetch(carpeta + "idiomas/" + codigo + ".json", { cache: "no-cache" })
      .then(function (r) { return r.json(); })
      .then(function (traduccion) { if (codigo === ultimoIdioma) aplicarIdioma(codigo, traduccion); })
      .catch(function () {});
  }
  var oculto = { opacity: 0, clipPath: "inset(0 0 100% 0)", transform: "translateY(-6px)" };
  var visible = { opacity: 1, clipPath: "inset(0 0 0 0)", transform: "none" };
  function abrirIdiomas() {
    menuIdioma.open = true;
    menuIdioma.querySelector(".idioma-lista").animate([oculto, visible], { duration: sinMovimiento ? 0 : 250, easing: "ease-out" });
  }
  function cerrarIdiomas() {
    if (!menuIdioma || !menuIdioma.open || menuIdioma.cerrando) return;
    menuIdioma.cerrando = true;
    menuIdioma.querySelector(".idioma-lista").animate([visible, oculto], { duration: sinMovimiento ? 0 : 200, easing: "ease-in" }).onfinish = function () {
      menuIdioma.open = false;
      menuIdioma.cerrando = false;
    };
  }
  if (menuIdioma) {
    menuIdioma.querySelector("summary").addEventListener("click", function (e) {
      e.preventDefault();
      if (menuIdioma.open) cerrarIdiomas();
      else abrirIdiomas();
    });
    menuIdioma.addEventListener("click", function (e) {
      var boton = e.target.closest("[data-idioma]");
      if (!boton) return;
      cerrarIdiomas();
      ponerIdioma(boton.dataset.idioma);
    });
    document.addEventListener("pointerdown", function (e) {
      if (!menuIdioma.contains(e.target)) cerrarIdiomas();
    });
    var guardado = null;
    try { guardado = localStorage.getItem("gdm-idioma"); } catch (e) {}
    if (guardado && guardado !== "es") ponerIdioma(guardado);
  }

  var track = document.getElementById("reviews");
  if (track) {
    var count = document.getElementById("reviews-count");
    var total = track.children.length;
    function step() { return track.children[1].offsetLeft - track.children[0].offsetLeft; }
    track.addEventListener("scroll", function () {
      count.textContent = Math.round(track.scrollLeft / step()) + 1 + " / " + total;
    }, { passive: true });
    document.querySelectorAll(".reviews-btn").forEach(function (b) {
      b.addEventListener("click", function () {
        var i = (Math.round(track.scrollLeft / step()) + Number(b.dataset.dir) + total) % total;
        track.scrollTo({ left: step() * i });
      });
    });
  }

  var visor = document.getElementById("visor");
  if (visor) {
    var big = visor.querySelector("img");
    var visorCount = visor.querySelector(".visor-count");
    var photos = [];
    var foto = 0;
    function show(i) {
      foto = (i + photos.length) % photos.length;
      big.src = photos[foto].src;
      big.alt = photos[foto].alt;
      visorCount.textContent = foto + 1 + " / " + photos.length;
      visor.querySelector(".visor-prev").hidden = photos.length < 2;
      visor.querySelector(".visor-next").hidden = photos.length < 2;
    }
    document.querySelectorAll(".review-photos img, .galeria img").forEach(function (img) {
      img.addEventListener("click", function () {
        photos = Array.from(img.parentNode.querySelectorAll("img"));
        show(photos.indexOf(img));
        visor.showModal();
        big.decode().catch(function () {}).then(function () {
          big.animate([{ transform: fromThumb() }, { transform: "none" }], { duration: 300, easing: "ease-out" });
          visor.animate([{ backgroundColor: "rgba(20, 18, 16, 0)" }, {}], { duration: 300 });
        });
      });
    });
    function fromThumb() {
      var a = photos[foto].getBoundingClientRect();
      var b = big.getBoundingClientRect();
      return "translate(" + (a.left + a.width / 2 - b.left - b.width / 2) + "px," + (a.top + a.height / 2 - b.top - b.height / 2) + "px) scale(" + a.width / b.width + ")";
    }
    function closeVisor() {
      big.animate([{ transform: "none" }, { transform: fromThumb() }], { duration: 250, easing: "ease-in" });
      visor.animate([{}, { backgroundColor: "rgba(20, 18, 16, 0)" }], { duration: 250 }).onfinish = function () { visor.close(); };
    }
    visor.addEventListener("cancel", function (e) { e.preventDefault(); closeVisor(); });
    var busy = false;
    function slide(dir, from) {
      if (busy || photos.length < 2) return;
      busy = true;
      var w = window.innerWidth;
      big.style.transform = "";
      var out = big.animate([{ transform: "translateX(" + (from || 0) + "px)" }, { transform: "translateX(" + -dir * w + "px)" }], { duration: 220, easing: "ease-in", fill: "forwards" });
      out.onfinish = function () {
        show(foto + dir);
        big.decode().catch(function () {}).then(function () {
          out.cancel();
          big.animate([{ transform: "translateX(" + dir * w + "px)" }, { transform: "none" }], { duration: 280, easing: "ease-out" }).onfinish = function () { busy = false; };
        });
      };
    }
    visor.addEventListener("click", function (e) {
      if (e.target.dataset.dir) slide(Number(e.target.dataset.dir));
      else if (e.target !== big) closeVisor();
    });
    visor.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") slide(1);
      if (e.key === "ArrowLeft") slide(-1);
    });
    var startX = 0, dx = 0;
    visor.addEventListener("touchstart", function (e) { startX = e.touches[0].clientX; dx = 0; }, { passive: true });
    visor.addEventListener("touchmove", function (e) {
      if (busy || photos.length < 2) return;
      dx = e.touches[0].clientX - startX;
      big.style.transform = "translateX(" + dx + "px)";
    }, { passive: true });
    visor.addEventListener("touchend", function () {
      if (Math.abs(dx) > 50) slide(dx < 0 ? 1 : -1, dx);
      else if (dx) {
        big.style.transform = "";
        big.animate([{ transform: "translateX(" + dx + "px)" }, { transform: "none" }], { duration: 200, easing: "ease-out" });
      }
      dx = 0;
    });
  }

  // Si se llega a una sección (p. ej. /#donde), bajar con animación cuando la página ha cargado,
  // recalculando el destino en cada paso por si algo de arriba cambia de tamaño.
  var destino = location.hash && document.getElementById(location.hash.slice(1));
  if (destino) {
    var hash = location.hash;
    history.replaceState(null, "", location.pathname + location.search);
    window.scrollTo({ top: 0, behavior: "instant" });
    var tocado = false;
    ["wheel", "touchstart", "keydown", "mousedown"].forEach(function (ev) {
      window.addEventListener(ev, function () { tocado = true; }, { once: true, passive: true });
    });
    var bajar = function () {
      if (tocado || !destino) return;
      var el = destino, inicio = window.scrollY, t0 = performance.now();
      var dur = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 900;
      destino = null;
      (function paso(t) {
        if (tocado) return;
        var margen = parseFloat(getComputedStyle(root).scrollPaddingTop) || 0;
        var fin = el.getBoundingClientRect().top + window.scrollY - margen;
        var k = dur ? Math.min(1, (t - t0) / dur) : 1;
        var e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        window.scrollTo({ top: inicio + (fin - inicio) * e, behavior: "instant" });
        if (k < 1) requestAnimationFrame(paso);
        else history.replaceState(null, "", hash);
      })(t0);
    };
    var listo = [document.fonts.ready];
    ["carta", "idioma"].forEach(function (ev) {
      if (ev === "carta" ? document.getElementById("carta-contenido") : guardado && guardado !== "es")
        listo.push(new Promise(function (ok) { document.addEventListener(ev, ok, { once: true }); }));
    });
    Promise.all(listo).then(bajar);
    setTimeout(bajar, 2500);
  }

  var year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
})();
