// Pinta la carta leyendo carta.json. Para cambiar platos o precios, edita solo carta.json.
// Usa el mismo marcado que styles.css (pestañas .tabs + .menu-panel); las pestañas las gestiona script.js.
// En la página principal, si #carta-contenido tiene data-resumen, solo muestra los primeros platos de cada categoría.
(function () {
  var contenedor = document.getElementById('carta-contenido');
  if (!contenedor) return;
  var url = contenedor.getAttribute('data-carta') || 'carta.json';
  var resumen = contenedor.hasAttribute('data-resumen');
  var maxResumen = parseInt(contenedor.getAttribute('data-resumen'), 10) || 4;

  function precio(valor, moneda, suplemento) {
    var txt = Number(valor).toFixed(2).replace('.', ',') + ' ' + (moneda || '€');
    return suplemento ? '+' + txt : txt;
  }

  function crear(tag, attrs, texto) {
    var el = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) { el.setAttribute(k, attrs[k]); });
    if (texto != null) el.textContent = texto;
    return el;
  }

  function idDe(nombre, i) {
    var limpio = String(nombre || '').toLowerCase()
      .normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    return (limpio || 'categoria') + '-' + i;
  }

  function lista(platos, moneda) {
    var ul = crear('ul', { 'class': 'menu-list' });
    platos.forEach(function (p) {
      var li = crear('li');
      var texto = crear('div');
      var h3 = crear('h3');
      h3.appendChild(crear('span', null, p.nombre));
      texto.appendChild(h3);
      if (p.descripcion) texto.appendChild(crear('p', null, p.descripcion));
      li.appendChild(texto);
      if (p.precio != null) li.appendChild(crear('span', { 'class': 'price' }, precio(p.precio, moneda, p.suplemento)));
      ul.appendChild(li);
    });
    return ul;
  }

  function pintar(carta) {
    var cats = carta.categorias || [];
    if (!cats.length) return;
    var moneda = carta.moneda;
    var frag = document.createDocumentFragment();
    var tabs = crear('div', { 'class': 'tabs', role: 'tablist', 'aria-label': 'Categorías de la carta' });
    frag.appendChild(tabs);

    cats.forEach(function (cat, i) {
      var id = idDe(cat.nombre, i);
      var activa = i === 0;
      tabs.appendChild(crear('button', {
        type: 'button', role: 'tab', id: 'tab-' + id,
        'aria-selected': activa ? 'true' : 'false', 'aria-controls': 'cat-' + id,
        tabindex: activa ? '0' : '-1'
      }, cat.nombre));

      var panel = crear('div', { 'class': 'menu-panel', role: 'tabpanel', id: 'cat-' + id, 'aria-labelledby': 'tab-' + id });
      if (!activa) panel.hidden = true;
      // Banda con el nombre de la categoría, como en el PDF (solo en la carta completa).
      if (!resumen) panel.appendChild(crear('h2', { 'class': 'menu-band' }, cat.nombre));
      if (cat.nota) panel.appendChild(crear('p', { 'class': 'menu-note' }, cat.nota));
      if (cat.destacado && !resumen) {
        var combo = crear('div', { 'class': 'combo' });
        // «Título: detalle» → título en versales verdes y detalle debajo, como la caja del PDF.
        var partes = String(cat.destacado.texto).split(':');
        var textoCombo = crear('p');
        if (partes.length > 1) {
          textoCombo.appendChild(crear('strong', null, partes.shift().trim() + ':'));
          textoCombo.appendChild(crear('span', null, partes.join(':').trim()));
        } else {
          textoCombo.textContent = cat.destacado.texto;
        }
        combo.appendChild(textoCombo);
        combo.appendChild(crear('span', { 'class': 'price' }, precio(cat.destacado.precio, moneda)));
        panel.appendChild(combo);
      }

      var secciones = cat.secciones || [{ platos: cat.platos || [] }];
      if (resumen) {
        // Resumen: los primeros platos con precio de toda la categoría, sin subtítulos.
        var todos = [];
        secciones.forEach(function (s) {
          (s.platos || []).forEach(function (p) { if (p.precio != null && !p.suplemento) todos.push(p); });
        });
        panel.appendChild(lista(todos.slice(0, maxResumen), moneda));
      } else {
        secciones.forEach(function (s) {
          if (s.titulo) panel.appendChild(crear('h3', { 'class': 'menu-section-title' }, s.titulo));
          panel.appendChild(lista(s.platos || [], moneda));
          if (s.nota) panel.appendChild(crear('p', { 'class': 'menu-note' }, s.nota));
        });
      }

      frag.appendChild(panel);
    });

    contenedor.innerHTML = '';
    contenedor.appendChild(frag);
  }

  fetch(url, { cache: 'no-cache' })
    .then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    })
    .then(pintar)
    .catch(function (err) {
      // Si falla (p. ej. abriendo el archivo con doble clic, sin servidor), se queda la carta escrita en el HTML.
      console.error('No se pudo cargar la carta:', err);
      var aviso = contenedor.getAttribute('data-error');
      if (aviso) {
        contenedor.innerHTML = '';
        contenedor.appendChild(crear('p', { 'class': 'menu-note' }, aviso));
      }
    });
})();
