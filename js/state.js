/* =====================================================================
   RAMA — modelo de datos y estado compartido
   ===================================================================== */
(function (Rama) {
  'use strict';

  /* ---------- constructor de nodo ---------- */
  const N = (t, kids = []) => ({
    id: Rama.uid(), text: t, done: false, collapsed: false, children: kids
  });

  /* ---------- datos de demostración ---------- */
  function demo() {
    return N('Subir un video a YouTube', [
      N('Grabar el material', [
        N('Preparar guion, equipo y locación'),
        N('Grabar tomas y audio limpio')
      ]),
      N('Editar el video', [
        N('Cortar tomas y armar la línea de tiempo'),
        N('Música, subtítulos y corrección de color')
      ]),
      N('Publicar y configurar', [
        N('Escribir título, descripción y etiquetas'),
        N('Diseñar miniatura y tarjeta final'),
        N('Programar fecha y visibilidad')
      ])
    ]);
  }

  /* ---------- normalización de datos cargados ---------- */
  function norm(n) {
    n.id = String(n.id ?? Rama.uid());
    n.text = String(n.text ?? '');
    n.done = !!n.done;
    n.collapsed = !!n.collapsed;
    n.children = Array.isArray(n.children) ? n.children : [];
    n.children.forEach(norm);
  }

  /* ---------- estado global compartido ---------- */
  const S = {
    root:    null,
    sel:     null,              // id del nodo seleccionado
    editing: null,              // { id, ta } mientras hay edición inline
    fmt:     'plain',
    currentText: '',
    dlName:  'lista-tareas.txt',

    /* cámara */
    cam: { x: 0, y: 0, z: 1 },

    /* posiciones y aristas */
    pos:       new Map(),       // posiciones actuales (animadas)
    target:    new Map(),       // posiciones objetivo del layout
    edges:     [],              // aristas del layout actual
    elMap:     new Map(),       // id -> elemento DOM del nodo
    edgeEls:   new Map(),       // cid -> elemento SVG <path> de la arista
    nodeMap:   new Map(),       // id -> nodo (índice O(1))
    parentMap: new Map(),       // id -> nodo padre (índice O(1))
    metrics:   new Map(),       // id -> { desc, doneDesc }
    animId:    null,
    camId:     null,

    /* opciones de exportación */
    opt: {
      checklist: true, numbers: true, indent: true, root: true,
      pending: false, blocks: false, summary: false, reverse: false,
      prefix: ''
    },

    /* temporales de interacción */
    drag:      null,
    pinch:     null,
    lastFocus: null,
    undoStack: [],
    redoStack: [],
    saveT:     null,
    popT:      null,
    toastT:    null,
  };

  Rama.N    = N;
  Rama.demo = demo;
  Rama.norm = norm;
  Rama.S    = S;
})(window.Rama = window.Rama || {});
