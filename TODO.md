# Backlog de mejoras — Rama

## 1. Bugs (Prioridad inmediata)
- [x] **Solape en layout (`js/layout.js`)**: `byDepth` usa `new Map()` pero se accede como objeto (`byDepth[d]`), por lo que la salvaguarda anti-solape nunca se ejecuta.
- [x] **Textarea estrecho al editar nodos nuevos (`js/editor.js`)**: El ancho del `<textarea>` queda fijo al ancho inicial (`170px` en nodos vacíos) en vez de adaptarse hasta `212px`.
- [x] **Doble clic en otro nodo durante edición (`js/editor.js`)**: `if (S.editing) return;` ignora el cambio en lugar de confirmar el nodo actual y abrir el nuevo.
- [x] **`ArrowLeft` no centra la cámara en el padre (`js/events.js`)**: Falta `ensureVisible(p)` al navegar al nodo padre.
- [x] **Copiar/descargar lista vacía (`js/panel.js`, `js/events.js`)**: Permite copiar/descargar vacío y muestra toast de éxito.
- [x] **Pérdida de cambios recientes al cerrar (`js/storage.js`)**: `save()` con debounce de 150 ms no hace flush en `beforeunload` / `pagehide`.
- [x] **Errata en cabecera (`index.html`)**: Dice `DESAGLOSE VISUAL DE TAREAS` en lugar de `DESGLOSE VISUAL DE TAREAS`.
- [x] **Placeholder confuso en prefijo (`index.html`)**: Dice `p. ej. canal secundario`; cambiar por un ejemplo comprensible para cualquier usuario (p. ej. `Proyecto X`).

## 2. Rendimiento
- [x] **Reutilizar `<path>` SVG en `draw()` (`js/renderer.js`)**: Evitar reconstruir `edgesSvg.innerHTML` en cada frame de animación.
- [x] **Indexar el árbol (`js/tree.js`, `js/renderer.js`)**: Evitar búsquedas $O(n)$ repetidas (`find`, `parentOf`) y cálculos $O(n^2)$ en `render()`.

## 3. Funcionalidad y UX
- [x] **Deshacer / Rehacer (`Ctrl+Z` / `Ctrl+Y`)**: Historial de estados para revertir borrados o resets accidentales.
- [x] **Reordenar hermanos / mover nodos**: Poder cambiar el orden de ejecución entre tareas del mismo nivel.
- [x] **Exportar / Importar JSON**: Respaldo y portabilidad del árbol completo.
- [x] **Atajo de completado con teclado**: Tecla `Espacio` para marcar/desmarcar el nodo seleccionado.

## 4. Interacción, Responsive y Accesibilidad
- [x] **Pointer capture y pinch-to-zoom (`js/events.js`)**: Mejorar pan si el puntero sale de la ventana y añadir zoom táctil multi-touch.
- [x] **Cuadrícula de puntos infinita (`css/styles.css`, `js/camera.js`)**: Reemplazar el pseudo-elemento finito de `60000px` por fondo dinámico sincronizado con la cámara.
- [x] **Accesibilidad (`index.html`, `js/renderer.js`)**: Añadir `aria-label` a botones y gestionar el foco al abrir/cerrar el panel lateral.

## 5. Mejoras de exportación y formato
- [x] **Texto claro en panel (`index.html`, `js/panel.js`)**: Cambiar `"orden bottom-up..."` por `"De lo más pequeño al objetivo final"` (y `"Del objetivo final a lo más pequeño"` al invertir).
- [x] **Pestañas Lista y Checklist (`index.html`, `js/panel.js`)**: Cambiar `"Texto plano"` / `"Markdown"` por `"Lista"` (guion `- `) y `"Checklist"` (formato Markdown `- [ ]` / `- [x]`).
- [x] **Separar bloques (`js/tree.js`, `js/panel.js`)**: Línea en blanco entre ramas principales.
- [x] **Resumen arriba (`js/panel.js`)**: Título del objetivo y progreso al inicio de la lista.
- [x] **Invertir orden (`js/tree.js`, `js/panel.js`)**: Alternar entre orden de ejecución y esquema objetivo → detalles.
