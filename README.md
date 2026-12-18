# Rama — Desglose visual de tareas

Aplicación web 100% frontend para desglosar objetivos en subtareas de forma visual (estructura WBS de derecha a izquierda), sin dependencias ni compilación. Funciona directamente abriendo `index.html` o publicada en **GitHub Pages**.

## Características principales

- **Árbol visual interactivo**: Los prerrequisitos se ubican a la izquierda y el objetivo final a la derecha, mostrando el orden de ejecución.
- **Atajos de teclado**:
  - `Tab`: añadir subpaso (prerrequisito)
  - `Enter`: añadir hermano
  - `Espacio`: marcar o desmarcar como completado
  - `Alt` + `↑` / `↓`: reordenar entre hermanos
  - `Ctrl` + `Z` / `Ctrl` + `Y`: deshacer / rehacer
  - `Supr`: eliminar paso seleccionado
- **Panel «Generar lista»**:
  - Formatos **Lista** (`- `) y **Checklist** Markdown (`- [ ]` / `- [x]`).
  - Opciones configurables: numeración, sangría, incluir objetivo, solo pendientes, separar bloques, resumen arriba, invertir orden y prefijo de lote.
  - Copiar al portapapeles o descargar como `.txt` / `.md`.
- **Respaldo y persistencia**: Guardado automático en `localStorage`, además de exportar e importar el árbol completo en formato `.json`.
- **Navegación fluida**: Paneo, zoom con rueda o botones, ajuste a pantalla y soporte táctil.

## Estructura del proyecto

```text
rama_app/
├── index.html        # Estructura principal y sprites SVG
├── css/
│   └── styles.css    # Estilos, tema oscuro y layout
└── js/
    ├── app.js        # Punto de entrada
    ├── state.js      # Estado compartido y árbol demo
    ├── tree.js       # Operaciones sobre el árbol
    ├── layout.js     # Motor de layout
    ├── renderer.js   # Renderizado DOM y aristas SVG
    ├── camera.js     # Paneo y zoom
    ├── editor.js     # Edición inline de nodos
    ├── actions.js    # Acciones sobre nodos
    ├── events.js     # Eventos de teclado, ratón y táctiles
    ├── panel.js      # Panel de exportación de listas
    ├── history.js    # Deshacer / rehacer
    ├── storage.js    # Persistencia en localStorage
    ├── ui.js         # Toast, popover y controles de opciones
    ├── dom-refs.js   # Referencias DOM
    └── utils.js      # Constantes y utilidades
```

## Uso y publicación en GitHub Pages

1. Abre `index.html` en cualquier navegador moderno o sírvelo con cualquier servidor estático.
2. Para publicarlo en **GitHub Pages**, sube el repositorio a GitHub y en **Settings → Pages** selecciona la rama `main` y la carpeta `/ (root)`.
