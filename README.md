# Granito de Mostaza · Café

Web de una sola página (HTML, CSS y JS, sin frameworks).

- `index.html`: contenido (Inicio, Carta, Dónde estamos, Redes).
- `styles.css`: estilos. `script.js`: menú móvil, pestañas de la carta y aviso de "abierto ahora".

Los datos marcados con `PROVISIONAL` en el código son de ejemplo. Cuando estén los reales, borra el aviso amarillo (`.demo-banner`) del principio de `index.html`.

Para verla, abre `index.html` en el navegador.

## Cambiar la carta

Toda la carta está en **`carta.json`**. Para cambiar un plato o un precio, edita solo ese archivo
(no hace falta tocar el HTML ni el diseño):

- Cada categoría (`"nombre"`) es una pestaña; dentro, `"secciones"` con `"titulo"` y `"platos"`.
- Cada plato: `"nombre"`, `"descripcion"` (opcional) y `"precio"` con punto decimal (`2.80`).
  Si no lleva precio, quita la línea. `"suplemento": true` lo muestra como `+1,00 €`.
- `"nota"` añade un texto pequeño y `"destacado"` una caja de oferta (texto + precio).

La carta completa se ve en `/carta` (`carta/index.html`) y la portada muestra un resumen.
`carta.js` es quien lee el JSON. Al abrir los archivos con doble clic (sin servidor) el navegador
no deja leer `carta.json`; en la web publicada o con `python3 -m http.server` funciona bien.
